import preview from '../../../.storybook/preview';
import { figmaDesign } from '../../../.storybook/figma';
import { soloEnTests } from '../../../.storybook/play';
import { expect, fn } from 'storybook/test';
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
    await expect(canvas.getByRole('group', { name: 'Plano de butacas: Patio de butacas' })).toBeVisible();
    await expect(canvas.getByRole('img', { name: 'Ubicación del escenario' })).toBeVisible();
  },
});

/** Zona 1 con butacas ocupadas y seleccionadas. */
export const Zona1Varias = meta.story({ name: 'Zone 1 · Various', args: { zone: '1', state: 'Various' } });

/** Zona 1 agotada: todas no disponibles, pero se pueden recorrer para saber por qué. */
export const Zona1Agotada = meta.story({ name: 'Zone 1 · SoldOut', args: { zone: '1', state: 'SoldOut' } });

/** Zona 2, Palco Entresuelo. */
export const Zona2 = meta.story({ name: 'Zone 2 · Default', args: { zone: '2', state: 'Default' } });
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
  play: soloEnTests(async ({ canvas, userEvent }) => {
    const seat = (name: RegExp) => canvas.getByRole('button', { name });
    await userEvent.tab();
    // Entra por la primera butaca de la fila 1: C de baja visibilidad
    await expect(seat(/Fila 1, Asiento 28, Tarifa C, Baja visibilidad/)).toHaveFocus();
    await userEvent.keyboard('{ArrowRight}{ArrowRight}');
    await expect(seat(/Fila 1, Asiento 24, Tarifa C, 26/)).toHaveFocus();
    await userEvent.keyboard('{ArrowRight}{ArrowRight}{ArrowRight}{ArrowRight}');
    // Tras las C de la izquierda siguen las D
    await expect(seat(/Fila 1, Asiento 16, Tarifa D/)).toHaveFocus();
    await userEvent.keyboard('{ArrowUp}');
    await expect(seat(/Fila 2, Asiento 12, Tarifa C/)).toHaveFocus();
    await userEvent.keyboard('{ArrowRight}');
    await expect(seat(/Fila 2, Asiento 10, Tarifa C/)).toHaveFocus();
    await userEvent.keyboard('{ArrowDown}');
    await expect(seat(/Fila 1, Asiento 12, Tarifa D/)).toHaveFocus();
    await userEvent.keyboard('{End}');
    await expect(seat(/Fila 1, Asiento 21, Tarifa C/)).toHaveFocus();
    await userEvent.keyboard('{ArrowDown}');
    await expect(seat(/Fila 1, Asiento 21, Tarifa C/)).toHaveFocus();
  }),
});

/** Teclado: una sola parada de Tab, flechas para moverse y Espacio para seleccionar; se anuncia el total. */
export const Teclado = meta.story({
  args: { zone: '2', state: 'Default' },
  play: soloEnTests((ctx) =>
    withScreenReader(ctx, async (sr, { canvas, userEvent, args }) => {
    await sr.expectSpoken('group, Plano de butacas: Palco Entresuelo, Usa las flechas para moverte por las butacas y Espacio o Enter para seleccionarlas.');
    await userEvent.tab();
    const first = canvas.getByRole('button', { name: 'Palco Entresuelo, Fila 2, Asiento 12, Tarifa A, 15 euros' });
    await expect(first).toHaveFocus();
    await sr.expectSpoken('button, Palco Entresuelo, Fila 2, Asiento 12, Tarifa A, 15 euros, not pressed');
    await userEvent.keyboard('{ArrowRight}');
    const second = canvas.getByRole('button', { name: 'Palco Entresuelo, Fila 1, Asiento 11, Tarifa C, 26 euros' });
    await expect(second).toHaveFocus();
    await sr.expectSpoken('button, Palco Entresuelo, Fila 1, Asiento 11, Tarifa C, 26 euros, not pressed');
    await userEvent.keyboard(' ');
    await expect(second).toHaveAttribute('aria-pressed', 'true');
    await expect(canvas.getByRole('status')).toHaveTextContent('Asiento 11, Fila 1 añadido. Total: 1 entrada');
    // Se anuncia el total (role="status") y la butaca pasa a «pressed»
    await sr.waitForSpoken('polite: Asiento 11, Fila 1 añadido. Total: 1 entrada');
    await expect(args.onSelectionChange).toHaveBeenCalledTimes(1);
    await userEvent.keyboard('{ArrowDown}');
    await expect(canvas.getByRole('button', { name: /Fila 1, Asiento 9/ })).toHaveFocus();
    await sr.expectSpoken('Fila 1, Asiento 9');
  })),
});

/** Butaca no disponible: recibe el foco, se anuncia «no disponible» y no se puede seleccionar. */
export const NoDisponible = meta.story({
  name: 'Butaca no disponible',
  args: { zone: '2', state: 'Various' },
  play: async ({ canvas, userEvent, args }) => {
    const seat = canvas.getByRole('button', { name: 'Palco Entresuelo, Fila 1, Asiento 11, No disponible' });
    await expect(seat).toHaveAttribute('aria-disabled', 'true');
    await userEvent.click(seat);
    await expect(seat).toHaveAttribute('aria-pressed', 'false');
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
