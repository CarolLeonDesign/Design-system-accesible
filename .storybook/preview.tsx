import { definePreview } from '@storybook/react-vite'
import addonA11y from '@storybook/addon-a11y';
import addonDocs from '@storybook/addon-docs';
import addonPseudoStates from 'storybook-addon-pseudo-states';
import '@fontsource/roboto/400.css';
import '@fontsource/roboto/700.css';
import '@fontsource/roboto/800.css';
import '@fontsource/roboto/700-italic.css';
import '../src/tokens/tokens.css';
import '../src/styles/utilities.css';

export default definePreview({
  addons: [addonA11y(), addonDocs(), addonPseudoStates()],
  parameters: {
    controls: {
      matchers: {
       color: /(background|color)$/i,
       date: /Date$/i,
      },
    },
    // Las infracciones de accesibilidad se marcan como error en los tests
    a11y: { test: 'error' },
  },
});
