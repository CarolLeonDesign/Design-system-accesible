import { consumePlayRequest } from './addons/screen-reader/run-request';

/**
 * Los `play` que pulsan Tab o teclas dejan visible el anillo de foco mientras se ejecutan, y al abrir
 * la historia en Storybook (o en Vercel) se veía un parpadeo. Estos solo se ejecutan en los tests
 * (`npx storybook tools test run`): la historia se abre en su estado por defecto. También se
 * ejecutan cuando se pide desde la pestaña «Lector de pantalla» («Ejecutar la prueba»).
 */
export const soloEnTests =
  <Contexto extends { id: string }>(play: (contexto: Contexto) => Promise<void> | void) =>
  async (contexto: Contexto) => {
    // En los tests (vitest) el modo es «test»; en Storybook es «development» o «production»
    if (import.meta.env.MODE === 'test' || consumePlayRequest(contexto.id)) await play(contexto);
  };
