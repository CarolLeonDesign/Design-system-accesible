import { addons } from 'storybook/manager-api';
import { managerTheme } from './theme';
import './addons/screen-reader/manager';
import './addons/tokens/manager';

addons.setConfig({
  theme: managerTheme,
  toolbar: {
    // El selector global de pseudo-estados del addon ofrece 8 estados fijos (:focus, :link, :visited,
    // :target…) que el sistema no define, y no actúa sobre componentes sin esas reglas CSS.
    // Los estados de Figma (Hover, Focus, Pressed) se documentan en historias con `parameters.pseudo`,
    // que el addon sigue aplicando.
    'storybook/pseudo-states/tool': { hidden: true },
  },
});
