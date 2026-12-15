// El manager de Storybook compila JSX con React.createElement: hace falta React en el ámbito.
import React, { useEffect, useSyncExternalStore } from 'react';
import { AddonPanel, Button } from 'storybook/internal/components';
import { FORCE_REMOUNT, STORY_FINISHED } from 'storybook/internal/core-events';
import { addons, types, useParameter, useStorybookState } from 'storybook/manager-api';
import { styled } from 'storybook/theming';
import { ADDON_ID, EVENTS, PANEL_ID, type ScreenReaderLog, type ScreenReaderParameters } from './constants';

/**
 * Pestaña «Lector de pantalla»: muestra lo que anuncia el lector de pantalla virtual en la
 * historia abierta. Es interfaz de Storybook, no del sistema de diseño: usa su tema, no tokens.
 */

// Los registros llegan aunque la pestaña esté cerrada: se guardan por historia.
type Entry = {
  test?: ScreenReaderLog;
  walk?: ScreenReaderLog;
  walking?: boolean;
  /** Se ha pedido ejecutar la prueba y aún no ha terminado. */
  testing?: boolean;
  /** La prueba se ha ejecutado al menos una vez en esta sesión. */
  tested?: boolean;
};
const logs = new Map<string, Entry>();
const listeners = new Set<() => void>();
let version = 0;
const update = (storyId: string, patch: Partial<Entry>) => {
  logs.set(storyId, { ...logs.get(storyId), ...patch });
  version++;
  listeners.forEach((listener) => listener());
};
/** Historias que ya han terminado de pintarse (y de ejecutar su `play`): se pueden recorrer sin interferir. */
const finished = new Set<string>();

/** Pide al preview que recorra la historia con el lector virtual. */
const requestWalk = (storyId: string) => {
  update(storyId, { walking: true });
  addons.getChannel().emit(EVENTS.RUN, { storyId });
};

/**
 * Ejecuta el `play` de la historia una vez. Los de teclado solo se ejecutan en los tests para que la
 * historia se abra sin el anillo de foco; desde aquí se ejecutan a petición para ver lo que se anuncia.
 */
const requestTest = (storyId: string) => {
  update(storyId, { test: undefined, testing: true });
  const channel = addons.getChannel();
  channel.emit(EVENTS.RUN_TEST, { storyId });
  channel.emit(FORCE_REMOUNT, { storyId });
};

const subscribe = (listener: () => void) => {
  listeners.add(listener);
  return () => listeners.delete(listener);
};

const Wrapper = styled.div(({ theme }) => ({
  padding: 16,
  display: 'grid',
  gap: 16,
  fontSize: theme.typography.size.s2,
  color: theme.color.defaultText,
}));

const Intro = styled.p(({ theme }) => ({ margin: 0, color: theme.textMutedColor, maxWidth: 720 }));

const Section = styled.section({ display: 'grid', gap: 8 });

const Heading = styled.h2(({ theme }) => ({
  margin: 0,
  fontSize: theme.typography.size.s2,
  fontWeight: theme.typography.weight.bold,
  display: 'flex',
  alignItems: 'center',
  gap: 8,
}));

const Steps = styled.ol(({ theme }) => ({
  margin: 0,
  padding: 0,
  listStyle: 'none',
  border: `1px solid ${theme.appBorderColor}`,
  borderRadius: theme.appBorderRadius,
}));

const Step = styled.li(({ theme }) => ({
  display: 'grid',
  gridTemplateColumns: '32px 120px 1fr',
  gap: 8,
  padding: '6px 12px',
  alignItems: 'baseline',
  '& + &': { borderTop: `1px solid ${theme.appBorderColor}` },
}));

const Number = styled.span(({ theme }) => ({ color: theme.textMutedColor, fontVariantNumeric: 'tabular-nums' }));

const Action = styled.kbd(({ theme }) => ({
  fontFamily: theme.typography.fonts.mono,
  fontSize: theme.typography.size.s1,
  color: theme.textMutedColor,
}));

const Phrases = styled.ul(({ theme }) => ({
  margin: 0,
  padding: 0,
  listStyle: 'none',
  fontFamily: theme.typography.fonts.mono,
  fontSize: theme.typography.size.s1,
  '& li + li': { marginTop: 2 },
}));

const Silence = styled.span(({ theme }) => ({ color: theme.textMutedColor, fontStyle: 'italic' }));

const ErrorMessage = styled.p(({ theme }) => ({
  margin: 0,
  padding: '8px 12px',
  borderRadius: theme.appBorderRadius,
  background: theme.background.negative,
  color: theme.color.negativeText,
  whiteSpace: 'pre-wrap',
}));

const Status = styled.span<{ failed?: boolean }>(({ theme, failed }) => ({
  fontWeight: theme.typography.weight.regular,
  color: failed ? theme.color.negativeText : theme.color.positiveText,
}));

const Note = styled.aside(({ theme }) => ({
  display: 'grid',
  gap: 6,
  maxWidth: 720,
  padding: '10px 14px',
  borderRadius: theme.appBorderRadius,
  borderLeft: `4px solid ${theme.color.secondary}`,
  background: theme.background.hoverable,
  '& p': { margin: 0 },
  '& code': { fontFamily: theme.typography.fonts.mono, fontSize: theme.typography.size.s1 },
}));

const NoteTitle = styled.h2(({ theme }) => ({
  margin: 0,
  fontSize: theme.typography.size.s2,
  fontWeight: theme.typography.weight.bold,
}));

/** Un párrafo de la nota, con el texto entre `comillas invertidas` como código. */
function NoteParagraph({ text }: { text: string }) {
  return <p>{text.split(/`([^`]+)`/).map((part, i) => (i % 2 ? <code key={i}>{part}</code> : part))}</p>;
}

function LogList({ log }: { log: ScreenReaderLog }) {
  if (log.steps.length === 0) return <Silence>El lector no ha anunciado nada.</Silence>;
  return (
    <Steps>
      {log.steps.map((step, index) => (
        <Step key={index}>
          <Number>{index + 1}</Number>
          <Action>{step.action}</Action>
          {step.spoken.length > 0 ? (
            <Phrases>
              {step.spoken.map((phrase, i) => (
                <li key={i}>{phrase}</li>
              ))}
            </Phrases>
          ) : (
            <Silence>(no anuncia nada)</Silence>
          )}
        </Step>
      ))}
    </Steps>
  );
}

function Panel({ active }: { active: boolean }) {
  const { storyId } = useStorybookState();
  useSyncExternalStore(subscribe, () => version);
  const entry = logs.get(storyId) ?? {};
  const { note } = useParameter<ScreenReaderParameters>('screenReader', {});

  // Al abrir la pestaña en una historia ya pintada, se recorre sola
  useEffect(() => {
    if (active && finished.has(storyId) && !entry.walk && !entry.walking) requestWalk(storyId);
  }, [active, storyId, entry.walk, entry.walking]);

  return (
    <Wrapper>
      <Intro>
        Lo que anunciaría un lector de pantalla en esta historia. Lo calcula el lector virtual de Guidepup a partir
        del DOM y de las especificaciones de W3C: los roles y estados salen en inglés («button», «selected») y la
        forma de hablar no es la de VoiceOver ni la de NVDA. No sustituye a probar con un lector real.
      </Intro>

      {note && (
        <Note aria-labelledby="sr-note">
          <NoteTitle id="sr-note">{note.title}</NoteTitle>
          {note.body.split(/\n\s*\n/).map((paragraph, i) => (
            <NoteParagraph key={i} text={paragraph.trim()} />
          ))}
        </Note>
      )}

      <Section aria-labelledby="sr-test">
        <Heading id="sr-test">
          Prueba de la historia
          {entry.test && (
            <Status failed={Boolean(entry.test.error)}>{entry.test.error ? '· falla' : '· pasa'}</Status>
          )}
        </Heading>
        {entry.test ? (
          <>
            {entry.test.error && <ErrorMessage role="alert">{entry.test.error}</ErrorMessage>}
            <LogList log={entry.test} />
          </>
        ) : entry.tested ? (
          <Silence>Esta historia no comprueba lo que anuncia el lector. Abajo tienes su recorrido completo.</Silence>
        ) : (
          <Silence>
            Las pruebas de teclado no se ejecutan al abrir la historia, para que se vea en su estado por defecto.
            Ejecútala para ver, paso a paso, lo que anuncia el lector.
          </Silence>
        )}
        <div>
          <Button ariaLabel={false} variant="outline" size="small" disabled={entry.testing} onClick={() => requestTest(storyId)}>
            {entry.testing ? 'Ejecutando…' : entry.tested ? 'Volver a ejecutar la prueba' : 'Ejecutar la prueba'}
          </Button>
        </div>
      </Section>

      <Section aria-labelledby="sr-walk">
        <Heading id="sr-walk">Recorrido completo</Heading>
        <Intro>Todo el lienzo de principio a fin, como quien lo escucha con las flechas del lector.</Intro>
        <div>
          <Button
            ariaLabel={false}
            variant="outline"
            size="small"
            disabled={entry.walking}
            onClick={() => requestWalk(storyId)}
          >
            {entry.walking ? 'Recorriendo…' : 'Volver a recorrer'}
          </Button>
        </div>
        {entry.walk &&
          (entry.walk.error ? <ErrorMessage role="alert">{entry.walk.error}</ErrorMessage> : <LogList log={entry.walk} />)}
      </Section>
    </Wrapper>
  );
}

addons.register(ADDON_ID, (api) => {
  const channel = addons.getChannel();
  // Cada vez que una historia termina (también al volver a ejecutarla), se recorre de nuevo
  // si la pestaña está abierta; si no, se recorrerá al abrirla.
  channel.on(STORY_FINISHED, ({ storyId }: { storyId: string }) => {
    finished.add(storyId);
    const entry = logs.get(storyId);
    // Si se acaba de pedir la prueba, queda marcada como ejecutada (haya comprobado el lector o no)
    update(storyId, { walk: undefined, walking: false, ...(entry?.testing ? { testing: false, tested: true } : {}) });
    if (api.getSelectedPanel() === PANEL_ID) requestWalk(storyId);
  });
  channel.on(EVENTS.LOG, (log: ScreenReaderLog) => update(log.storyId, { test: log, tested: true }));
  channel.on(EVENTS.RESULT, (log: ScreenReaderLog) => update(log.storyId, { walk: log, walking: false }));

  addons.add(PANEL_ID, {
    type: types.PANEL,
    title: 'Lector de pantalla',
    render: ({ active }) => (
      <AddonPanel active={Boolean(active)}>
        <Panel active={Boolean(active)} />
      </AddonPanel>
    ),
  });
});
