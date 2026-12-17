import { definePreviewAddon } from 'storybook/internal/csf';
import { STORY_RENDERED } from 'storybook/internal/core-events';
import { addons } from 'storybook/preview-api';
import type { ElementClasses } from '../../../src/docs/token-usage';
import { EVENTS, type TokensRequest } from './constants';
import { tokensOfVariant } from './usage';

let listening = false;
/** La última historia que pidió la pestaña: se vuelve a responder cada vez que se pinta (Controls, play…). */
let requested: TokensRequest | undefined;

/** Clases de cada elemento de la historia y de sus ancestros, sin repetir combinaciones. */
function elementsOfStory(): ElementClasses[] {
  const found = new Map<string, ElementClasses>();
  for (const element of document.body.querySelectorAll('*')) {
    const own = [...element.classList];
    if (!own.length) continue;
    const ancestors = new Set<string>();
    for (let parent = element.parentElement; parent; parent = parent.parentElement) parent.classList.forEach((c) => ancestors.add(c));
    // El orden de las clases es el del componente («Secondary · On dark · Size L»); solo la clave se ordena
    const item = { own, ancestors: [...ancestors] };
    found.set(JSON.stringify([[...own].sort(), [...ancestors].sort()]), item);
  }
  return [...found.values()];
}

/** Lado del preview del addon «Tokens»: responde con los tokens de la variante que se está mostrando. */
export default () =>
  definePreviewAddon({
    beforeAll: () => {
      if (listening) return;
      listening = true;
      try {
        const channel = addons.getChannel();
        const respond = ({ component, storyId }: TokensRequest) =>
          channel.emit(EVENTS.RESPONSE, { component, storyId, sections: tokensOfVariant(component, elementsOfStory()) });
        channel.on(EVENTS.REQUEST, (request: TokensRequest) => {
          requested = request;
          respond(request);
        });
        // Al cambiar un control o terminar el play, el DOM cambia: la variante puede ser otra
        channel.on(STORY_RENDERED, (storyId: string) => {
          if (requested?.storyId === storyId) respond(requested);
        });
      } catch {
        // Sin canal (tests de Vitest): no hay pestaña a la que responder.
      }
    },
  });
