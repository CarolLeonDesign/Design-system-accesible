import preview from '../../../.storybook/preview';
import { figmaDesign } from '../../../.storybook/figma';
import { soloEnTests } from '../../../.storybook/play';
import { expect, fn, waitFor } from 'storybook/test';
import { useEffect, useRef, useState } from 'react';
import { MapSeats } from './MapSeats';
import { ZONES } from './seatData';
import { MapZones, type ZoneId } from '../MapZones/MapZones';
import { Button } from '../Button/Button';
import { Notification } from '../Notification/Notification';
import './MapSeats.stories.css';
import { withScreenReader } from '../../test/screenReader';

const meta = preview.meta({
  parameters: { design: figmaDesign('116:18122') },
  component: MapSeats,
  args: { onSelectionChange: fn() },
});

/** Zona 1, Patio de butacas: todas las butacas libres. */
export const Zona1 = meta.story({
  name: 'Zone 1 · Default',
  args: { zone: '1', state: 'Default' },
  play: async ({ canvas }) => {
    await expect(canvas.getByRole('grid', { name: 'Plano de butacas: Patio de butacas' })).toBeVisible();
    await expect(canvas.getByRole('img', { name: 'Ubicación del escenario' })).toBeVisible();
  },
});

/** Zona 1 con butacas ocupadas y seleccionadas. */
export const Zona1Varias = meta.story({ name: 'Zone 1 · Various', args: { zone: '1', state: 'Various' } });

/** Zona 1 agotada: todas no disponibles, pero se pueden recorrer para saber por qué. */
export const Zona1Agotada = meta.story({ name: 'Zone 1 · SoldOut', args: { zone: '1', state: 'SoldOut' } });

/** Zona 2, Palco Entresuelo. */
export const Zona2 = meta.story({
  name: 'Zone 2 · Default',
  args: { zone: '2', state: 'Default' },
  // Lo que se oye al leer el plano: la cuadrícula, sus filas y celdas, y después el escenario
  play: (ctx) =>
    withScreenReader(ctx, async (sr) => {
      await sr.nextUntil('grid, Plano de butacas: Palco Entresuelo, Usa las flechas');
      await sr.nextUntil(/^row/);
      await sr.nextUntil(/^gridcell/);
      await sr.nextUntil('button, Palco Entresuelo, Fila 1, Asiento 11');
      // La fila 2 va detrás de la 1; el escenario, fuera de la cuadrícula
      await sr.nextUntil(/Fila 2, Asiento 8/);
      await sr.nextUntil(/Fila 2, Asiento 2,/);
      await sr.nextUntil('image, Ubicación del escenario');
    }),
});
export const Zona2Varias = meta.story({ name: 'Zone 2 · Various', args: { zone: '2', state: 'Various' } });
export const Zona2Agotada = meta.story({ name: 'Zone 2 · SoldOut', args: { zone: '2', state: 'SoldOut' } });

/** Zona 3, Entresuelo (en curva). */
export const Zona3 = meta.story({ name: 'Zone 3 · Default', args: { zone: '3', state: 'Default' } });
export const Zona3Varias = meta.story({ name: 'Zone 3 · Various', args: { zone: '3', state: 'Various' } });
export const Zona3Agotada = meta.story({ name: 'Zone 3 · SoldOut', args: { zone: '3', state: 'SoldOut' } });

/**
 * Teclado en Zone 3: el plano son 2 filas. La fila 1 es la curva (C baja visibilidad, C, D y C) y la fila 2,
 * las 6 butacas C de arriba. Izquierda y derecha recorren la fila; arriba y abajo cambian de fila.
 */
export const Zona3Teclado = meta.story({
  name: 'Zone 3 · Teclado',
  args: { zone: '3', state: 'Default' },
  play: soloEnTests((ctx) =>
    withScreenReader(ctx, async (sr, { canvas, userEvent, step }) => {
      const seat = (name: RegExp) => canvas.getByRole('button', { name });
      await step?.('Tab: entra por la primera butaca de la fila 1', async () => {
        await userEvent.tab();
        await expect(seat(/Fila 1, Asiento 28, Tarifa C, Baja visibilidad/)).toHaveFocus();
        await sr.expectSpoken('Fila 1, Asiento 28, Tarifa C, Baja visibilidad');
      });
      await step?.('→: recorre la curva', async () => {
        await userEvent.keyboard('{ArrowRight}{ArrowRight}');
        await expect(seat(/Fila 1, Asiento 24, Tarifa C, 26/)).toHaveFocus();
        await userEvent.keyboard('{ArrowRight}{ArrowRight}{ArrowRight}{ArrowRight}');
        await expect(seat(/Fila 1, Asiento 16, Tarifa D/)).toHaveFocus();
        await sr.expectSpoken('Fila 1, Asiento 16, Tarifa D');
      });
      await step?.('↑: sube a la butaca más cercana de la fila 2', async () => {
        await userEvent.keyboard('{ArrowUp}');
        await expect(seat(/Fila 2, Asiento 12, Tarifa C/)).toHaveFocus();
        await sr.expectSpoken('Fila 2, Asiento 12, Tarifa C');
      });
      await step?.('↓: vuelve a la fila 1', async () => {
        await userEvent.keyboard('{ArrowRight}{ArrowDown}');
        await expect(seat(/Fila 1, Asiento 12, Tarifa D/)).toHaveFocus();
        await sr.expectSpoken('Fila 1, Asiento 12, Tarifa D');
      });
      await step?.('↓ en la última fila: no se mueve', async () => {
        await userEvent.keyboard('{End}{ArrowDown}');
        await expect(seat(/Fila 1, Asiento 21, Tarifa C/)).toHaveFocus();
      });
    })),
});

/**
 * Teclado: una sola parada de Tab, flechas para moverse y Espacio para seleccionar; se anuncia el total.
 * En la zona 2 las filas son verticales: → pasa de la fila 2 a la fila 1 y ↓ recorre la fila.
 */
export const Teclado = meta.story({
  args: { zone: '2', state: 'Default' },
  render: (args) => (
    <div className="map-seats-stories__flow">
      <Button variant="Secondary" size="M">Antes</Button>
      <MapSeats {...args} />
      <Button variant="Secondary" size="M">Después</Button>
    </div>
  ),
  play: soloEnTests((ctx) =>
    withScreenReader(ctx, async (sr, { canvas, userEvent, args, step }) => {
      const first = canvas.getByRole('button', { name: 'Palco Entresuelo, Fila 2, Asiento 12, Tarifa A, 15 euros' });
      const second = canvas.getByRole('button', { name: 'Palco Entresuelo, Fila 1, Asiento 11, Tarifa C, 26 euros' });
      await step?.('Tab: entra en la primera butaca del plano', async () => {
        await userEvent.tab();
        await userEvent.tab();
        await expect(first).toHaveFocus();
        await sr.expectSpoken('button, Palco Entresuelo, Fila 2, Asiento 12, Tarifa A, 15 euros, not pressed');
      });
      await step?.('Tab: sale del plano', async () => {
        await userEvent.tab();
        await expect(canvas.getByRole('button', { name: 'Después' })).toHaveFocus();
        await sr.expectSpoken('button, Después');
      });
      await step?.('Mayús + Tab: vuelve a la misma butaca', async () => {
        await userEvent.tab({ shift: true });
        await expect(first).toHaveFocus();
        await sr.expectSpoken('Fila 2, Asiento 12');
      });
      await step?.('→: butaca de la derecha', async () => {
        await userEvent.keyboard('{ArrowRight}');
        await expect(second).toHaveFocus();
        await sr.expectSpoken('button, Palco Entresuelo, Fila 1, Asiento 11, Tarifa C, 26 euros, not pressed');
      });
      await step?.('←: butaca de la izquierda, y en el extremo se queda', async () => {
        await userEvent.keyboard('{ArrowLeft}{ArrowLeft}');
        await expect(first).toHaveFocus();
        await sr.expectSpoken('Fila 2, Asiento 12');
        await userEvent.keyboard('{ArrowRight}');
      });
      await step?.('Espacio: selecciona y anuncia el total', async () => {
        await userEvent.keyboard(' ');
        await expect(second).toHaveAttribute('aria-pressed', 'true');
        await expect(second).toHaveFocus();
        await sr.waitForSpoken('polite: Asiento 11, Fila 1 añadido. Total: 1 entrada');
        await expect(args.onSelectionChange).toHaveBeenCalledTimes(1);
      });
      await step?.('↓: butaca de abajo', async () => {
        await userEvent.keyboard('{ArrowDown}');
        await expect(canvas.getByRole('button', { name: /Fila 1, Asiento 9/ })).toHaveFocus();
        await sr.expectSpoken('Fila 1, Asiento 9');
      });
    })),
});

/** Inicio y Fin van a los extremos de la fila; con Control, a los del plano. Los atajos con Alt no se tocan. */
export const TecladoFila = meta.story({
  name: 'Teclado · fila y plano',
  args: { zone: '1', state: 'Default' },
  play: soloEnTests((ctx) =>
    withScreenReader(ctx, async (sr, { canvas, userEvent, step }) => {
      const seat = (row: number, number: number) =>
        canvas.getByRole('button', { name: new RegExp(`Fila ${row}, Asiento ${number},`) });
      await userEvent.tab();
      await expect(seat(14, 26)).toHaveFocus();
      await step?.('Fin: última butaca de la fila, al otro lado del pasillo', async () => {
        await userEvent.keyboard('{End}');
        await expect(seat(14, 25)).toHaveFocus();
        await sr.expectSpoken('Fila 14, Asiento 25');
      });
      await step?.('Inicio: primera butaca de la fila', async () => {
        await userEvent.keyboard('{Home}');
        await expect(seat(14, 26)).toHaveFocus();
        await sr.expectSpoken('Fila 14, Asiento 26');
      });
      await step?.('Ctrl + Fin: última butaca del plano', async () => {
        await userEvent.keyboard('{Control>}{End}{/Control}');
        await expect(seat(1, 21)).toHaveFocus();
        await sr.expectSpoken('Fila 1, Asiento 21');
      });
      await step?.('Ctrl + Inicio: primera butaca del plano', async () => {
        await userEvent.keyboard('{Control>}{Home}{/Control}');
        await expect(seat(14, 26)).toHaveFocus();
        await sr.expectSpoken('Fila 14, Asiento 26');
      });
      await step?.('Alt + → y Ctrl + →: no mueven el foco', async () => {
        await userEvent.keyboard('{Alt>}{ArrowRight}{/Alt}{Control>}{ArrowRight}{/Control}');
        await expect(seat(14, 26)).toHaveFocus();
      });
    })),
});

/** Una butaca no disponible recibe el foco y, al intentar elegirla, se avisa (también al repetir). */
export const TecladoNoDisponible = meta.story({
  name: 'Teclado · no disponible',
  args: { zone: '2', state: 'Various' },
  play: soloEnTests((ctx) =>
    withScreenReader(ctx, async (sr, { canvas, userEvent, args, step }) => {
      const seat = canvas.getByRole('button', { name: 'Palco Entresuelo, Fila 1, Asiento 11, No disponible' });
      await step?.('Se anuncia como no disponible, sin «pulsado»', async () => {
        await userEvent.tab();
        await userEvent.keyboard('{ArrowRight}');
        await expect(seat).toHaveFocus();
        await expect(seat).not.toHaveAttribute('aria-pressed');
        await sr.expectSpoken('button, Palco Entresuelo, Fila 1, Asiento 11, No disponible, disabled');
      });
      await step?.('Enter: avisa de que no está disponible', async () => {
        await userEvent.keyboard('{Enter}');
        await sr.waitForSpoken('polite: Asiento 11, Fila 1 no disponible.');
      });
      await step?.('Enter otra vez: lo vuelve a avisar', async () => {
        await userEvent.keyboard('{Enter}');
        await sr.waitForSpoken('polite: Asiento 11, Fila 1 no disponible.');
        await expect(args.onSelectionChange).not.toHaveBeenCalled();
      });
    })),
});

/** Escape cierra el tooltip sin mover el foco. */
export const TecladoTooltip = meta.story({
  name: 'Teclado · tooltip',
  args: { zone: '2', state: 'Default' },
  play: soloEnTests((ctx) =>
    withScreenReader(ctx, async (sr, { canvas, canvasElement, userEvent, step }) => {
      const seat = canvas.getByRole('button', { name: /Fila 2, Asiento 12,/ });
      await userEvent.tab();
      await expect(canvasElement.querySelector('.tooltip')).toBeVisible();
      await sr.expectSpoken('Fila 2, Asiento 12');
      await step?.('Esc: cierra el tooltip', async () => {
        await userEvent.keyboard('{Escape}');
        await waitFor(() => expect(canvasElement.querySelector('.tooltip')).toBeNull());
        await expect(seat).toHaveFocus();
      });
    })),
});

/** En un espacio estrecho el plano no encoge: cada butaca mide 24px y el plano se desplaza hasta el foco. */
export const PantallaEstrecha = meta.story({
  name: 'Pantalla estrecha',
  args: { zone: '1', state: 'Default' },
  parameters: { layout: 'padded' },
  render: (args) => (
    <div className="map-seats-stories__narrow">
      <MapSeats {...args} />
    </div>
  ),
  play: soloEnTests(async ({ canvas, canvasElement, userEvent }) => {
    const scroller = canvasElement.querySelector('.map-seats__scroll')!;
    const first = canvas.getByRole('button', { name: /Fila 14, Asiento 26,/ });
    await expect(first.getBoundingClientRect().width).toBeGreaterThanOrEqual(24);
    await expect(scroller.scrollWidth).toBeGreaterThan(scroller.clientWidth);
    await userEvent.tab();
    await userEvent.keyboard('{End}');
    const last = canvas.getByRole('button', { name: /Fila 14, Asiento 25,/ });
    await expect(last).toHaveFocus();
    await waitFor(() =>
      expect(last.getBoundingClientRect().right).toBeLessThanOrEqual(scroller.getBoundingClientRect().right + 1),
    );
  }),
});

/** Butaca no disponible: recibe el foco, se anuncia «no disponible» y no se puede seleccionar. */
export const NoDisponible = meta.story({
  name: 'Butaca no disponible',
  args: { zone: '2', state: 'Various' },
  play: async ({ canvas, userEvent, args }) => {
    const seat = canvas.getByRole('button', { name: 'Palco Entresuelo, Fila 1, Asiento 11, No disponible' });
    await expect(seat).toHaveAttribute('aria-disabled', 'true');
    await userEvent.click(seat);
    await expect(seat).not.toHaveAttribute('aria-pressed');
    await expect(args.onSelectionChange).not.toHaveBeenCalled();
  },
});

/**
 * Flujo de Figma «Composición y grupos de zonas»: MapZones → MapSeats en la misma URL.
 * Al entrar en una zona, el foco va a «Volver a zonas» (después, Tab entra en el plano) y la vista
 * lleva un título <h2>. Al volver, el foco regresa a la zona elegida.
 */
function ZoneFlow({ soldOut = [] as ZoneId[] }) {
  const [zone, setZone] = useState<ZoneId | null>(null);
  const lastZone = useRef<ZoneId | null>(null);
  const back = useRef<HTMLButtonElement>(null);
  const zonesRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (zone) back.current?.focus();
    else if (lastZone.current) {
      zonesRef.current?.querySelector<SVGGElement>(`[aria-label="${ZONES[lastZone.current].name}"]`)?.focus();
    }
  }, [zone]);

  if (!zone) {
    return (
      <div ref={zonesRef} className="map-seats-stories__flow">
        <h2 className="map-seats-stories__title">Selecciona una zona</h2>
        <MapZones soldOut={soldOut} onSelect={(z) => { lastZone.current = z; setZone(z); }} />
      </div>
    );
  }
  return (
    <div className="map-seats-stories__flow">
      <Button ref={back} variant="Secondary" size="M" type="Icon + text" icon="Back" onClick={() => setZone(null)}>
        Volver a zonas
      </Button>
      <h2 className="map-seats-stories__title">{ZONES[zone].name}</h2>
      <MapSeats zone={zone} />
    </div>
  );
}

export const FlujoConZonas = meta.story({
  name: 'Flujo con MapZones',
  parameters: { layout: 'padded' },
  render: () => <ZoneFlow soldOut={['2']} />,
  play: soloEnTests(async ({ canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole('button', { name: 'Patio de butacas' }));
    await expect(canvas.getByRole('heading', { name: 'Patio de butacas' })).toBeVisible();
    await expect(canvas.getByRole('button', { name: 'Volver a zonas' })).toHaveFocus();
    await userEvent.tab();
    await expect(canvas.getByRole('button', { name: /^Patio de butacas, Fila 14, Asiento 26,/ })).toHaveFocus();
    await userEvent.click(canvas.getByRole('button', { name: 'Volver a zonas' }));
    await expect(canvas.getByRole('button', { name: 'Patio de butacas' })).toHaveFocus();
  }),
});

/** Acceso directo a una zona agotada: Notification informativa encima del plano y «Volver a zonas». */
export const ZonaAgotadaConAviso = meta.story({
  name: 'Zona agotada con aviso',
  parameters: { layout: 'padded' },
  render: () => (
    <div className="map-seats-stories__flow">
      <Button variant="Secondary" size="M" type="Icon + text" icon="Back">Volver a zonas</Button>
      <h2 className="map-seats-stories__title">Patio de butacas</h2>
      <Notification type="Info">No hay butacas disponibles en la zona “Patio de butacas”</Notification>
      <MapSeats zone="1" state="SoldOut" />
    </div>
  ),
});
