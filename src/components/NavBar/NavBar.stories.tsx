import preview from '../../../.storybook/preview';
import { figmaDesign } from '../../../.storybook/figma';
import { soloEnTests } from '../../../.storybook/play';
import { expect, fn } from 'storybook/test';
import { NavBar } from './NavBar';
import { withScreenReader } from '../../test/screenReader';

const meta = preview.meta({
  component: NavBar,
  parameters: { design: figmaDesign('110:3331'), layout: 'fullscreen' },
  args: { homeHref: '#', onMenu: fn(), onGiftCard: fn(), onHelp: fn(), onCart: fn() },
});

/** `With ticket(s)=No`: carrito vacío, sin contador. */
export const SinEntradas = meta.story({
  name: 'Sin entradas',
  play: async ({ canvas }) => {
    await expect(canvas.getByRole('banner')).toBeVisible();
    await expect(canvas.getByRole('navigation', { name: 'Principal' })).toBeVisible();
    await expect(canvas.getByRole('link', { name: 'Teatro Lara. Ir a inicio' })).toBeVisible();
    await expect(canvas.getByRole('button', { name: 'Carrito, vacío' })).toBeVisible();
  },
});

/** `With ticket(s)=Yes`: el contador _Number se dice dentro del nombre del carrito. */
export const ConEntradas = meta.story({
  name: 'Con entradas',
  args: { withTickets: 'Yes', ticketCount: 1 },
  play: async ({ canvas, userEvent, args }) => {
    await userEvent.click(canvas.getByRole('button', { name: 'Carrito, 1 entrada' }));
    await expect(args.onCart).toHaveBeenCalledTimes(1);
  },
});

/** Orden de tabulación: Saltar al contenido → Menú → logo → Tarjeta regalo → Ayuda → Carrito. */
export const OrdenDeFoco = meta.story({
  name: 'Orden de foco',
  args: { withTickets: 'Yes', ticketCount: 1 },
  play: soloEnTests((ctx) =>
    withScreenReader(ctx, async (sr, { canvas, userEvent }) => {
    // Cada parada, con lo que anuncia el lector: rol, nombre y estado
    const order = [
      [canvas.getByRole('link', { name: 'Saltar al contenido principal' }), 'link, Saltar al contenido principal'],
      [canvas.getByRole('button', { name: 'Abrir menú' }), 'button, Abrir menú, not expanded'],
      [canvas.getByRole('link', { name: 'Teatro Lara. Ir a inicio' }), 'link, Teatro Lara. Ir a inicio'],
      [canvas.getByRole('button', { name: 'Tarjeta regalo' }), 'button, Tarjeta regalo'],
      [canvas.getByRole('button', { name: 'Ayuda' }), 'button, Ayuda'],
      [canvas.getByRole('button', { name: 'Carrito, 1 entrada' }), 'button, Carrito, 1 entrada'],
    ] as const;
    await sr.expectSpoken('banner');
    for (const [el, spoken] of order) {
      await userEvent.tab();
      await expect(el).toHaveFocus();
      await sr.expectSpoken(spoken);
    }
  })),
});

/** Hover de los botones Ghost · On dark. */
export const Hover = meta.story({ args: { withTickets: 'Yes', ticketCount: 1 }, parameters: { pseudo: { hover: ['.button'] } } });
