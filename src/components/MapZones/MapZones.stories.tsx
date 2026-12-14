import preview from '../../../.storybook/preview';
import { soloEnTests } from '../../../.storybook/play';
import { expect, fn } from 'storybook/test';
import { MapZones } from './MapZones';

const meta = preview.meta({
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
  play: async ({ canvas, userEvent, args }) => {
    const zone = canvas.getByRole('button', { name: 'Palco Entresuelo, butacas agotadas' });
    await expect(zone).toHaveAttribute('aria-disabled', 'true');
    await userEvent.click(zone);
    await expect(args.onSelect).not.toHaveBeenCalled();
  },
});
