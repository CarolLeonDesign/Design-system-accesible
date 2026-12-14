// Plantilla: src/components/<Nombre>/<Nombre>.stories.tsx. Ver references/stories.md.
import preview from '../../../.storybook/preview';
import { expect, fn } from 'storybook/test';
import { <Nombre> } from './<Nombre>';

const meta = preview.meta({
  component: <Nombre>,
  parameters: { layout: 'centered' },
  args: { children: 'Seleccionar butacas', onClick: fn() },
});

/** Una historia por valor de cada propiedad de Figma. */
export const Default = meta.story({
  play: async ({ canvas }) => {
    await expect(canvas.getByRole('<rol>', { name: 'Seleccionar butacas' })).toBeVisible();
  },
});

/** Estado `Focus`: «Focus style». */
export const Focus = meta.story({ parameters: { pseudo: { focusVisible: true } } });

/** Estado `Disable`. */
export const Disable = meta.story({
  args: { 'aria-disabled': true },
});

/** Teclado: un step por fila de `keyboard` del contrato. */
export const Teclado = meta.story({
  parameters: { keepFocus: true },
  play: async ({ canvas, userEvent, step }) => {
    await step('Tab: <qué pasa>', async () => {
      await userEvent.tab();
      await expect(canvas.getByRole('<rol>')).toHaveFocus();
    });
  },
});
