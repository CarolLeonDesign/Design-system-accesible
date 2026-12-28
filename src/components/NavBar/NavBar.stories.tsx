import { useState } from 'react';
import preview from '../../../.storybook/preview';
import { figmaDesign } from '../../../.storybook/figma';
import { soloEnTests } from '../../../.storybook/play';
import { expect, fn, waitFor } from 'storybook/test';
import { NavBar, type NavBarProps } from './NavBar';
import { Button } from '../Button/Button';
import { withScreenReader } from '../../test/screenReader';

const meta = preview.meta({
  component: NavBar,
  parameters: { design: figmaDesign('110:3331'), layout: 'fullscreen' },
  // Los enlaces no navegan en las historias
  args: {
    homeHref: '#',
    giftCardHref: '#tarjeta-regalo',
    cartHref: '#carrito',
    onMenu: fn(),
    onGiftCard: fn((event) => event.preventDefault()),
    onHelp: fn(),
    onCart: fn((event) => event.preventDefault()),
  },
});

/** `With ticket(s)=No`: carrito vacío, sin contador. */
export const SinEntradas = meta.story({
  name: 'Sin entradas',
  play: async ({ canvas }) => {
    await expect(canvas.getByRole('banner')).toBeVisible();
    await expect(canvas.getByRole('navigation', { name: 'Principal' })).toBeVisible();
    await expect(canvas.getByRole('link', { name: 'Teatro Lara. Ir a inicio' })).toBeVisible();
    await expect(canvas.getByRole('link', { name: 'Carrito, vacío' })).toBeVisible();
  },
});

/** `With ticket(s)=Yes`: el contador _Number se dice dentro del nombre del carrito. */
export const ConEntradas = meta.story({
  name: 'Con entradas',
  args: { withTickets: 'Yes', ticketCount: 1 },
  play: async ({ canvas, userEvent, args }) => {
    await userEvent.click(canvas.getByRole('link', { name: 'Carrito, 1 entrada' }));
    await expect(args.onCart).toHaveBeenCalledTimes(1);
  },
});

/** La barra con un menú de ejemplo: `onMenu` alterna `menuExpanded`, como haría la aplicación. */
function ConMenu({ onMenu, ...props }: NavBarProps) {
  const [open, setOpen] = useState(false);
  return (
    <>
      <NavBar {...props} menuExpanded={open} onMenu={() => { setOpen((value) => !value); onMenu?.(); }} />
      <div id="menu-principal" hidden={!open}>Menú principal de ejemplo</div>
    </>
  );
}

/** La barra con un botón externo que añade entradas al carrito. */
function ConCompra(props: NavBarProps) {
  const [count, setCount] = useState(0);
  return (
    <>
      <NavBar {...props} withTickets={count > 0 ? 'Yes' : 'No'} ticketCount={count} />
      <Button onClick={() => setCount((value) => value + 1)}>Añadir entrada</Button>
    </>
  );
}

/** Orden de tabulación: Saltar al contenido → Menú → logo → Tarjeta regalo → Ayuda → Carrito. */
export const OrdenDeFoco = meta.story({
  name: 'Orden de foco',
  args: { withTickets: 'Yes', ticketCount: 1 },
  play: soloEnTests((ctx) =>
    withScreenReader(ctx, async (sr, { canvas, userEvent, step }) => {
      // Cada parada, con lo que anuncia el lector: rol, nombre y estado
      const order = [
        [canvas.getByRole('link', { name: 'Saltar al contenido principal' }), 'link, Saltar al contenido principal'],
        [canvas.getByRole('button', { name: 'Menú' }), 'button, Menú, not expanded'],
        [canvas.getByRole('link', { name: 'Teatro Lara. Ir a inicio' }), 'link, Teatro Lara. Ir a inicio'],
        [canvas.getByRole('link', { name: 'Tarjeta regalo' }), 'link, Tarjeta regalo'],
        [canvas.getByRole('button', { name: 'Ayuda' }), 'button, Ayuda'],
        [canvas.getByRole('link', { name: 'Carrito, 1 entrada' }), 'link, Carrito, 1 entrada'],
      ] as const;
      await sr.expectSpoken('banner');
      await step('Tab: recorre la barra en orden', async () => {
        for (const [el, spoken] of order) {
          await userEvent.tab();
          await expect(el).toHaveFocus();
          await sr.expectSpoken(spoken);
        }
      });
      await step('Mayús + Tab: vuelve atrás', async () => {
        await userEvent.tab({ shift: true });
        await expect(order[4][0]).toHaveFocus();
        await sr.expectSpoken(order[4][1]);
      });
    })),
});

/** Enter en el enlace de salto lleva el foco al contenido. El destino necesita `tabindex="-1"`. */
export const SaltarAlContenido = meta.story({
  name: 'Saltar al contenido',
  render: (args) => (
    <>
      <NavBar {...args} />
      <main id="contenido-principal" tabIndex={-1} aria-label="Cartelera">Contenido de la página</main>
    </>
  ),
  play: soloEnTests((ctx) =>
    withScreenReader(ctx, async (sr, { canvas, userEvent, step }) => {
      const skip = canvas.getByRole('link', { name: 'Saltar al contenido principal' });
      // El iframe de Storybook lleva <base target="_parent">: sin esto el ancla se abriría fuera de la historia
      skip.setAttribute('target', '_self');
      await step('Tab: enlace de salto', async () => {
        await userEvent.tab();
        await expect(skip).toHaveFocus();
        await sr.expectSpoken('link, Saltar al contenido principal');
      });
      await step('Enter: el foco pasa al contenido', async () => {
        await userEvent.keyboard('{Enter}');
        await waitFor(() => expect(canvas.getByRole('main')).toHaveFocus());
        await sr.waitForSpoken('main, Cartelera');
      });
    })),
});

/** Menú: Enter y Espacio lo abren y lo cierran; Escape lo cierra y devuelve el foco al botón. */
export const Teclado = meta.story({
  render: (args) => <ConMenu {...args} />,
  play: soloEnTests((ctx) =>
    withScreenReader(ctx, async (sr, { canvas, userEvent, args, step }) => {
      const menu = canvas.getByRole('button', { name: 'Menú' });
      await step('Tab: llega al botón de menú', async () => {
        await userEvent.tab();
        await userEvent.tab();
        await expect(menu).toHaveFocus();
        await expect(menu).toHaveAttribute('aria-expanded', 'false');
        await sr.expectSpoken('button, Menú, not expanded');
      });
      await step('Enter: abre el menú', async () => {
        await userEvent.keyboard('{Enter}');
        await expect(menu).toHaveAttribute('aria-expanded', 'true');
        await expect(menu).toHaveAttribute('aria-controls', 'menu-principal');
        await expect(menu).toHaveFocus();
      });
      await step('Espacio: lo cierra', async () => {
        await userEvent.keyboard(' ');
        await expect(menu).toHaveAttribute('aria-expanded', 'false');
        await expect(menu).not.toHaveAttribute('aria-controls');
      });
      await step('Escape: cierra el menú abierto y devuelve el foco al botón', async () => {
        await userEvent.keyboard('{Enter}');
        await userEvent.tab();
        await userEvent.keyboard('{Escape}');
        await expect(menu).toHaveAttribute('aria-expanded', 'false');
        await expect(menu).toHaveFocus();
        await sr.expectSpoken('button, Menú, not expanded');
      });
      await step('Escape con el menú cerrado: no hace nada', async () => {
        const calls = (args.onMenu as ReturnType<typeof fn>).mock.calls.length;
        await userEvent.keyboard('{Escape}');
        await expect(args.onMenu).toHaveBeenCalledTimes(calls);
      });
    })),
});

/** Al añadir una entrada, la barra anuncia la nueva cantidad sin mover el foco. */
export const AvisoDelCarrito = meta.story({
  name: 'Aviso del carrito',
  render: (args) => <ConCompra {...args} />,
  play: soloEnTests((ctx) =>
    withScreenReader(ctx, async (sr, { canvas, userEvent }) => {
      await expect(canvas.getByRole('status')).toBeEmptyDOMElement();
      const add = canvas.getByRole('button', { name: 'Añadir entrada' });
      await userEvent.click(add);
      await sr.waitForSpoken('polite: Carrito, 1 entrada');
      await userEvent.click(add);
      await sr.waitForSpoken('polite: Carrito, 2 entradas');
      await expect(add).toHaveFocus();
    })),
});

/** Hover de los botones Ghost · On dark. */
export const Hover = meta.story({ args: { withTickets: 'Yes', ticketCount: 1 }, parameters: { pseudo: { hover: ['.button'] } } });
