import preview from '../../../.storybook/preview';
import { soloEnTests } from '../../../.storybook/play';
import { expect, fn } from 'storybook/test';
import { NavBar } from './NavBar';

const meta = preview.meta({
  component: NavBar,
  parameters: { layout: 'fullscreen' },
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
  args: { withTickets: 'Yes', ticketCount: 2 },
  play: async ({ canvas, userEvent, args }) => {
    await userEvent.click(canvas.getByRole('button', { name: 'Carrito, 2 entradas' }));
    await expect(args.onCart).toHaveBeenCalledTimes(1);
  },
});

/** Orden de tabulación: Saltar al contenido → Menú → logo → Tarjeta regalo → Ayuda → Carrito. */
export const OrdenDeFoco = meta.story({
  name: 'Orden de foco',
  args: { withTickets: 'Yes', ticketCount: 1 },
  play: soloEnTests(async ({ canvas, userEvent }) => {
    const order = [
      canvas.getByRole('link', { name: 'Saltar al contenido principal' }),
      canvas.getByRole('button', { name: 'Abrir menú' }),
      canvas.getByRole('link', { name: 'Teatro Lara. Ir a inicio' }),
      canvas.getByRole('button', { name: 'Tarjeta regalo' }),
      canvas.getByRole('button', { name: 'Ayuda' }),
      canvas.getByRole('button', { name: 'Carrito, 1 entrada' }),
    ];
    for (const el of order) {
      await userEvent.tab();
      await expect(el).toHaveFocus();
    }
  }),
});

/** Hover de los botones Ghost · On dark. */
export const Hover = meta.story({ args: { withTickets: 'Yes', ticketCount: 2 }, parameters: { pseudo: { hover: ['.button'] } } });
