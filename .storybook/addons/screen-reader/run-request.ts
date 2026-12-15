/**
 * Los `play` de teclado solo se ejecutan en los tests (`soloEnTests`, en .storybook/play.ts).
 * Desde la pestaña «Lector de pantalla» se puede pedir que se ejecute una vez en Storybook,
 * para ver lo que anuncia el lector paso a paso.
 */
let requested: string | null = null;

/** La pestaña pide ejecutar el `play` de esta historia en la siguiente carga. */
export const requestPlay = (storyId: string) => {
  requested = storyId;
};

/** ¿Se ha pedido ejecutar el `play` de esta historia? Solo vale para una ejecución. */
export const consumePlayRequest = (storyId: string) => {
  if (requested !== storyId) return false;
  requested = null;
  return true;
};
