import { useRef, useState } from 'react';
import preview from '../../../.storybook/preview';
import { soloEnTests } from '../../../.storybook/play';
import { expect, fn } from 'storybook/test';
import { Ticket, type TicketProps } from './Ticket';
import { formatPrice } from '../../utils/format';
import './Ticket.stories.css';

const meta = preview.meta({
  component: Ticket,
  // Ticket es un <li>: cada historia lo pinta dentro de su lista
  render: (args) => (
    <ul className="ticket-stories__list" aria-label="Entradas seleccionadas">
      <Ticket {...args} />
    </ul>
  ),
  args: { zone: 'Patio de butacas', rate: 'A', row: 10, seat: 21, seatType: 'Estándar', price: 15, onDelete: fn() },
});

/** Entrada estándar con tarifa A. */
export const Estandar = meta.story({
  name: 'Estándar',
  play: async ({ canvas, userEvent, args }) => {
    await expect(canvas.getByRole('listitem')).toHaveTextContent('Patio de butacas');
    await expect(canvas.getByRole('img', { name: 'Tarifa A' })).toBeVisible();
    await userEvent.click(canvas.getByRole('button', { name: 'Eliminar entrada: Patio de butacas, fila 10, asiento 21' }));
    await expect(args.onDelete).toHaveBeenCalledTimes(1);
  },
});

/** Tarifas A–D: cambia el icono SeatsTypes; la letra acompaña siempre al color. */
export const Tarifas = meta.story({
  render: (args) => (
    <ul className="ticket-stories__list" aria-label="Entradas seleccionadas">
      <Ticket {...args} rate="A" seat={21} price={15} />
      <Ticket {...args} rate="B" seat={22} price={18} />
      <Ticket {...args} rate="C" zone="Entresuelo" row={2} seat={12} price={26} />
      <Ticket {...args} rate="D" zone="Entresuelo" row={1} seat={12} price={28} />
    </ul>
  ),
});

/** Butaca de movilidad reducida (PMR): el texto sustituye a «Estándar». */
export const MovilidadReducida = meta.story({
  name: 'Movilidad reducida',
  args: { zone: 'Entresuelo', rate: 'D', row: 7, seat: 21, seatType: 'Movilidad reducida', price: 28 },
});

/** Estados del botón eliminar (Button / Ghost · M): hover. */
export const EliminarHover = meta.story({ name: 'Eliminar · Hover', parameters: { pseudo: { hover: true } } });

/** Estados del botón eliminar: foco. */
export const EliminarFocus = meta.story({ name: 'Eliminar · Focus', parameters: { pseudo: { focusVisible: true } } });

/** Zona con nombre largo: pasa a otra línea, no se trunca. */
export const TextoLargo = meta.story({
  name: 'Texto largo',
  args: { zone: 'Palco Entresuelo · Pares, junto al pasillo central', seatType: 'Movilidad reducida' },
});

const initial: (Omit<TicketProps, 'onDelete' | 'id'> & { ticketId: number })[] = [
  { ticketId: 1, zone: 'Patio de butacas', rate: 'D', row: 10, seat: 21, price: 28 },
  { ticketId: 2, zone: 'Patio de butacas', rate: 'D', row: 10, seat: 22, price: 28 },
];

function TicketList() {
  const [tickets, setTickets] = useState(initial);
  const [message, setMessage] = useState('');
  const refs = useRef(new Map<number, HTMLButtonElement | null>());
  const title = useRef<HTMLHeadingElement>(null);

  const remove = (index: number) => {
    const next = tickets.filter((_, i) => i !== index);
    setTickets(next);
    const total = next.reduce((sum, t) => sum + t.price, 0);
    setMessage(`Entrada eliminada. Total: ${formatPrice(total)}`);
    // El foco pasa al siguiente ticket o, si no quedan, al título de la lista
    const target = next[index] ?? next[index - 1];
    requestAnimationFrame(() => (target ? refs.current.get(target.ticketId)?.focus() : title.current?.focus()));
  };

  return (
    <div className="ticket-stories__panel">
      <h2 ref={title} tabIndex={-1} className="ticket-stories__title">Tus entradas ({tickets.length})</h2>
      <ul className="ticket-stories__list" aria-label="Entradas seleccionadas">
        {tickets.map(({ ticketId, ...t }, i) => (
          <Ticket key={ticketId} {...t} deleteRef={(el) => { refs.current.set(ticketId, el); }} onDelete={() => remove(i)} />
        ))}
      </ul>
      <div role="status" className="sr-only">{message}</div>
    </div>
  );
}

/** Lista con eliminación: el foco pasa al siguiente ticket y se anuncia el nuevo total en `role="status"`. */
export const ListaInteractiva = meta.story({
  name: 'Lista interactiva',
  render: () => <TicketList />,
  play: soloEnTests(async ({ canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole('button', { name: 'Eliminar entrada: Patio de butacas, fila 10, asiento 21' }));
    await expect(canvas.getByRole('status')).toHaveTextContent('Entrada eliminada. Total: 28,00');
    await expect(canvas.getAllByRole('listitem')).toHaveLength(1);
  }),
});
