import { definePreview } from '@storybook/react-vite'
import addonA11y from '@storybook/addon-a11y';
import addonDocs from '@storybook/addon-docs';
import addonDesigns from '@storybook/addon-designs';
import addonPseudoStates from 'storybook-addon-pseudo-states';
import addonScreenReader from './addons/screen-reader/preview';
import addonTokens from './addons/tokens/preview';
import { addons } from 'storybook/preview-api';
import { STORY_CHANGED, UPDATE_GLOBALS } from 'storybook/internal/core-events';
import '@fontsource/roboto/400.css';
import '@fontsource/roboto/700.css';
import '@fontsource/roboto/800.css';
import '@fontsource/roboto/700-italic.css';
import '../src/tokens/tokens.css';
import '../src/styles/utilities.css';
import '../src/docs/blocks/docs-page.css';
import './docs.css';
import { docsTheme } from './theme';

/**
 * storybook-addon-pseudo-states copia `parameters.pseudo` de la historia a los globals, y ahí se
 * queda: tras abrir una historia Focus, todas las demás (y las páginas Docs) salían con el foco
 * forzado. Al cambiar de historia se devuelven a su valor inicial.
 */
const channel = addons.getChannel();
channel.on(STORY_CHANGED, () => channel.emit(UPDATE_GLOBALS, { globals: { pseudo: false } }));

export default definePreview({
  addons: [addonA11y(), addonDocs(), addonDesigns(), addonPseudoStates(), addonScreenReader(), addonTokens()],
  /**
   * Los `play` hacen clic o pulsan teclas, y el foco se quedaba en el componente: la historia
   * y la página Docs se abrían con el anillo de foco visible. Al terminar, se quita el foco
   * de la historia: todas se quedan en su estado por defecto. El estado Focus se muestra solo
   * en las historias Focus, forzado con `parameters.pseudo.focusVisible`.
   */
  afterEach: ({ canvasElement }) => {
    const active = canvasElement.ownerDocument.activeElement;
    if (active instanceof HTMLElement || active instanceof SVGElement) {
      if (canvasElement.contains(active)) active.blur();
    }
  },
  parameters: {
    docs: { theme: docsTheme },
    controls: {
      matchers: {
       color: /(background|color)$/i,
       date: /Date$/i,
      },
    },
    // Las infracciones de accesibilidad se marcan como error en los tests
    a11y: {
      test: 'error',
      // WCAG 2.2 nivel AA (incluye las reglas de 2.0 y 2.1 AA) más buenas prácticas de axe
      options: {
        runOnly: {
          type: 'tag',
          values: ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa', 'best-practice'],
        },
      },
    },
    // Diseño de Figma por defecto; cada componente puede sobrescribirlo con su nodo
    design: {
      type: 'figma',
      url: 'https://www.figma.com/design/PRuMLMUFA37ZjOFAmy5YD4/Proyecto---Curso-weAAAre?node-id=106-2352',
    },
  },
});
