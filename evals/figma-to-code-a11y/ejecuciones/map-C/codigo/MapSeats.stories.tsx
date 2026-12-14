import preview from '../../../.storybook/preview';
import { expect, fn } from 'storybook/test';
import { MapSeats } from './MapSeats';

const meta = preview.meta({
  component: MapSeats,
  parameters: { layout: 'centered' },
  args: { zone: '1', state: 'Default', onSelectionChange: fn() },
});

/** `Zone=1, State=Default`: Patio de butacas con todas las localidades disponibles. */
export const Zone1 = meta.story({
  name: 'Zone 1',
  play: async ({ canvas }) => {
    await expect(canvas.getByRole('grid', { name: 'Plano de butacas: Patio de butacas' })).toBeVisible();
    await expect(canvas.getByRole('img', { name: 'Ubicación del escenario' })).toBeInTheDocument();
    await expect(canvas.getAllByRole('button', { name: /Tarifa B/ }).length).toBeGreaterThan(0);
  },
});

/** `Zone=2`: Palco Entresuelo, dos filas verticales de parejas. */
export const Zone2 = meta.story({
  name: 'Zone 2',
  args: { zone: '2' },
  play: async ({ canvas }) => {
    await expect(canvas.getByRole('grid', { name: 'Plano de butacas: Palco Entresuelo' })).toBeVisible();
    await expect(canvas.getAllByRole('button')).toHaveLength(12);
  },
});

/** `Zone=3`: Entresuelo en arco, con la flecha decorativa hacia el escenario. */
export const Zone3 = meta.story({
  name: 'Zone 3',
  args: { zone: '3' },
  play: async ({ canvas, canvasElement }) => {
    await expect(canvas.getByRole('grid', { name: 'Plano de butacas: Entresuelo' })).toBeVisible();
    // La flecha ↓ no se verbaliza
    await expect(canvasElement.querySelector('.map-seats__arrow')).toHaveAttribute('aria-hidden', 'true');
  },
});

/** `State=SoldOut`: todas las localidades no disponibles, pero inspeccionables con el foco. */
export const SoldOut = meta.story({
  name: 'SoldOut',
  args: { zone: '3', state: 'SoldOut' },
  play: async ({ canvas }) => {
    const buttons = canvas.getAllByRole('button');
    for (const b of buttons) await expect(b).toHaveAttribute('aria-disabled', 'true');
    await expect(buttons[0]).toHaveAccessibleName(/No disponible$/);
  },
});

/** `State=Various`: localidades disponibles, seleccionadas y ocupadas a la vez. */
export const Various = meta.story({
  name: 'Various',
  play: async ({ canvas }) => {
    await expect(canvas.getAllByRole('button', { pressed: true }).length).toBeGreaterThan(0);
    await expect(canvas.getAllByRole('button', { pressed: false }).length).toBeGreaterThan(0);
    await expect(canvas.getAllByRole('button', { name: /No disponible/ }).length).toBeGreaterThan(0);
  },
  args: { state: 'Various' },
});

/** Seleccionar con el ratón: aria-pressed, anuncio en la región viva y callback. */
export const Seleccion = meta.story({
  args: { zone: '2' },
  play: async ({ canvas, userEvent, args }) => {
    const seat = canvas.getByRole('button', { name: 'Palco Entresuelo, Fila 1, Asiento 1, Tarifa C, 26,00 euros' });
    await expect(seat).toHaveAttribute('aria-pressed', 'false');
    await userEvent.click(seat);
    await expect(seat).toHaveAttribute('aria-pressed', 'true');
    await expect(canvas.getByRole('status')).toHaveTextContent('Asiento 1, Fila 1 añadido. Total: 1 entrada');
    await expect(args.onSelectionChange).toHaveBeenCalledTimes(1);
    await userEvent.click(seat);
    await expect(seat).toHaveAttribute('aria-pressed', 'false');
    await expect(canvas.getByRole('status')).toHaveTextContent('Asiento 1, Fila 1 eliminado. Total: 0 entradas');
  },
});

/** Una butaca no disponible no se puede seleccionar. */
export const ButacaNoDisponible = meta.story({
  args: { state: 'Various' },
  play: async ({ canvas, userEvent, args }) => {
    const seat = canvas.getAllByRole('button', { name: /No disponible/ })[0];
    await userEvent.click(seat);
    await expect(seat).not.toHaveAttribute('aria-pressed');
    await expect(args.onSelectionChange).not.toHaveBeenCalled();
    await expect(canvas.getByRole('status')).toBeEmptyDOMElement();
  },
});

/** Tooltip con el foco y con el ratón: zona, fila, asiento y precio exacto; Esc lo cierra. */
export const Tooltip = meta.story({
  name: 'Tooltip',
  args: { zone: '2' },
  parameters: { keepFocus: true },
  play: async ({ canvas, canvasElement, userEvent, step }) => {
    const tip = () => canvasElement.querySelector('.tooltip');
    await step('Hover: aparece con zona, fila, asiento y precio', async () => {
      const seat = canvas.getByRole('button', { name: /Fila 1, Asiento 1,/ });
      await userEvent.hover(seat);
      await expect(tip()).toHaveTextContent('Palco Entresuelo');
      await expect(tip()).toHaveTextContent('26,00 €');
      await expect(tip()).toHaveAttribute('aria-hidden', 'true');
      await userEvent.unhover(seat);
    });
    await step('Foco: aparece al entrar con Tab', async () => {
      await userEvent.tab();
      await expect(tip()).not.toBeNull();
    });
    await step('Esc: lo cierra sin mover el foco', async () => {
      const focused = canvasElement.ownerDocument.activeElement;
      await userEvent.keyboard('{Escape}');
      await expect(tip()).toBeNull();
      await expect(focused).toHaveFocus();
    });
  },
});

/** `State=Focus`: doble anillo «Focus style» alrededor de la butaca. */
export const Focus = meta.story({
  args: { zone: '2' },
  parameters: { keepFocus: true },
  play: async ({ canvas, userEvent }) => {
    await userEvent.tab();
    await expect(canvas.getAllByRole('button')[0]).toHaveFocus();
  },
});

/** Teclado: un step por fila del contrato. */
export const Teclado = meta.story({
  args: { zone: '2', state: 'Various' },
  parameters: { keepFocus: true },
  play: async ({ canvas, userEvent, step }) => {
    const buttons = () => canvas.getAllByRole('button');
    const active = () => document.activeElement as HTMLElement;
    const tabStops = () => buttons().filter((b) => b.tabIndex === 0);

    await step('Tab: una sola parada, en la primera butaca', async () => {
      await expect(tabStops()).toHaveLength(1);
      await userEvent.tab();
      await expect(active()).toHaveAccessibleName(/Fila 2, Asiento 12,/);
      await expect(active()).toBe(tabStops()[0]);
    });
    await step('→: siguiente butaca de la misma fila', async () => {
      await userEvent.keyboard('{ArrowRight}');
      await expect(active()).toHaveAccessibleName(/Fila 1, Asiento 11,/);
    });
    await step('←: butaca anterior de la misma fila', async () => {
      await userEvent.keyboard('{ArrowLeft}');
      await expect(active()).toHaveAccessibleName(/Fila 2, Asiento 12,/);
    });
    await step('↓: fila de abajo, columna más cercana', async () => {
      const before = active().getAttribute('aria-label');
      await userEvent.keyboard('{ArrowDown}');
      await expect(active().getAttribute('aria-label')).not.toBe(before);
      await expect(active()).toHaveAccessibleName(/Fila 2, Asiento 10,/);
    });
    await step('↑: fila de arriba', async () => {
      await userEvent.keyboard('{ArrowUp}');
      await expect(active()).toHaveAccessibleName(/Fila 2, Asiento 12,/);
    });
    await step('Fin: última butaca de la fila', async () => {
      await userEvent.keyboard('{End}');
      await expect(active()).toHaveAccessibleName(/Fila 1, Asiento 11,/);
    });
    await step('Inicio: primera butaca de la fila', async () => {
      await userEvent.keyboard('{Home}');
      await expect(active()).toHaveAccessibleName(/Fila 2, Asiento 12,/);
    });
    await step('Espacio: selecciona y mantiene el foco', async () => {
      const seat = active();
      await expect(seat).toHaveAttribute('aria-pressed', 'false');
      await userEvent.keyboard(' ');
      await expect(seat).toHaveAttribute('aria-pressed', 'true');
      await expect(seat).toHaveFocus();
      await expect(canvas.getByRole('status')).toHaveTextContent('añadido');
    });
    await step('Enter: deselecciona y mantiene el foco', async () => {
      const seat = active();
      await userEvent.keyboard('{Enter}');
      await expect(seat).toHaveAttribute('aria-pressed', 'false');
      await expect(seat).toHaveFocus();
    });
    await step('Esc: cierra el tooltip', async () => {
      await userEvent.keyboard('{Escape}');
      await expect(document.querySelector('.tooltip')).toBeNull();
    });
    await step('Tab: sale del mapa', async () => {
      await userEvent.tab();
      await expect(buttons()).not.toContain(active());
    });
  },
});
