import { useState } from 'react';
import preview from '../../../.storybook/preview';
import { figmaDesign } from '../../../.storybook/figma';
import { soloEnTests } from '../../../.storybook/play';
import { expect, fn } from 'storybook/test';
import { TicketSelector } from './TicketSelector';
import './TicketSelector.stories.css';
import { withScreenReader } from '../../test/screenReader';

const meta = preview.meta({
  parameters: { design: figmaDesign('112:6556') },
  component: TicketSelector,
  decorators: [(Story) => <div className="ticket-selector-stories__column"><Story /></div>],
  args: { zone: 'Patio de butacas', minPrice: 18, maxPrice: 28, available: 24, onClick: fn() },
});

/** Sin seleccionar: borde Interactive de 1px. */
export const SinSeleccionar = meta.story({
  name: 'Sin seleccionar',
  play: async ({ canvas, userEvent, args }) => {
    const card = canvas.getByRole('button', { name: /^Patio de butacas\s+de 18,00\s€ a 28,00\s€,\s*24 entradas disponibles$/ });
    await expect(card).toHaveAttribute('aria-pressed', 'false');
    await userEvent.click(card);
    await expect(args.onClick).toHaveBeenCalledTimes(1);
  },
});

/** Seleccionada: borde Accent de 2px (cambia color y grosor). */
export const Seleccionada = meta.story({
  args: { zone: 'Palco Entresuelo', minPrice: 15, maxPrice: 26, available: 12, selected: 'Yes' },
  play: async ({ canvas }) => {
    await expect(canvas.getByRole('button')).toHaveAttribute('aria-pressed', 'true');
  },
});

/** Hover sin seleccionar: borde de 2px. */
export const Hover = meta.story({ parameters: { pseudo: { hover: true } } });

/** Hover seleccionada: borde Interaction / Hover. */
export const HoverSeleccionada = meta.story({ name: 'Hover seleccionada', args: { selected: 'Yes' }, parameters: { pseudo: { hover: true } } });

/** Focus: doble anillo, distinto del borde de selección. */
export const Focus = meta.story({ args: { selected: 'Yes' }, parameters: { pseudo: { focusVisible: true } } });

/** Zona agotada (Disable): texto «Entradas agotadas» y `aria-disabled`; no se puede seleccionar. */
export const Agotada = meta.story({
  args: { zone: 'Palco Entresuelo', minPrice: 15, maxPrice: 26, available: 0, soldOut: true },
  play: async ({ canvas, userEvent, args }) => {
    const card = canvas.getByRole('button', { name: /Palco Entresuelo/ });
    await expect(card).toHaveAttribute('aria-disabled', 'true');
    await expect(card).toHaveTextContent('Entradas agotadas');
    await userEvent.click(card);
    await expect(args.onClick).not.toHaveBeenCalled();
  },
});

const zones = [
  { zone: 'Patio de butacas', minPrice: 18, maxPrice: 28, available: 24 },
  { zone: 'Entresuelo', minPrice: 26, maxPrice: 28, available: 31 },
  { zone: 'Palco Entresuelo', minPrice: 15, maxPrice: 26, available: 0 },
];

function ZoneList() {
  const [selected, setSelected] = useState(0);
  return (
    <ul className="ticket-selector-stories__list" aria-label="Zonas entradas">
      {zones.map((z, i) => (
        <li key={z.zone}>
          <TicketSelector {...z} soldOut={z.available === 0} selected={selected === i ? 'Yes' : 'No'} onClick={() => setSelected(i)} />
        </li>
      ))}
    </ul>
  );
}

/** Grupo de opción única en una lista: «lista, 3 elementos». Al elegir otra zona, la anterior se deselecciona. */
export const Grupo = meta.story({
  render: () => <ZoneList />,
  // Pulsa teclas: como el resto de historias de teclado, solo se ejecuta en los tests o desde la pestaña Lector de pantalla
  play: soloEnTests((ctx) =>
    withScreenReader(ctx, async (sr) => {
      const { canvas } = ctx;
      // Cada zona dice su rango de precios, las entradas disponibles y si está seleccionada.
      // Los precios llevan un espacio duro antes del «€» (formato es-ES): por eso `\s`.
      await sr.expectSpoken('list, Zonas entradas');
      await sr.nextUntil(/button, Patio de butacas de 18,00\s€ a 28,00\s€, 24 entradas disponibles, pressed/);
      await sr.nextUntil(/button, Entresuelo de 26,00\s€ a 28,00\s€, 31 entradas disponibles, not pressed/);
      await sr.nextUntil(/button, Palco Entresuelo de 15,00\s€ a 26,00\s€, Entradas agotadas, disabled/);
      // El cursor del lector lleva el foco consigo: estamos en Palco y volvemos a Entresuelo
      await sr.press('Shift+Tab');
      await sr.expectSpoken(/button, Entresuelo .*disponibles, not pressed/);
      await sr.press('Enter');
      await expect(canvas.getByRole('button', { name: /^Entresuelo/ })).toHaveAttribute('aria-pressed', 'true');
      await expect(canvas.getByRole('button', { name: /^Patio de butacas/ })).toHaveAttribute('aria-pressed', 'false');
      await sr.expectSpoken(/button, Entresuelo .*disponibles, pressed/);
      // Selección única: Patio de butacas deja de estar seleccionada
      await sr.press('Shift+Tab');
      await sr.expectSpoken(/button, Patio de butacas .*disponibles, not pressed/);
    })),
});

/**
 * Teclado (ver TicketSelector.a11y.ts): cada zona es una parada de Tab, también la agotada;
 * Enter o Espacio seleccionan, salvo en la zona agotada. Las flechas no recorren la lista.
 */
export const Teclado = meta.story({
  render: () => <ZoneList />,
  play: soloEnTests((ctx) =>
    withScreenReader(ctx, async (sr, { canvas, userEvent, step }) => {
    const patio = () => canvas.getByRole('button', { name: /^Patio de butacas/ });
    const entresuelo = () => canvas.getByRole('button', { name: /^Entresuelo/ });
    const palco = () => canvas.getByRole('button', { name: /^Palco Entresuelo/ });

    await step('Tab: la primera zona recibe el foco', async () => {
      await userEvent.tab();
      await expect(patio()).toHaveFocus();
      // Rango de precios, entradas disponibles y si está seleccionada
      await sr.expectSpoken(/button, Patio de butacas de .*disponibles, (not )?pressed/);
    });

    await step('Tab: pasa a la siguiente zona', async () => {
      await userEvent.tab();
      await expect(entresuelo()).toHaveFocus();
    });

    await step('↓ y ↑: no mueven el foco', async () => {
      await userEvent.keyboard('{ArrowDown}');
      await userEvent.keyboard('{ArrowUp}');
      await expect(entresuelo()).toHaveFocus();
    });

    await step('Enter: selecciona la zona y deselecciona la anterior', async () => {
      await userEvent.keyboard('{Enter}');
      await expect(entresuelo()).toHaveAttribute('aria-pressed', 'true');
      await expect(patio()).toHaveAttribute('aria-pressed', 'false');
    });

    await step('Tab: la zona agotada también recibe el foco', async () => {
      await userEvent.tab();
      await expect(palco()).toHaveFocus();
      await expect(palco()).toHaveAttribute('aria-disabled', 'true');
      await sr.expectSpoken(/button, Palco Entresuelo .*Entradas agotadas, disabled, not pressed/);
    });

    await step('Espacio en la zona agotada: no la selecciona', async () => {
      await userEvent.keyboard(' ');
      await expect(palco()).toHaveAttribute('aria-pressed', 'false');
      await expect(entresuelo()).toHaveAttribute('aria-pressed', 'true');
    });

    await step('Mayús + Tab y Espacio: selecciona otra zona', async () => {
      await userEvent.tab({ shift: true });
      await userEvent.tab({ shift: true });
      await expect(patio()).toHaveFocus();
      // Tras Enter, la seleccionada es Entresuelo: Patio vuelve a oírse «not pressed»
      await sr.expectSpoken(/button, Patio de butacas .*disponibles, not pressed/);
      await userEvent.keyboard(' ');
      await expect(patio()).toHaveAttribute('aria-pressed', 'true');
      await expect(entresuelo()).toHaveAttribute('aria-pressed', 'false');
    });
  })),
});
