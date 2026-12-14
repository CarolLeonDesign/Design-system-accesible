import preview from '../../../.storybook/preview';
import { soloEnTests } from '../../../.storybook/play';
import { expect, fn } from 'storybook/test';
import { MapSeats } from './MapSeats';
import { seatLabel } from './seatLabel';
import { getSeats, type MapState, type MapZone } from './seatData';

const meta = preview.meta({
  component: MapSeats,
  parameters: { layout: 'centered' },
  args: { zone: '1', state: 'Default', onSelectionChange: fn() },
});

/** Nombre accesible de la butaca en (x, y) de una zona, tal como lo anuncia un lector de pantalla. */
const nameAt = (zone: MapZone, state: MapState, x: number, y: number) => {
  const seat = getSeats(zone, state).find((s) => s.x === x && s.y === y)!;
  return seatLabel(zone, seat);
};

/** `Zone=1, State=Default`: Patio de butacas con todas las localidades disponibles y su tarifa. */
export const Default = meta.story({
  play: async ({ canvas }) => {
    await expect(canvas.getByRole('grid', { name: 'Plano de Patio de butacas' })).toBeVisible();
    await expect(canvas.getByRole('img', { name: 'Ubicación del escenario' })).toBeVisible();
    const first = canvas.getByRole('button', { name: nameAt('1', 'Default', 40, 0) });
    await expect(first).toHaveAttribute('aria-pressed', 'false');
    await expect(first).toHaveAttribute('tabindex', '0');
  },
});

/** `State=SoldOut`: todas las localidades no disponibles, pero enfocables para saber por qué no se pueden elegir. */
export const SoldOut = meta.story({
  name: 'SoldOut',
  args: { state: 'SoldOut' },
  play: async ({ canvas }) => {
    const buttons = canvas.getAllByRole('button');
    for (const b of buttons) {
      await expect(b).toHaveAttribute('aria-disabled', 'true');
      await expect(b).not.toHaveAttribute('aria-pressed');
    }
    await expect(canvas.getByRole('button', { name: nameAt('1', 'SoldOut', 40, 0) })).toBeVisible();
  },
});

/** `State=Various`: localidades disponibles, seleccionadas y ocupadas a la vez. */
export const Various = meta.story({
  name: 'Various',
  args: { state: 'Various' },
  play: async ({ canvas }) => {
    await expect(canvas.getByRole('button', { name: nameAt('1', 'Various', 384, 96) })).toHaveAttribute('aria-pressed', 'true');
    await expect(canvas.getByRole('button', { name: nameAt('1', 'Various', 432, 0) })).toHaveAttribute('aria-disabled', 'true');
    await expect(canvas.getByRole('button', { name: nameAt('1', 'Various', 40, 0) })).toHaveAttribute('aria-pressed', 'false');
  },
});

/** `Zone=1`: Patio de butacas, bloques separados por pasillos y escenario frontal. */
export const Zona1 = meta.story({
  name: 'Zone 1',
  args: { zone: '1', state: 'Various' },
  play: async ({ canvas }) => {
    await expect(canvas.getByRole('grid', { name: 'Plano de Patio de butacas' })).toBeVisible();
  },
});

/** `Zone=2`: Palco Entresuelo, dos columnas de seis butacas junto al escenario. */
export const Zona2 = meta.story({
  name: 'Zone 2',
  args: { zone: '2', state: 'Various' },
  play: async ({ canvas }) => {
    await expect(canvas.getByRole('grid', { name: 'Plano de Palco Entresuelo' })).toBeVisible();
    await expect(canvas.getAllByRole('button')).toHaveLength(12);
  },
});

/** `Zone=3`: Entresuelo en arco, con la flecha decorativa hacia el escenario (oculta a los lectores). */
export const Zona3 = meta.story({
  name: 'Zone 3',
  args: { zone: '3', state: 'Various' },
  play: async ({ canvas, canvasElement }) => {
    await expect(canvas.getByRole('grid', { name: 'Plano de Entresuelo' })).toBeVisible();
    await expect(canvasElement.querySelector('.map-seats__arrow')).toHaveAttribute('aria-hidden', 'true');
  },
});

/** Estado `Focus`: doble anillo «Focus style» que rodea el círculo sin desplazar a las vecinas. */
export const Focus = meta.story({
  parameters: { pseudo: { focusVisible: ['.map-seats__button[tabindex="0"]'] } },
});

/** Estado `Hover`: el tooltip con zona, fila, asiento y precio exacto, y se puede recorrer con el puntero. */
export const Hover = meta.story({
  args: { state: 'Various' },
  play: async ({ canvas, canvasElement, userEvent }) => {
    await userEvent.hover(canvas.getByRole('button', { name: nameAt('1', 'Various', 384, 96) }));
    await expect(canvasElement.querySelector('.tooltip')).toBeInTheDocument();
  },
});

/** Selección con Espacio y Enter: alterna `aria-pressed`, mantiene el foco y anuncia el cambio en la región `status`. */
export const Seleccion = meta.story({
  parameters: { keepFocus: true },
  play: soloEnTests(async ({ canvas, userEvent, args, step }) => {
    const seat = () => canvas.getByRole('button', { name: nameAt('1', 'Default', 40, 0) });
    const { row, number } = getSeats('1', 'Default').find((s) => s.x === 40 && s.y === 0)!;

    await step('Espacio: selecciona y anuncia', async () => {
      await userEvent.tab();
      await userEvent.keyboard(' ');
      await expect(seat()).toHaveAttribute('aria-pressed', 'true');
      await expect(seat()).toHaveFocus();
      await expect(canvas.getByRole('status')).toHaveTextContent(`Asiento ${number}, Fila ${row} añadido. Total: 1 entrada`);
      await expect(args.onSelectionChange).toHaveBeenCalledTimes(1);
    });

    await step('Enter: deselecciona y anuncia', async () => {
      await userEvent.keyboard('{Enter}');
      await expect(seat()).toHaveAttribute('aria-pressed', 'false');
      await expect(seat()).toHaveFocus();
      await expect(canvas.getByRole('status')).toHaveTextContent(`Asiento ${number}, Fila ${row} quitado. Total: 0 entradas`);
    });
  }),
});

/** Una butaca ocupada se puede enfocar, pero Espacio y Enter no la seleccionan. */
export const NoDisponible = meta.story({
  name: 'Unavailable',
  args: { state: 'Various' },
  parameters: { keepFocus: true },
  play: soloEnTests(async ({ canvas, userEvent, args }) => {
    const seat = canvas.getByRole('button', { name: nameAt('1', 'Various', 432, 0) });
    seat.focus();
    await expect(seat).toHaveFocus();
    await userEvent.keyboard(' ');
    await userEvent.keyboard('{Enter}');
    await expect(seat).toHaveAttribute('aria-disabled', 'true');
    await expect(seat).not.toHaveAttribute('aria-pressed');
    await expect(args.onSelectionChange).not.toHaveBeenCalled();
    await expect(canvas.getByRole('status')).toBeEmptyDOMElement();
  }),
});

/** Tooltip con foco: aparece al enfocar, se cierra con Esc sin mover el foco y es oculto a los lectores. */
export const Tooltip = meta.story({
  parameters: { keepFocus: true },
  play: soloEnTests(async ({ canvas, canvasElement, userEvent, step }) => {
    const tooltip = () => canvasElement.querySelector('.tooltip');

    await step('Foco: aparece el tooltip, oculto a los lectores', async () => {
      await userEvent.tab();
      await expect(tooltip()).toHaveAttribute('aria-hidden', 'true');
      await expect(tooltip()).toHaveTextContent('Patio de butacas');
    });

    await step('Esc: lo cierra sin mover el foco', async () => {
      await userEvent.keyboard('{Escape}');
      await expect(tooltip()).toBeNull();
      await expect(canvas.getByRole('button', { name: nameAt('1', 'Default', 40, 0) })).toHaveFocus();
    });

    await step('Puntero: se puede entrar en el tooltip sin que desaparezca', async () => {
      await userEvent.hover(canvas.getByRole('button', { name: nameAt('1', 'Default', 64, 0) }));
      await userEvent.hover(tooltip() as Element);
      await expect(tooltip()).toBeInTheDocument();
    });
  }),
});

/**
 * Teclado del patrón Grid de la APG (ver MapSeats.a11y.ts): un paso por cada tecla del contrato.
 * El plano es una sola parada de Tab; el botón «Después del plano» representa el siguiente control de la página.
 */
export const Teclado = meta.story({
  decorators: [
    (Story) => (
      <>
        <button type="button">Antes del plano</button>
        <Story />
        <button type="button">Después del plano</button>
      </>
    ),
  ],
  parameters: { keepFocus: true },
  play: soloEnTests(async ({ canvas, canvasElement, userEvent, step }) => {
    const at = (x: number, y: number) => canvas.getByRole('button', { name: nameAt('1', 'Default', x, y) });
    const grid = canvas.getByRole('grid');
    const doc = canvasElement.ownerDocument;

    await step('Tab: entra en la primera butaca (esquina superior izquierda)', async () => {
      canvas.getByRole('button', { name: 'Antes del plano' }).focus();
      await userEvent.tab();
      await expect(at(40, 0)).toHaveFocus();
      await expect(at(40, 0)).toHaveAttribute('tabindex', '0');
      await expect(at(64, 0)).toHaveAttribute('tabindex', '-1');
    });

    await step('→: siguiente butaca de la fila', async () => {
      await userEvent.keyboard('{ArrowRight}');
      await expect(at(64, 0)).toHaveFocus();
    });

    await step('→ en el pasillo: salta al bloque contiguo de la misma fila', async () => {
      await userEvent.keyboard('{ArrowRight}'.repeat(11));
      await expect(at(328, 0)).toHaveFocus();
      await userEvent.keyboard('{ArrowRight}');
      await expect(at(384, 0)).toHaveFocus();
    });

    await step('←: butaca anterior, también a través del pasillo', async () => {
      await userEvent.keyboard('{ArrowLeft}');
      await expect(at(328, 0)).toHaveFocus();
    });

    await step('↓: fila inferior con la columna más cercana', async () => {
      await userEvent.keyboard('{ArrowDown}');
      await expect(at(328, 24)).toHaveFocus();
    });

    await step('↑: fila superior', async () => {
      await userEvent.keyboard('{ArrowUp}');
      await expect(at(328, 0)).toHaveFocus();
      await userEvent.keyboard('{ArrowUp}');
      await expect(at(328, 0)).toHaveFocus();
    });

    await step('↓ entre bloques: pasa el pasillo horizontal (y 144 → y 200)', async () => {
      await userEvent.keyboard('{ArrowDown}'.repeat(6));
      await expect(at(328, 144)).toHaveFocus();
      await userEvent.keyboard('{ArrowDown}');
      await expect(at(328, 200)).toHaveFocus();
    });

    await step('Fin: última butaca de la fila', async () => {
      await userEvent.keyboard('{End}');
      await expect(at(624, 200)).toHaveFocus();
      await userEvent.keyboard('{ArrowRight}');
      await expect(at(624, 200)).toHaveFocus();
    });

    await step('Inicio: primera butaca de la fila', async () => {
      await userEvent.keyboard('{Home}');
      await expect(at(88, 200)).toHaveFocus();
      await userEvent.keyboard('{ArrowLeft}');
      await expect(at(88, 200)).toHaveFocus();
    });

    await step('Ctrl + Fin: última butaca de la última fila', async () => {
      await userEvent.keyboard('{Control>}{End}{/Control}');
      await expect(at(624, 344)).toHaveFocus();
    });

    await step('Ctrl + Inicio: primera butaca de la primera fila', async () => {
      await userEvent.keyboard('{Control>}{Home}{/Control}');
      await expect(at(40, 0)).toHaveFocus();
    });

    await step('Tab: sale del plano al siguiente control', async () => {
      await userEvent.tab();
      await expect(canvas.getByRole('button', { name: 'Después del plano' })).toHaveFocus();
      await expect(grid.contains(doc.activeElement)).toBe(false);
    });

    await step('Mayús + Tab: vuelve a entrar por la última butaca enfocada y otro Mayús + Tab sale hacia atrás', async () => {
      await userEvent.tab({ shift: true });
      await expect(at(40, 0)).toHaveFocus();
      await userEvent.tab({ shift: true });
      await expect(canvas.getByRole('button', { name: 'Antes del plano' })).toHaveFocus();
      await expect(grid.contains(doc.activeElement)).toBe(false);
    });
  }),
});
