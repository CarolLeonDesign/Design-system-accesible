import preview from '../../../.storybook/preview';
import { soloEnTests } from '../../../.storybook/play';
import { expect, fn, waitFor } from 'storybook/test';
import { MapSeats } from './MapSeats';
import { PRICES, ZONES, getSeats, type MapZone, type Seat } from './seatData';

const meta = preview.meta({
  component: MapSeats,
  parameters: { layout: 'padded' },
  args: { zone: '1', state: 'Default', onSelectionChange: fn() },
});

/** Nombre accesible que debe tener cada butaca (ver MapSeats.a11y.ts). */
const labelOf = (zone: MapZone, s: Seat, unavailable = false) => {
  const place = `${ZONES[zone].name}, Fila ${s.row}, Asiento ${s.number}`;
  if (unavailable) return `${place}, No disponible`;
  const price = `${PRICES[s.rate].toFixed(2).replace('.', ',')} euros`;
  return [place, `Tarifa ${s.rate}`, s.lowVision && 'Baja visibilidad', s.pmr && 'Plaza de movilidad reducida', price]
    .filter(Boolean)
    .join(', ');
};
const seatAt = (zone: MapZone, x: number, y: number, state: 'Default' | 'Various' | 'SoldOut' = 'Default') =>
  getSeats(zone, state).find((s) => s.x === x && s.y === y)!;

/** `Zone=1`: Patio de butacas, matriz de bloques separados por pasillos, con el escenario delante. */
export const Zone1 = meta.story({
  name: 'Zone 1',
  play: async ({ canvas }) => {
    await expect(canvas.getByRole('grid', { name: 'Plano de butacas: Patio de butacas' })).toBeVisible();
    await expect(canvas.getAllByRole('button')).toHaveLength(getSeats('1', 'Default').length);
    await expect(canvas.getByRole('img', { name: 'Ubicación del escenario' })).toBeVisible();
    const first = seatAt('1', 40, 0);
    await expect(canvas.getByRole('button', { name: labelOf('1', first) })).toHaveAttribute('aria-pressed', 'false');
  },
});

/** `Zone=2`: Palco Entresuelo, bloques verticales en parejas a un lado del escenario. */
export const Zone2 = meta.story({
  name: 'Zone 2',
  args: { zone: '2' },
  play: async ({ canvas }) => {
    await expect(canvas.getByRole('grid', { name: 'Plano de butacas: Palco Entresuelo' })).toBeVisible();
    await expect(canvas.getAllByRole('button')).toHaveLength(12);
    await expect(canvas.getByRole('img', { name: 'Ubicación del escenario' })).toBeVisible();
  },
});

/** `Zone=3`: Entresuelo, disposición curva con la flecha ↓ decorativa hacia el escenario. */
export const Zone3 = meta.story({
  name: 'Zone 3',
  args: { zone: '3' },
  play: async ({ canvas, canvasElement }) => {
    await expect(canvas.getByRole('grid', { name: 'Plano de butacas: Entresuelo' })).toBeVisible();
    await expect(canvas.getAllByRole('button')).toHaveLength(getSeats('3', 'Default').length);
    await expect(canvasElement.querySelector('.map-seats__arrow')).toHaveAttribute('aria-hidden', 'true');
  },
});

/** `State=SoldOut`: todas las butacas Unavailable. Siguen en el árbol y reciben el foco, pero no se pueden elegir. */
export const SoldOut = meta.story({
  args: { state: 'SoldOut', zone: '2' },
  play: async ({ canvas }) => {
    const buttons = canvas.getAllByRole('button');
    for (const b of buttons) {
      await expect(b).toHaveAttribute('aria-disabled', 'true');
      await expect(b).not.toHaveAttribute('aria-pressed');
      await expect(b).toHaveAccessibleName(/No disponible$/);
    }
  },
});

/** `State=Various`: libres, seleccionadas y ocupadas a la vez. */
export const Various = meta.story({
  args: { state: 'Various' },
  play: async ({ canvas }) => {
    await expect(canvas.getAllByRole('button', { pressed: true })).toHaveLength(4);
    const taken = getSeats('1', 'Various').filter((s) => s.status === 'unavailable');
    await expect(canvas.getAllByRole('button').filter((b) => b.getAttribute('aria-disabled') === 'true')).toHaveLength(taken.length);
  },
});

/** Butaca de baja visibilidad: el nombre lo dice porque el tooltip va oculto a los lectores. */
export const BajaVisibilidad = meta.story({
  name: 'Low visibility',
  play: async ({ canvas }) => {
    await expect(canvas.getByRole('button', { name: labelOf('1', seatAt('1', 40, 0)) })).toHaveAccessibleName(/Baja visibilidad/);
  },
});

/** Butaca de movilidad reducida: aro de color y «Plaza de movilidad reducida» en el nombre. */
export const MovilidadReducida = meta.story({
  name: 'PMR',
  play: async ({ canvas }) => {
    const pmr = seatAt('1', 624, 96);
    await expect(canvas.getByRole('button', { name: labelOf('1', pmr) })).toHaveAccessibleName(/Plaza de movilidad reducida/);
  },
});

/** `State=Focus` de una butaca: doble anillo sin desplazar a las vecinas. */
export const Focus = meta.story({
  parameters: { pseudo: { focusVisible: ['.map-seats__cell:first-child .map-seats__button'] } },
});

/** `State=Hover` de una butaca: el cursor pasa a mano y sale el tooltip. */
export const Hover = meta.story({
  play: async ({ canvas, canvasElement, userEvent }) => {
    await userEvent.hover(canvas.getByRole('button', { name: labelOf('1', seatAt('1', 40, 0)) }));
    await expect(canvasElement.querySelector('.tooltip')).toHaveAttribute('aria-hidden', 'true');
    await userEvent.unhover(canvas.getByRole('button', { name: labelOf('1', seatAt('1', 40, 0)) }));
  },
});

/**
 * Tooltip (1.4.13): sale con el ratón, se puede señalar sin que desaparezca, persiste mientras el puntero esté
 * encima y se cierra con Esc sin mover el puntero. Va aria-hidden: la información ya está en el nombre de la butaca.
 */
export const Tooltip = meta.story({
  play: async ({ canvas, canvasElement, userEvent }) => {
    const tip = () => canvasElement.querySelector('.tooltip');
    const seat = canvas.getByRole('button', { name: labelOf('1', seatAt('1', 40, 0)) });
    await userEvent.hover(seat);
    await expect(tip()).toHaveTextContent('Patio de butacas');
    await expect(tip()).toHaveTextContent('Asiento');
    await expect(tip()).toHaveTextContent('18,00 €');
    // Señalable: el puntero pasa de la butaca al tooltip y este sigue ahí
    // (los mismos eventos que lanza un navegador al cruzar de la butaca al tooltip, con `relatedTarget`)
    const tooltip = tip() as Element;
    seat.dispatchEvent(new MouseEvent('mouseout', { bubbles: true, relatedTarget: tooltip }));
    tooltip.dispatchEvent(new MouseEvent('mouseover', { bubbles: true, relatedTarget: seat }));
    await expect(tip()).not.toBeNull();
    // Descartable: Esc lo cierra sin mover el puntero
    seat.focus();
    await userEvent.keyboard('{Escape}');
    await waitFor(() => expect(tip()).toBeNull());
    await userEvent.unhover(tip() ?? seat);
  },
});

/** Una butaca ocupada se anuncia como «No disponible» y no se puede seleccionar, pero se puede enfocar. */
export const NoDisponible = meta.story({
  name: 'Unavailable',
  args: { state: 'Various', onSelectionChange: fn() },
  play: async ({ canvas, userEvent, args }) => {
    const taken = seatAt('1', 432, 0, 'Various');
    const button = canvas.getByRole('button', { name: labelOf('1', taken, true) });
    await expect(button).toHaveAttribute('aria-disabled', 'true');
    button.focus();
    await expect(button).toHaveFocus();
    await userEvent.keyboard(' ');
    await userEvent.click(button);
    await expect(button).not.toHaveAttribute('aria-pressed');
    await expect(args.onSelectionChange).not.toHaveBeenCalled();
  },
});

/** Seleccionar y deseleccionar con el ratón: `aria-pressed`, resumen para el Ticket y anuncio en la región viva. */
export const Seleccion = meta.story({
  name: 'Selección y anuncio',
  play: async ({ canvas, userEvent, args }) => {
    const seat = seatAt('1', 40, 0);
    const button = canvas.getByRole('button', { name: labelOf('1', seat) });
    await userEvent.click(button);
    await expect(button).toHaveAttribute('aria-pressed', 'true');
    await expect(canvas.getByRole('status')).toHaveTextContent(`Asiento ${seat.number}, Fila ${seat.row} añadido. Total: 1 entrada`);
    await expect(args.onSelectionChange).toHaveBeenLastCalledWith([
      expect.objectContaining({ row: seat.row, number: seat.number, rate: 'B', price: 18 }),
    ]);
    await expect(button).toHaveFocus();
    await userEvent.click(button);
    await expect(button).toHaveAttribute('aria-pressed', 'false');
    await expect(canvas.getByRole('status')).toHaveTextContent(`Asiento ${seat.number}, Fila ${seat.row} quitado. Total: 0 entradas`);
  },
});

/**
 * Teclado del patrón Grid de la APG (ver MapSeats.a11y.ts): un paso por cada tecla del contrato.
 * Una sola parada de Tab; flechas, Inicio y Fin recorren el plano; Espacio y Enter alternan; Esc cierra el tooltip.
 */
export const Teclado = meta.story({
  decorators: [
    (Story) => (
      <>
        <button type="button">Antes</button>
        <Story />
        <button type="button">Después</button>
      </>
    ),
  ],
  play: soloEnTests(async ({ canvas, canvasElement, userEvent, step }) => {
    const all = getSeats('1', 'Default');
    const at = (x: number, y: number) => canvas.getByRole('button', { name: labelOf('1', seatAt('1', x, y)) });
    const tip = () => canvasElement.querySelector('.tooltip');
    const lastSeat = all.reduce((a, b) => (b.y > a.y || (b.y === a.y && b.x > a.x) ? b : a));

    await step('Tab: entra en la primera butaca (esquina superior izquierda)', async () => {
      canvas.getByRole('button', { name: 'Antes' }).focus();
      await userEvent.tab();
      await expect(at(40, 0)).toHaveFocus();
      await expect(at(40, 0)).toHaveAttribute('tabindex', '0');
      await expect(at(64, 0)).toHaveAttribute('tabindex', '-1');
      await expect(tip()).toHaveTextContent('Patio de butacas');
    });

    await step('→: siguiente butaca de la fila', async () => {
      await userEvent.keyboard('{ArrowRight}');
      await expect(at(64, 0)).toHaveFocus();
      await expect(at(64, 0)).toHaveAttribute('tabindex', '0');
    });

    await step('←: butaca anterior y, en el extremo, se queda', async () => {
      await userEvent.keyboard('{ArrowLeft}');
      await expect(at(40, 0)).toHaveFocus();
      await userEvent.keyboard('{ArrowLeft}');
      await expect(at(40, 0)).toHaveFocus();
    });

    await step('Fin e Inicio: última y primera butaca de la fila', async () => {
      await userEvent.keyboard('{End}');
      await expect(at(672, 0)).toHaveFocus();
      await userEvent.keyboard('{Home}');
      await expect(at(40, 0)).toHaveFocus();
    });

    await step('→ salta el pasillo central de la fila', async () => {
      await userEvent.keyboard('{End}{Home}');
      for (let x = 40; x < 328; x += 24) await userEvent.keyboard('{ArrowRight}');
      await expect(at(328, 0)).toHaveFocus();
      await userEvent.keyboard('{ArrowRight}');
      await expect(at(384, 0)).toHaveFocus();
    });

    await step('↓: fila inferior, en la columna más cercana', async () => {
      await userEvent.keyboard('{Home}{ArrowDown}{ArrowDown}');
      // La fila y=48 empieza en x=64: desde x=40 llega a la butaca más cercana
      await expect(at(64, 48)).toHaveFocus();
    });

    await step('↑: fila superior, y en la primera fila se queda', async () => {
      await userEvent.keyboard('{ArrowUp}{ArrowUp}');
      await expect(at(64, 0)).toHaveFocus();
      await userEvent.keyboard('{ArrowUp}');
      await expect(at(64, 0)).toHaveFocus();
    });

    await step('↓ cruza los pasillos horizontales entre bloques', async () => {
      await userEvent.keyboard('{ArrowDown}'.repeat(6));
      await expect(at(88, 144)).toHaveFocus();
      await userEvent.keyboard('{ArrowDown}');
      await expect(at(88, 200)).toHaveFocus();
    });

    await step('Ctrl + Fin y Ctrl + Inicio: última y primera butaca del plano', async () => {
      await userEvent.keyboard('{Control>}{End}{/Control}');
      await expect(at(lastSeat.x, lastSeat.y)).toHaveFocus();
      await userEvent.keyboard('{Control>}{Home}{/Control}');
      await expect(at(40, 0)).toHaveFocus();
    });

    await step('Espacio: selecciona sin mover el foco', async () => {
      await userEvent.keyboard(' ');
      await expect(at(40, 0)).toHaveAttribute('aria-pressed', 'true');
      await expect(at(40, 0)).toHaveFocus();
    });

    await step('Enter: deselecciona sin mover el foco', async () => {
      await userEvent.keyboard('{Enter}');
      await expect(at(40, 0)).toHaveAttribute('aria-pressed', 'false');
      await expect(at(40, 0)).toHaveFocus();
    });

    await step('Esc: cierra el tooltip y el foco no se mueve', async () => {
      await expect(tip()).not.toBeNull();
      await userEvent.keyboard('{Escape}');
      await expect(tip()).toBeNull();
      await expect(at(40, 0)).toHaveFocus();
    });

    await step('Tab: una sola parada, el siguiente Tab sale del plano', async () => {
      await userEvent.keyboard('{ArrowRight}{ArrowRight}');
      await userEvent.tab();
      await expect(canvas.getByRole('button', { name: 'Después' })).toHaveFocus();
    });

    await step('Mayús + Tab: sale hacia atrás y al volver entra por la primera butaca', async () => {
      await userEvent.tab({ shift: true });
      await expect(at(40, 0)).toHaveFocus();
      await userEvent.tab({ shift: true });
      await expect(canvas.getByRole('button', { name: 'Antes' })).toHaveFocus();
    });
  }),
});
