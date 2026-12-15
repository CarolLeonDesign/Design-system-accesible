import { definePreviewAddon } from 'storybook/internal/csf';
import { addons } from 'storybook/preview-api';
import { walkWithScreenReader } from '../../../src/test/screenReader';
import { EVENTS } from './constants';
import { requestPlay } from './run-request';

let listening = false;

/**
 * Lado del preview del addon «Lector de pantalla»: cuando la pestaña pide recorrer la historia,
 * pasa el lector virtual por todo el lienzo y le devuelve lo que se ha anunciado. Cuando pide
 * ejecutar la prueba, deja que el `play` de teclado se ejecute una vez (ver run-request.ts).
 * Lo que graba cada `play` lo envía `withScreenReader` (src/test/screenReader.ts).
 */
export default () =>
  definePreviewAddon({
    beforeAll: () => {
      if (listening) return;
      listening = true;
      try {
        const channel = addons.getChannel();
        channel.on(EVENTS.RUN_TEST, ({ storyId }: { storyId: string }) => requestPlay(storyId));
        channel.on(EVENTS.RUN, async ({ storyId }: { storyId: string }) => {
          const root = document.getElementById('storybook-root');
          if (!root) return;
          try {
            const steps = await walkWithScreenReader(root);
            channel.emit(EVENTS.RESULT, { storyId, source: 'walk', steps });
          } catch (error) {
            const message = error instanceof Error ? error.message : String(error);
            channel.emit(EVENTS.RESULT, { storyId, source: 'walk', steps: [], error: message });
          }
        });
      } catch {
        // Sin canal (tests de Vitest): no hay pestaña a la que responder.
      }
    },
  });
