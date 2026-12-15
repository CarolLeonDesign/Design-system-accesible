import { definePreviewAddon } from 'storybook/internal/csf';
import { addons } from 'storybook/preview-api';
import { EVENTS } from './constants';
import { tokensOfComponent } from './usage';

let listening = false;

/** Lado del preview del addon «Tokens»: cuando la pestaña pide un componente, responde con los tokens de su CSS. */
export default () =>
  definePreviewAddon({
    beforeAll: () => {
      if (listening) return;
      listening = true;
      try {
        const channel = addons.getChannel();
        channel.on(EVENTS.REQUEST, ({ component }: { component: string }) => {
          channel.emit(EVENTS.RESPONSE, { component, sections: tokensOfComponent(component) });
        });
      } catch {
        // Sin canal (tests de Vitest): no hay pestaña a la que responder.
      }
    },
  });
