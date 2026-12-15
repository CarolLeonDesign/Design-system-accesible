import { Virtual } from '@guidepup/virtual-screen-reader';
import { addons } from 'storybook/preview-api';
import { expect } from 'storybook/test';
import { EVENTS, type ScreenReaderLog, type ScreenReaderStep } from '../../.storybook/addons/screen-reader/constants';

/**
 * Pruebas con lector de pantalla.
 *
 * Usa el lector de pantalla virtual de Guidepup: calcula lo que anunciaría un lector a partir
 * del DOM y de las especificaciones de W3C (nombre accesible, roles y estados). No es VoiceOver
 * ni NVDA: no reproduce su forma exacta de hablar, y dice los roles en inglés («button», «tab»).
 * Los nombres salen tal y como están en el componente.
 *
 * Lo que anuncia cada historia se ve en la pestaña «Lector de pantalla» de Storybook.
 */

/** Mismo límite para todo recorrido: si no se encuentra lo buscado, el test falla en lugar de colgarse. */
const MAX_STEPS = 60;

export type ScreenReader = {
  /** Pasa al siguiente elemento con el cursor del lector (como VO + → o la flecha abajo de NVDA). */
  next: () => Promise<string[]>;
  /** Vuelve al elemento anterior con el cursor del lector. */
  previous: () => Promise<string[]>;
  /** Pulsa una tecla como lo haría la persona: `Tab`, `ArrowRight`, `Space`, `Enter`… */
  press: (key: string) => Promise<string[]>;
  /** Activa el elemento en el que está el cursor del lector (como VO + Espacio). */
  act: () => Promise<string[]>;
  /** Escribe texto en el campo con el foco. */
  type: (text: string) => Promise<string[]>;
  /** Avanza con `next` hasta oír `text` (falla si no lo oye en {@link MAX_STEPS} pasos). */
  nextUntil: (text: string | RegExp) => Promise<string[]>;
  /**
   * Como `expectSpoken`, pero espera si hace falta (una región viva, un cambio de foco diferido…).
   * Falla si no se anuncia en `timeout` ms.
   */
  waitForSpoken: (text: string | RegExp, timeout?: number) => Promise<string[]>;
  /** Comprueba que lo anunciado desde la comprobación anterior contiene `text`. */
  expectSpoken: (text: string | RegExp) => Promise<void>;
  /** Comprueba que `text` no se ha anunciado en ningún momento de la historia. */
  expectNeverSpoken: (text: string | RegExp) => Promise<void>;
  /** Todo lo anunciado hasta ahora, en orden. */
  spoken: () => string[];
};

const matches = (phrase: string, text: string | RegExp) =>
  typeof text === 'string' ? phrase.includes(text) : text.test(phrase);

/** Envía el registro a la pestaña «Lector de pantalla». En los tests de Vitest no hay pestaña: no pasa nada. */
function emit(log: ScreenReaderLog) {
  try {
    addons.getChannel().emit(EVENTS.LOG, log);
  } catch {
    // Sin canal (p. ej. fuera de Storybook): solo importa el resultado del test.
  }
}

/** Arranca el lector sobre `container` y devuelve sus pasos con las frases que provoca cada uno. */
async function startReader(container: HTMLElement) {
  const virtual = new Virtual();
  const steps: ScreenReaderStep[] = [];
  await virtual.start({ container });
  // Copia: el lector devuelve su registro interno, que sigue creciendo.
  const initial = [...(await virtual.spokenPhraseLog())];
  if (initial.length > 0) steps.push({ action: 'Inicio', spoken: initial });

  // Frases del registro que ya están en algún paso de la pestaña
  let assigned = initial.length;
  let lastActive = document.activeElement;

  /**
   * Reparte en un paso lo que se ha anunciado desde el último. Si la ventana no tiene el foco del
   * sistema (Storybook abierto en segundo plano), el navegador mueve el foco sin lanzar `focusin`,
   * que es lo que escucha el lector: se lanza a mano.
   */
  const flush = async (action: string) => {
    const active = document.activeElement;
    if (!document.hasFocus() && active && active !== lastActive && container.contains(active)) {
      active.dispatchEvent(new FocusEvent('focusin', { bubbles: true }));
    }
    lastActive = active;
    // El lector procesa el foco y las regiones vivas en la siguiente vuelta del bucle de eventos.
    await new Promise((resolve) => setTimeout(resolve, 0));
    const log = await virtual.spokenPhraseLog();
    const spoken = log.slice(assigned);
    if (spoken.length > 0) steps.push({ action, spoken });
    assigned = log.length;
    return spoken;
  };

  const record = async (action: string, run: () => Promise<void>, pending = 'Teclado') => {
    await flush(pending);
    await run();
    const spoken = await flush(action);
    // Un paso sin frases también se enseña: que una tecla no anuncie nada es información
    if (spoken.length === 0) steps.push({ action, spoken });
    return spoken;
  };

  return { virtual, steps, record, flush };
}

type Context = { canvasElement: HTMLElement; id: string; step?: unknown };
type StepFn = (label: string, play: (context: unknown) => Promise<void> | void) => Promise<void> | void;

/**
 * Prueba lo que anuncia un lector de pantalla en una historia. El lector escucha todo lo que pasa
 * en el lienzo, también lo que hace `userEvent`, así que se puede usar en las historias de teclado:
 *
 * ```ts
 * play: (ctx) => withScreenReader(ctx, async (sr, { userEvent, step }) => {
 *   await step('Tab: entra en la pestaña activa', async () => {
 *     await userEvent.tab();
 *     await sr.expectSpoken('tab, Precios, selected');
 *   });
 * }),
 * ```
 *
 * Usa el `step` que recibe la función (no el del `play`): así cada paso sale con su nombre en la pestaña.
 */
export async function withScreenReader<C extends Context>(context: C, run: (sr: ScreenReader, context: C) => Promise<void>) {
  const { virtual, steps, record, flush } = await startReader(context.canvasElement);
  let label = 'Teclado';
  // Desde dónde mira la siguiente comprobación: lo anunciado desde la anterior (al principio, también lo de «Inicio»)
  let mark = 0;
  const all = () => steps.flatMap((step) => step.spoken);
  const sinceMark = async () => {
    await flush(label);
    return (await virtual.spokenPhraseLog()).slice(mark);
  };
  /** La siguiente comprobación empieza justo después de la frase que coincide (o, si no hay una sola, del final). */
  const advanceMark = async (fresh: string[], text: string | RegExp) => {
    const index = fresh.findIndex((phrase) => matches(phrase, text));
    mark = index >= 0 ? mark + index + 1 : (await virtual.spokenPhraseLog()).length;
  };
  /** Lo último que se oyó, para que el mensaje de error diga qué anunció el lector en su lugar. */
  const heard = async () =>
    `\nLo último que ha anunciado:\n${(await virtual.spokenPhraseLog()).slice(-8).map((phrase) => `  · ${phrase}`).join('\n')}`;

  const sr: ScreenReader = {
    next: () => record('Siguiente', () => virtual.next(), label),
    previous: () => record('Anterior', () => virtual.previous(), label),
    press: (key) => record(key, () => virtual.press(key), label),
    act: () => record('Activar', () => virtual.act(), label),
    type: (text) => record(`Escribir «${text}»`, () => virtual.type(text), label),
    nextUntil: async (text) => {
      for (let i = 0; i < MAX_STEPS; i++) {
        const spoken = await sr.next();
        if (spoken.some((phrase) => matches(phrase, text))) return spoken;
      }
      throw new Error(`El lector no ha anunciado «${text}» en ${MAX_STEPS} pasos.${await heard()}`);
    },
    waitForSpoken: async (text, timeout = 2000) => {
      const deadline = Date.now() + timeout;
      let fresh = await sinceMark();
      while (!fresh.some((phrase) => matches(phrase, text))) {
        if (Date.now() > deadline) throw new Error(`El lector no ha anunciado «${text}» en ${timeout} ms.${await heard()}`);
        await new Promise((resolve) => setTimeout(resolve, 50));
        fresh = await sinceMark();
      }
      await advanceMark(fresh, text);
      return fresh;
    },
    expectSpoken: async (text) => {
      // El lector anuncia los cambios de foco un instante después: se le da medio segundo
      const deadline = Date.now() + 500;
      let fresh = await sinceMark();
      while (!fresh.some((phrase) => matches(phrase, text)) && !matches(fresh.join(' · '), text) && Date.now() < deadline) {
        await new Promise((resolve) => setTimeout(resolve, 25));
        fresh = await sinceMark();
      }
      await expect(fresh.join(' · '), `Se anuncia «${text}»`).toMatch(text);
      await advanceMark(fresh, text);
    },
    expectNeverSpoken: async (text) => {
      await flush(label);
      await expect(all().filter((phrase) => matches(phrase, text)), `No se anuncia «${text}»`).toEqual([]);
    },
    spoken: all,
  };

  // Los pasos de Storybook (`step`) dan nombre a los pasos de la pestaña
  const storyStep = context.step as StepFn | undefined;
  const step = storyStep
    ? async (name: string, play: (context: unknown) => Promise<void> | void) =>
        storyStep(name, async (inner) => {
          await flush(label);
          label = name;
          await play(inner);
          await flush(name);
          label = 'Teclado';
        })
    : undefined;

  try {
    await run(sr, { ...context, step } as C);
    await flush(label);
    emit({ storyId: context.id, source: 'test', steps });
  } catch (error) {
    await flush(label);
    emit({ storyId: context.id, source: 'test', steps, error: error instanceof Error ? error.message : String(error) });
    throw error;
  } finally {
    await virtual.stop();
  }
}

/**
 * Recorre `container` de principio a fin con el cursor del lector, como quien escucha
 * la página entera. Lo usa el botón «Recorrer historia» de la pestaña.
 */
export async function walkWithScreenReader(container: HTMLElement): Promise<ScreenReaderStep[]> {
  // El cursor del lector mueve el foco: al terminar se devuelve adonde estaba, para no cambiar la historia.
  const focused = document.activeElement;
  const { virtual, steps, record } = await startReader(container);
  try {
    // Al llegar al final, el lector vuelve al principio: paramos cuando repite la primera frase.
    const first = steps[0]?.spoken[0];
    for (let i = 0; i < MAX_STEPS * 3; i++) {
      const spoken = await record('Siguiente', () => virtual.next());
      if (spoken.length === 0 || spoken[0] === first) {
        steps.pop();
        break;
      }
    }
    return steps;
  } finally {
    await virtual.stop();
    if (focused instanceof HTMLElement && focused !== document.body) focused.focus({ preventScroll: true });
    else if (document.activeElement instanceof HTMLElement) document.activeElement.blur();
  }
}
