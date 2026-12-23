import { useRef, useState } from 'react';
import preview from '../../../.storybook/preview';
import { figmaDesign } from '../../../.storybook/figma';
import { soloEnTests } from '../../../.storybook/play';
import { expect, fn, waitFor } from 'storybook/test';
import { Ticket, type TicketProps } from './Ticket';
import { formatPrice } from '../../utils/format';
import './Ticket.stories.css';
import { withScreenReader } from '../../test/screenReader';

const meta = preview.meta({
  parameters: { design: figmaDesign('117:22504') },
  component: Ticket,
  // Ticket es un <li>: cada historia lo pinta dentro de su lista
  render: (args) => (
    <ul className="ticket-stories__list" role="list" aria-label="Entradas seleccionadas">
      <Ticket {...args} />
    </ul>
  ),
  args: { zone: 'Patio de butacas', rate: 'A', row: 10, seat: 21, seatType: 'Estándar', price: 28, onDelete: fn() },
});

/** Entrada estándar con tarifa A. */
export const Estandar = meta.story({
  name: 'Estándar',
  play: soloEnTests((ctx) =>
    withScreenReader(ctx, async (sr, { canvas, userEvent, args }) => {
      await expect(canvas.getByRole('listitem')).toHaveTextContent('Patio de butacas');
      await expect(canvas.getByRole('img', { name: 'Tarifa A' })).toBeVisible();
      // Orden de lectura de la ficha: zona, tarifa, fila, asiento, tipo, precio y, lo último, el botón
      await sr.nextUntil('button, Eliminar entrada');
      const heard = sr.spoken();
      const order = ['Patio de butacas', 'Tarifa A', 'Fila', 'Asiento', 'Estándar', '28,00', 'button, Eliminar']
        .map((text) => heard.findIndex((phrase) => phrase.includes(text)));
      await expect(order).not.toContain(-1);
      await expect(order).toEqual([...order].sort((a, b) => a - b));
      await userEvent.click(canvas.getByRole('button', { name: 'Eliminar entrada: Patio de butacas, fila 10, asiento 21' }));
      await expect(args.onDelete).toHaveBeenCalledTimes(1);
    })),
});

/** Tarifas A–D: cambia el icono SeatsTypes; la letra acompaña siempre al color. */
export const Tarifas = meta.story({
  render: (args) => (
    <ul className="ticket-stories__list" role="list" aria-label="Entradas seleccionadas">
      <Ticket {...args} rate="A" seat={21} price={28} />
      <Ticket {...args} rate="B" seat={22} price={18} />
      <Ticket {...args} rate="C" zone="Entresuelo" row={2} seat={12} price={26} />
      <Ticket {...args} rate="D" zone="Palco Entresuelo" row={2} seat={7} price={15} />
    </ul>
  ),
});

/** Butaca de movilidad reducida (PMR): el texto sustituye a «Estándar». */
export const MovilidadReducida = meta.story({
  name: 'Movilidad reducida',
  args: { seatType: 'Movilidad reducida' },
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
      <ul className="ticket-stories__list" role="list" aria-label="Entradas seleccionadas">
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
  play: soloEnTests((ctx) =>
    withScreenReader(ctx, async (sr, { canvas, userEvent }) => {
    await sr.expectSpoken('heading, Tus entradas (2), level 2');
    await sr.nextUntil('list, Entradas seleccionadas');
    await sr.nextUntil('image, Tarifa D');
    await userEvent.click(canvas.getByRole('button', { name: 'Eliminar entrada: Patio de butacas, fila 10, asiento 21' }));
    await expect(canvas.getByRole('status')).toHaveTextContent('Entrada eliminada. Total: 28,00');
    await expect(canvas.getAllByRole('listitem')).toHaveLength(1);
    // Se anuncia el nuevo total y el foco pasa a la entrada siguiente
    await sr.waitForSpoken('polite: Entrada eliminada. Total: 28,00');
    await sr.waitForSpoken('button, Eliminar entrada: Patio de butacas, fila 10, asiento 22');
  })),
});

/** Teclado: Tab recorre los botones; Enter y Espacio eliminan y el foco pasa a otra entrada o al título. */
export const Teclado = meta.story({
  render: () => <TicketList />,
  play: soloEnTests((ctx) =>
    withScreenReader(ctx, async (sr, { canvas, userEvent }) => {
      const first = canvas.getByRole('button', { name: 'Eliminar entrada: Patio de butacas, fila 10, asiento 21' });
      const second = canvas.getByRole('button', { name: 'Eliminar entrada: Patio de butacas, fila 10, asiento 22' });
      await userEvent.tab();
      await expect(first).toHaveFocus();
      await sr.expectSpoken('button, Eliminar entrada: Patio de butacas, fila 10, asiento 21');
      await userEvent.tab();
      await expect(second).toHaveFocus();
      await userEvent.tab({ shift: true });
      await expect(first).toHaveFocus();
      await userEvent.keyboard('{Enter}');
      await waitFor(() => expect(second).toHaveFocus());
      await sr.waitForSpoken('polite: Entrada eliminada. Total: 28,00');
      await userEvent.keyboard(' ');
      await waitFor(() => expect(canvas.getByRole('heading', { name: 'Tus entradas (0)' })).toHaveFocus());
      await sr.waitForSpoken('heading, Tus entradas (0)');
    })),
});
