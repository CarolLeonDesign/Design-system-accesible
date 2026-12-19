import preview from '../../../.storybook/preview';
import { figmaDesign } from '../../../.storybook/figma';
import { soloEnTests } from '../../../.storybook/play';
import { expect, fn } from 'storybook/test';
import { MapZones } from './MapZones';
import { withScreenReader } from '../../test/screenReader';

const meta = preview.meta({
  parameters: { design: figmaDesign('116:10649') },
  component: MapZones,
  args: { onSelect: fn() },
});

/** Todas las zonas disponibles (Default: Surface/Accent). */
export const Default = meta.story({
  play: async ({ canvas, userEvent, args }) => {
    await expect(canvas.getByRole('group', { name: 'Plano del teatro: elige una zona' })).toBeVisible();
    await userEvent.click(canvas.getByRole('button', { name: 'Patio de butacas' }));
    await expect(args.onSelect).toHaveBeenCalledWith('1');
  },
});

/** Hover: Interaction / Hover. */
export const Hover = meta.story({ parameters: { pseudo: { hover: ['.map-zones__zone:first-of-type'] } } });

/** Focus: anillo de 4px por fuera y 2px blanco, forzado con `:focus-visible` en la primera zona. */
export const Focus = meta.story({ parameters: { pseudo: { focusVisible: ['.map-zones__zone:first-of-type'] } } });

/** Teclado: se recorre Entresuelo → Patio → Palco y Enter elige la zona. */
export const Teclado = meta.story({
  play: soloEnTests(async ({ canvas, userEvent, args }) => {
    await userEvent.tab();
    await expect(canvas.getByRole('button', { name: 'Entresuelo' })).toHaveFocus();
    await userEvent.tab();
    await userEvent.keyboard('{Enter}');
    await expect(args.onSelect).toHaveBeenCalledWith('1');
  }),
});

/** Zona agotada (Disable): Surface/Disabled, `aria-disabled` y «butacas agotadas» en el nombre. */
export const ZonaAgotada = meta.story({
  name: 'Zona agotada',
  args: { soldOut: ['2'] },
  play: (ctx) =>
    withScreenReader(ctx, async (sr) => {
      const { canvas, userEvent, args } = ctx;
      const zone = canvas.getByRole('button', { name: 'Palco Entresuelo, butacas agotadas' });
      await expect(zone).toHaveAttribute('aria-disabled', 'true');
      await userEvent.click(zone);
      await expect(args.onSelect).not.toHaveBeenCalled();
      // El lector presenta el plano y dice que la zona está agotada y deshabilitada
      await sr.expectSpoken('group, Plano del teatro: elige una zona');
      await sr.nextUntil('button, Entresuelo');
      await sr.nextUntil('button, Patio de butacas');
      await sr.nextUntil('button, Palco Entresuelo, butacas agotadas, disabled');
      await sr.next();
      await sr.expectSpoken('image, Ubicación del escenario');
    }),
});
