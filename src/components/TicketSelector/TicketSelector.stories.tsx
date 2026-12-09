import { useState } from 'react';
import preview from '../../../.storybook/preview';
import { expect, fn } from 'storybook/test';
import { TicketSelector } from './TicketSelector';
import './TicketSelector.stories.css';

const meta = preview.meta({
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
  args: { selected: 'Yes' },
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
  args: { zone: 'Palco Entresuelo', minPrice: 15, maxPrice: 15, available: 0, soldOut: true },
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
  { zone: 'Entresuelo', minPrice: 26, maxPrice: 28, available: 12 },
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
  play: async ({ canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole('button', { name: /^Entresuelo/ }));
    await expect(canvas.getByRole('button', { name: /^Entresuelo/ })).toHaveAttribute('aria-pressed', 'true');
    await expect(canvas.getByRole('button', { name: /^Patio de butacas/ })).toHaveAttribute('aria-pressed', 'false');
  },
});
