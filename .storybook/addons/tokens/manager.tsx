// El manager de Storybook compila JSX con React.createElement: hace falta React en el ámbito.
import React, { useEffect, useSyncExternalStore } from 'react';
import { AddonPanel } from 'storybook/internal/components';
import { STORY_FINISHED } from 'storybook/internal/core-events';
import { addons, types, useStorybookApi } from 'storybook/manager-api';
import { styled } from 'storybook/theming';
import { ADDON_ID, EVENTS, PANEL_ID, type TokensResponse, type UsedToken } from './constants';

/**
 * Pestaña «Tokens»: los tokens de Figma de la variante que muestra la historia abierta, sacados de su CSS.
 * Es interfaz de Storybook, no del sistema de diseño: usa su tema, no tokens.
 */

const data = new Map<string, TokensResponse>();
const listeners = new Set<() => void>();
let version = 0;
const subscribe = (listener: () => void) => {
  listeners.add(listener);
  return () => listeners.delete(listener);
};

/** `./src/components/Button/Button.stories.tsx` → `Button` */
const componentOf = (importPath?: string) => importPath?.match(/\/components\/([^/]+)\//)?.[1];

const request = (component: string, storyId: string) => addons.getChannel().emit(EVENTS.REQUEST, { component, storyId });

const Wrapper = styled.div(({ theme }) => ({
  padding: 16,
  display: 'grid',
  gap: 16,
  fontSize: theme.typography.size.s2,
  color: theme.color.defaultText,
}));
const Intro = styled.p(({ theme }) => ({ margin: 0, color: theme.textMutedColor, maxWidth: 720 }));
const Section = styled.section({ display: 'grid', gap: 8 });
const SectionHeading = styled.h2(({ theme }) => ({
  margin: 0,
  paddingBottom: 6,
  fontSize: theme.typography.size.m1,
  fontWeight: theme.typography.weight.bold,
  color: theme.color.defaultText,
  borderBottom: `1px solid ${theme.appBorderColor}`,
}));
const Heading = styled.h3(({ theme }) => ({
  margin: 0,
  fontSize: theme.typography.size.s2,
  fontWeight: theme.typography.weight.bold,
  color: theme.color.defaultText,
}));
const States = styled.span({ display: 'flex', flexWrap: 'wrap', gap: 4 });
const State = styled.span(({ theme }) => ({
  padding: '0 6px',
  borderRadius: 10,
  border: `1px solid ${theme.appBorderColor}`,
  color: theme.textMutedColor,
  fontSize: theme.typography.size.s1,
}));
const Count = styled.span(({ theme }) => ({ color: theme.textMutedColor, fontWeight: theme.typography.weight.regular }));
const List = styled.ul(({ theme }) => ({
  margin: 0,
  padding: 0,
  listStyle: 'none',
  border: `1px solid ${theme.appBorderColor}`,
  borderRadius: theme.appBorderRadius,
}));
const Row = styled.li(({ theme }) => ({
  display: 'grid',
  gridTemplateColumns: '20px 1fr',
  gap: 12,
  alignItems: 'start',
  padding: '6px 12px',
  '& + &': { borderTop: `1px solid ${theme.appBorderColor}` },
}));
const Swatch = styled.span<{ color?: string }>(({ theme, color }) => ({
  width: 20,
  height: 20,
  borderRadius: 4,
  border: `1px solid ${theme.appBorderColor}`,
  background: color ?? 'transparent',
}));
const Mono = styled.code(({ theme }) => ({ fontFamily: theme.typography.fonts.mono, fontSize: theme.typography.size.s1 }));
const Muted = styled.span(({ theme }) => ({ color: theme.textMutedColor, fontSize: theme.typography.size.s1 }));
const Name = styled.span({ fontWeight: 600 });
const Text = styled.span({ display: 'grid', gap: 2, minWidth: 0, overflowWrap: 'anywhere' });
const Note = styled.div(({ theme }) => ({
  display: 'grid',
  gap: 6,
  maxWidth: 720,
  padding: '8px 12px',
  border: `1px solid ${theme.appBorderColor}`,
  borderRadius: theme.appBorderRadius,
  '& p': { margin: 0 },
}));
const Pre = styled.pre(({ theme }) => ({
  margin: 0,
  fontFamily: theme.typography.fonts.mono,
  fontSize: theme.typography.size.s1,
  whiteSpace: 'pre-wrap',
}));

/** Los estilos de texto no tienen una variable: tienen tres. Se explica una vez, si el componente usa alguno. */
function TextStyleNote() {
  return (
    <Note role="note" aria-label="Estilos de texto">
      <p>
        Los estilos de texto de Figma, como «Text/S/Bold», no son una sola variable CSS sino tres:
      </p>
      <Pre>
        {`font-size: var(--text-s-bold-fontsize);
line-height: var(--text-s-bold-lineheight);
font-weight: var(--text-s-bold-fontweight);`}
      </Pre>
    </Note>
  );
}

function Row_({ item }: { item: UsedToken }) {
  return (
    <Row>
      {item.kind === 'color' ? <Swatch aria-hidden="true" color={item.value} /> : <span aria-hidden="true" />}
      <Text>
        <Name>{item.name.split('/').join(' / ')}</Name>
        {item.cssVars.map((cssVar) => (
          <Mono key={cssVar}>{cssVar}</Mono>
        ))}
        <Muted>
          {item.value}
          {item.alias ? ` · ${item.alias.split('/').join(' / ')}` : ''}
        </Muted>
        {/* «Default» solo no aporta nada: los estados solo se muestran si el token cambia con ellos */}
        {item.states.some((state) => state !== 'Default') && (
          <States>
            {item.states.map((state) => (
              <State key={state}>{state}</State>
            ))}
          </States>
        )}
      </Text>
    </Row>
  );
}

function Panel({ active }: { active: boolean }) {
  const api = useStorybookApi();
  useSyncExternalStore(subscribe, () => version);
  const story = api.getCurrentStoryData();
  const storyId = story?.id;
  const component = componentOf(story?.importPath);
  const response = storyId ? data.get(storyId) : undefined;

  // El preview puede no estar listo al abrir la pestaña: se vuelve a pedir hasta que responde
  const loaded = Boolean(response);
  useEffect(() => {
    if (!active || !component || !storyId || loaded) return;
    request(component, storyId);
    const retry = setInterval(() => request(component, storyId), 500);
    return () => clearInterval(retry);
  }, [active, component, storyId, loaded]);

  const total = response?.sections.reduce((n, s) => n + s.groups.reduce((m, g) => m + g.items.length, 0), 0) ?? 0;
  const usesTextStyles = response?.sections.some((s) => s.groups.some((g) => g.items.some((item) => item.cssVars.length > 1))) ?? false;

  return (
    <Wrapper>
      <Intro>
        Los tokens de Figma de la variante que muestra esta historia de <strong>{component}</strong>, comunes y propios, con su
        variable CSS y su valor final. Cambian con los controles. Se leen del código, así que siempre están al día. Todos los
        tokens del componente están en su página de documentación. Si incluye otros componentes (por ejemplo un Button), los
        tokens de estos se ven en su propia página.
      </Intro>
      {usesTextStyles && <TextStyleNote />}
      {!response ? (
        <Muted>Cargando…</Muted>
      ) : total === 0 ? (
        <Muted>Este componente no usa tokens.</Muted>
      ) : (
        response.sections.map((section) => (
          <Section key={section.title} aria-label={section.title}>
            <SectionHeading>{section.title}</SectionHeading>
            {section.groups.map((group) => (
              <Section key={group.title} aria-label={`${section.title}: ${group.title}`}>
                <Heading>
                  {group.title} <Count>· {group.items.length}</Count>
                </Heading>
                <List>
                  {group.items.map((item) => (
                    <Row_ key={item.cssVar} item={item} />
                  ))}
                </List>
              </Section>
            ))}
          </Section>
        ))
      )}
    </Wrapper>
  );
}

addons.register(ADDON_ID, (api) => {
  const channel = addons.getChannel();
  channel.on(EVENTS.RESPONSE, (response: TokensResponse) => {
    data.set(response.storyId, response);
    version++;
    listeners.forEach((listener) => listener());
  });
  // Si la pestaña se abrió antes de que el preview estuviera listo, se vuelve a pedir al terminar la historia
  channel.on(STORY_FINISHED, () => {
    const story = api.getCurrentStoryData();
    const component = componentOf(story?.importPath);
    if (component && story && !data.has(story.id) && api.getSelectedPanel() === PANEL_ID) request(component, story.id);
  });

  addons.add(PANEL_ID, {
    type: types.PANEL,
    title: 'Tokens',
    // Solo en las historias de componentes: Fundamentos no tiene tokens propios que listar
    match: ({ viewMode, storyId }) => viewMode === 'story' && Boolean(storyId?.startsWith('componentes-')),
    render: ({ active }) => (
      <AddonPanel active={Boolean(active)}>
        <Panel active={Boolean(active)} />
      </AddonPanel>
    ),
  });
});
