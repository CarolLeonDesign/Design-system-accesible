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

/** Pressed: Surface/Accent, forzado con `:active` en la primera zona. */
export const Pressed = meta.story({ parameters: { pseudo: { active: ['.map-zones__zone:first-of-type'] } } });

/** Teclado: se recorre Entresuelo → Patio → Palco, Mayús+Tab vuelve atrás y Enter o Espacio eligen. */
export const Teclado = meta.story({
  play: soloEnTests((ctx) =>
    withScreenReader(ctx, async (sr) => {
      const { canvas, userEvent, args } = ctx;
      const entresuelo = canvas.getByRole('button', { name: 'Entresuelo' });
      const patio = canvas.getByRole('button', { name: 'Patio de butacas' });
      const palco = canvas.getByRole('button', { name: 'Palco Entresuelo' });
      await userEvent.tab();
      await expect(entresuelo).toHaveFocus();
      await sr.expectSpoken('button, Entresuelo');
      await userEvent.tab();
      await expect(patio).toHaveFocus();
      await sr.expectSpoken('button, Patio de butacas');
      await userEvent.tab();
      await expect(palco).toHaveFocus();
      await sr.expectSpoken('button, Palco Entresuelo');
      await userEvent.tab({ shift: true });
      await expect(patio).toHaveFocus();
      await userEvent.keyboard('{Enter}');
      await expect(args.onSelect).toHaveBeenLastCalledWith('1');
      await userEvent.tab({ shift: true });
      await userEvent.keyboard(' ');
      await expect(args.onSelect).toHaveBeenLastCalledWith('3');
      await expect(args.onSelect).toHaveBeenCalledTimes(2);
    })),
});

/** Zona agotada (Disable): texto «Butacas agotadas», Surface/Disabled, `aria-disabled` y «butacas agotadas» en el nombre. */
export const ZonaAgotada = meta.story({
  name: 'Zona agotada',
  args: { soldOut: ['2'] },
  play: (ctx) =>
    withScreenReader(ctx, async (sr) => {
      const { canvas, userEvent, args } = ctx;
      const zone = canvas.getByRole('button', { name: 'Palco Entresuelo, butacas agotadas' });
      await expect(zone).toHaveAttribute('aria-disabled', 'true');
      await expect(canvas.getByText('Butacas agotadas')).toBeVisible();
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

/** Teclado en una zona agotada: recibe el foco, pero Enter y Espacio no la eligen. */
export const TecladoAgotada = meta.story({
  name: 'Teclado en zona agotada',
  args: { soldOut: ['2'] },
  play: soloEnTests((ctx) =>
    withScreenReader(ctx, async (sr) => {
      const { canvas, userEvent, args } = ctx;
      await userEvent.tab();
      await userEvent.tab();
      await userEvent.tab();
      await expect(canvas.getByRole('button', { name: 'Palco Entresuelo, butacas agotadas' })).toHaveFocus();
      await sr.expectSpoken('button, Palco Entresuelo, butacas agotadas, disabled');
      await userEvent.keyboard('{Enter}');
      await userEvent.keyboard(' ');
      await expect(args.onSelect).not.toHaveBeenCalled();
    })),
});

/** Las tres zonas agotadas: cada una muestra «Butacas agotadas» bajo su nombre. */
export const TodasAgotadas = meta.story({
  name: 'Todas agotadas',
  args: { soldOut: ['1', '2', '3'] },
  play: async ({ canvas }) => {
    await expect(canvas.getAllByText('Butacas agotadas')).toHaveLength(3);
  },
});
