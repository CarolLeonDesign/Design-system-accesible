import { useMemo, useRef, useState, type CSSProperties, type FocusEvent, type KeyboardEvent } from 'react';
import { Icon } from '../Icon/Icon';
import { Tooltip } from '../Tooltip/Tooltip';
import { SeatFocusRing, SeatShape, seatClassName } from './SeatShape';
import { PRICES, ZONES, getSeats, type MapState, type MapZone, type Seat, type SeatStatus } from './seatData';
import './MapSeats.css';

export interface MapSeatsProps {
  /** Propiedad `Zone` de Figma: 1 = Patio de butacas, 2 = Palco Entresuelo, 3 = Entresuelo. */
  zone?: MapZone;
  /** Propiedad `State` de Figma: butacas libres, zona agotada o plano mixto (libres, seleccionadas y ocupadas). */
  state?: MapState;
  /** Se llama al seleccionar o deseleccionar una butaca, con todas las butacas seleccionadas. */
  onSelectionChange?: (selected: SelectedSeat[]) => void;
  className?: string;
}

/** Datos de una butaca seleccionada, para el resumen de compra. */
export interface SelectedSeat {
  id: string;
  zone: string;
  row: number;
  number: number;
  rate: Seat['rate'];
  price: number;
}

const formatPrice = (rate: Seat['rate']) => PRICES[rate].toFixed(2).replace('.', ',');
const entradas = (n: number) => `${n} ${n === 1 ? 'entrada' : 'entradas'}`;

/** Nombre accesible: zona, fila, asiento, tarifa, características y precio (o «No disponible»). */
function seatLabel(zoneName: string, seat: Seat, unavailable: boolean) {
  const place = `${zoneName}, Fila ${seat.row}, Asiento ${seat.number}`;
  if (unavailable) return `${place}, No disponible`;
  return [
    place,
    `Tarifa ${seat.rate}`,
    seat.lowVision && 'Baja visibilidad',
    seat.pmr && 'Plaza de movilidad reducida',
    `${formatPrice(seat.rate)} euros`,
  ]
    .filter(Boolean)
    .join(', ');
}

/** Agrupa las butacas en filas visuales (de arriba abajo y de izquierda a derecha) para recorrerlas con las flechas. */
function buildRows(seats: Seat[]): Seat[][] {
  const groups = new Map<number, Seat[]>();
  seats.forEach((s) => {
    const key = s.navRow ?? s.y;
    groups.set(key, [...(groups.get(key) ?? []), s]);
  });
  return [...groups.values()]
    .map((row) => row.sort((a, b) => a.x - b.x))
    .sort((a, b) => Math.min(...a.map((s) => s.y)) - Math.min(...b.map((s) => s.y)));
}

/**
 * Plano de una zona del teatro con sus butacas: permite ver la disponibilidad y la tarifa y seleccionar o deseleccionar localidades.
 * Patrón Grid de la ARIA APG (ver MapSeats.a11y.ts): una sola parada de Tab (la primera butaca), flechas, Inicio y Fin
 * para recorrer el plano, Espacio o Enter para alternar la butaca y Esc para cerrar el tooltip.
 */
export function MapSeats({ zone = '1', state = 'Default', ...rest }: MapSeatsProps) {
  // Al cambiar de zona o de estado se vuelve a empezar con la selección de esa variante de Figma
  return <MapSeatsPlan key={`${zone}-${state}`} zone={zone} state={state} {...rest} />;
}

function MapSeatsPlan({ zone = '1', state = 'Default', onSelectionChange, className }: MapSeatsProps) {
  const layout = ZONES[zone];
  const seats = useMemo(() => getSeats(zone, state), [zone, state]);
  const rows = useMemo(() => buildRows(seats), [seats]);
  const [selected, setSelected] = useState(() => new Set(seats.filter((s) => s.status === 'selected').map((s) => s.id)));
  const firstId = rows[0][0].id;
  const [tabbable, setTabbable] = useState(firstId);
  const [hovered, setHovered] = useState<string | null>(null);
  const [focused, setFocused] = useState<string | null>(null);
  const [dismissed, setDismissed] = useState<string | null>(null);
  const [message, setMessage] = useState('');
  const buttons = useRef(new Map<string, HTMLButtonElement>());

  const tipId = focused ?? hovered;
  const visibleTip = tipId && tipId !== dismissed ? seats.find((s) => s.id === tipId) : undefined;

  const isUnavailable = (s: Seat) => s.status === 'unavailable';

  const toggle = (seat: Seat) => {
    if (isUnavailable(seat)) return;
    const next = new Set(selected);
    const added = !next.has(seat.id);
    if (added) next.add(seat.id);
    else next.delete(seat.id);
    setSelected(next);
    setMessage(`Asiento ${seat.number}, Fila ${seat.row} ${added ? 'añadido' : 'quitado'}. Total: ${entradas(next.size)}`);
    onSelectionChange?.(
      seats
        .filter((s) => next.has(s.id))
        .map((s) => ({ id: s.id, zone: layout.name, row: s.row, number: s.number, rate: s.rate, price: PRICES[s.rate] })),
    );
  };

  const moveTo = (seat: Seat | undefined) => {
    if (!seat) return;
    setTabbable(seat.id);
    buttons.current.get(seat.id)?.focus();
  };

  const onKeyDown = (e: KeyboardEvent, seat: Seat, r: number, c: number) => {
    if (e.key === 'Escape') {
      if (visibleTip) {
        e.preventDefault();
        e.stopPropagation();
        setDismissed(visibleTip.id);
      }
      return;
    }
    const row = rows[r];
    const nearest = (target?: Seat[]) =>
      target?.reduce((best, s) => (Math.abs(s.x - seat.x) < Math.abs(best.x - seat.x) ? s : best), target[0]);
    const lastRow = rows[rows.length - 1];
    const target = e.ctrlKey
      ? { Home: rows[0][0], End: lastRow[lastRow.length - 1] }[e.key]
      : {
          ArrowRight: row[c + 1] ?? seat,
          ArrowLeft: row[c - 1] ?? seat,
          ArrowDown: nearest(rows[r + 1]) ?? seat,
          ArrowUp: nearest(rows[r - 1]) ?? seat,
          Home: row[0],
          End: row[row.length - 1],
        }[e.key];
    if (!target) return;
    e.preventDefault();
    moveTo(target);
  };

  const onFocus = (e: FocusEvent<HTMLButtonElement>, seat: Seat) => {
    setTabbable(seat.id);
    setDismissed(null);
    // El tooltip sale con el foco de teclado; un clic con el ratón ya lo enseña por :hover
    setFocused(e.currentTarget.matches(':focus-visible') ? seat.id : null);
  };

  // Al salir del plano, el siguiente Tab vuelve a entrar por la primera butaca (como en Figma)
  const onBlur = (e: FocusEvent) => {
    if (!e.currentTarget.contains(e.relatedTarget)) {
      setFocused(null);
      setTabbable(firstId);
    }
  };

  const mapStyle = { '--map-width': layout.width, '--map-height': layout.height } as CSSProperties;
  const place = (box: { x: number; y: number; width?: number; height?: number }) =>
    ({ '--x': box.x, '--y': box.y, '--w': box.width, '--h': box.height }) as CSSProperties;

  return (
    <div className={['map-seats', className].filter(Boolean).join(' ')} style={mapStyle}>
      <div role="grid" aria-label={`Plano de butacas: ${layout.name}`} className="map-seats__grid" onBlur={onBlur}>
        {rows.map((row, r) => (
          <div role="row" className="map-seats__row" key={row[0].id}>
            {row.map((base, c) => {
              const status: SeatStatus = base.status === 'unavailable' ? 'unavailable' : selected.has(base.id) ? 'selected' : 'available';
              const seat = { ...base, status };
              const unavailable = status === 'unavailable';
              const showTip = visibleTip?.id === seat.id;
              return (
                <div
                  role="gridcell"
                  key={seat.id}
                  className={['map-seats__cell', showTip && 'map-seats__cell--tip'].filter(Boolean).join(' ')}
                  style={place(seat)}
                  onMouseEnter={() => {
                    setHovered(seat.id);
                    setDismissed(null);
                  }}
                  onMouseLeave={() => setHovered(null)}
                >
                  <button
                    type="button"
                    className="map-seats__button"
                    ref={(el) => {
                      if (el) buttons.current.set(seat.id, el);
                      else buttons.current.delete(seat.id);
                    }}
                    tabIndex={tabbable === seat.id ? 0 : -1}
                    aria-label={seatLabel(layout.name, seat, unavailable)}
                    aria-pressed={unavailable ? undefined : status === 'selected'}
                    aria-disabled={unavailable || undefined}
                    onClick={() => toggle(seat)}
                    onKeyDown={(e) => onKeyDown(e, seat, r, c)}
                    onFocus={(e) => onFocus(e, seat)}
                  >
                    <svg viewBox="0 0 24 24" className="map-seats__svg" aria-hidden="true" focusable="false">
                      <g className={seatClassName(seat)}>
                        <SeatShape seat={seat} />
                        <SeatFocusRing />
                      </g>
                    </svg>
                  </button>
                  {showTip && (
                    <div
                      className={[
                        'map-seats__tip',
                        seat.y * 2 > layout.height && 'map-seats__tip--above',
                        seat.x * 4 < layout.width && 'map-seats__tip--start',
                        seat.x * 4 > layout.width * 3 && 'map-seats__tip--end',
                      ]
                        .filter(Boolean)
                        .join(' ')}
                    >
                      <Tooltip
                        text={layout.name}
                        rowNumber={seat.row}
                        seatNumber={seat.number}
                        price={formatPrice(seat.rate)}
                        rate={seat.rate}
                        type={seat.pmr ? 'PMR' : seat.lowVision ? 'Low Vision' : 'Normal'}
                        available={unavailable ? 'No' : 'Yes'}
                      />
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        ))}
      </div>

      <div role="img" aria-label="Ubicación del escenario" className="map-seats__stage" style={place(layout.stage)}>
        <span className="map-seats__stage-text" aria-hidden="true">Escenario</span>
      </div>
      {layout.arrow && <Icon name="GoDown" size="40px" className="map-seats__arrow" style={place({ ...layout.arrow })} />}

      <div role="status" className="sr-only">{message}</div>
    </div>
  );
}
