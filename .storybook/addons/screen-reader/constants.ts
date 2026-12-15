/**
 * Addon local «Lector de pantalla»: comparte los nombres entre el preview (donde corre el
 * lector virtual) y el manager (donde está la pestaña).
 */
export const ADDON_ID = 'weaaare/screen-reader';
export const PANEL_ID = `${ADDON_ID}/panel`;

export const EVENTS = {
  /** preview → manager: registro de lo que anunció el `play` de una historia. */
  LOG: `${ADDON_ID}/log`,
  /** manager → preview: recorre la historia entera con el lector virtual. */
  RUN: `${ADDON_ID}/run`,
  /** manager → preview: ejecuta una vez el `play` de la historia, aunque sea de los que van solo en los tests. */
  RUN_TEST: `${ADDON_ID}/run-test`,
  /** preview → manager: resultado del recorrido pedido con RUN. */
  RESULT: `${ADDON_ID}/result`,
} as const;

/** Un paso del lector: la acción (Tab, next…) y las frases que anunció. */
export type ScreenReaderStep = { action: string; spoken: string[] };

export type ScreenReaderLog = {
  storyId: string;
  /** `test`: lo grabó el `play`; `walk`: lo pidió el botón «Recorrer historia». */
  source: 'test' | 'walk';
  steps: ScreenReaderStep[];
  /** Mensaje del primer `expect` que falló, si falló alguno. */
  error?: string;
};

/**
 * `parameters.screenReader` de una historia o de su `meta`. `note` es una nota aclaratoria que la
 * pestaña muestra arriba: por ejemplo, por qué un componente no anuncia nada a propósito.
 * Los párrafos se separan con una línea en blanco; el texto entre `comillas invertidas` sale como código.
 */
export type ScreenReaderParameters = {
  note?: { title: string; body: string };
};
