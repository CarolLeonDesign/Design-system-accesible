import { useMemo, useRef, useState, type KeyboardEvent } from 'react';
import { Icon } from '../Icon/Icon';
import { Tooltip } from '../Tooltip/Tooltip';
import { SeatFocusRing, SeatShape, seatClassName } from './SeatShape';
import { PRICES, ZONES, getSeats, type MapState, type MapZone, type Seat } from './seatData';
import './MapSeats.css';

export interface MapSeatsProps {
  /** Propiedad `Zone` de Figma: 1 Patio de butacas, 2 Palco Entresuelo, 3 Entresuelo. */
  zone?: MapZone;
  /** Propiedad `State` de Figma: ocupación del plano (Default, SoldOut o Various). */
  state?: MapState;
  /** Se llama con las butacas seleccionadas cada vez que cambia la selección. */
  onSelectionChange?: (selected: Seat[]) => void;
  className?: string;
}

const price = (rate: Seat['rate']) => `${PRICES[rate]},00`;

/** Nombre accesible completo de una butaca: zona, fila, asiento, tarifa, características y precio o estado. */
function seatLabel(zoneName: string, seat: Seat, status: Seat['status']) {
  const where = `${zoneName}, Fila ${seat.row}, Asiento ${seat.number}`;
  if (status === 'unavailable') return `${where}, No disponible`;
  return [
    where,
    `Tarifa ${seat.rate}`,
    seat.lowVision && 'Baja visibilidad',
    seat.pmr && 'Plaza de movilidad reducida',
    `${price(seat.rate)} euros`,
  ]
    .filter(Boolean)
    .join(', ');
}

/** Fila visual para las flechas: en la zona 3 la da `navRow`; en las demás, la coordenada y. */
const visualKey = (zone: MapZone, s: Seat) => (zone === '3' ? `r${s.navRow}` : `y${s.y}`);

/* Geometría del plano en coordenadas de Figma: caja de la butaca y caja de anclaje del tooltip */
const SEAT = 24;
const TIP_WIDTH = 300;
const TIP_HEIGHT = 160;
const TIP_INSET = 12;
const TIP_GAP = 4;

const entries = (n: number) => `${n} ${n === 1 ? 'entrada' : 'entradas'}`;

/**
 * Plano de butacas de una zona: muestra la disponibilidad y la tarifa de cada localidad y permite
 * seleccionarlas. Patrón APG: Grid (ver MapSeats.a11y.ts). Una sola parada de Tab (roving tabindex);
 * ←/→ mueven el foco por la fila, ↑/↓ cambian de fila, Espacio o Enter alterna la selección y
 * Esc cierra el tooltip, que aparece al pasar el ratón o con el foco.
 */
export function MapSeats({ zone = '1', state = 'Default', ...rest }: MapSeatsProps) {
  // Al cambiar de zona o de ocupación el plano empieza de cero (selección, foco y tooltip)
  return <MapSeatsPlane key={`${zone}-${state}`} zone={zone} state={state} {...rest} />;
}

function MapSeatsPlane({ zone = '1', state = 'Default', onSelectionChange, className }: MapSeatsProps) {
  const layout = ZONES[zone];
  const seats = useMemo(() => getSeats(zone, state), [zone, state]);

  // Filas visuales ordenadas de arriba abajo y butacas de izquierda a derecha
  const rows = useMemo(() => {
    const map = new Map<string, Seat[]>();
    seats.forEach((s) => map.set(visualKey(zone, s), [...(map.get(visualKey(zone, s)) ?? []), s]));
    const mean = (r: Seat[]) => r.reduce((a, s) => a + s.y, 0) / r.length;
    return [...map.values()].map((r) => r.sort((a, b) => a.x - b.x)).sort((a, b) => mean(a) - mean(b));
  }, [seats, zone]);

  const initialSelected = useMemo(() => seats.filter((s) => s.status === 'selected').map((s) => s.id), [seats]);
  const [selected, setSelected] = useState<string[]>(initialSelected);
  const [focusId, setFocusId] = useState(rows[0][0].id);
  const [tip, setTip] = useState<{ id: string; by: 'focus' | 'hover' } | null>(null);
  const [announcement, setAnnouncement] = useState('');
  const buttons = useRef(new Map<string, HTMLButtonElement>());
  const leaveTimer = useRef<ReturnType<typeof setTimeout>>(undefined);

  const statusOf = (s: Seat): Seat['status'] =>
    s.status === 'unavailable' ? 'unavailable' : selected.includes(s.id) ? 'selected' : 'available';

  const moveTo = (seat: Seat) => {
    setFocusId(seat.id);
    const el = buttons.current.get(seat.id);
    el?.focus();
    const reduce = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    el?.scrollIntoView?.({ block: 'nearest', inline: 'nearest', behavior: reduce ? 'auto' : 'smooth' });
  };

  const toggle = (seat: Seat) => {
    if (statusOf(seat) === 'unavailable') return;
    const next = selected.includes(seat.id) ? selected.filter((id) => id !== seat.id) : [...selected, seat.id];
    const added = next.length > selected.length;
    setSelected(next);
    setAnnouncement(`Asiento ${seat.number}, Fila ${seat.row} ${added ? 'añadido' : 'eliminado'}. Total: ${entries(next.length)}`);
    onSelectionChange?.(seats.filter((s) => next.includes(s.id)));
  };

  const onKeyDown = (e: KeyboardEvent, seat: Seat) => {
    const r = rows.findIndex((row) => row.includes(seat));
    const c = rows[r].indexOf(seat);
    const nearest = (row: Seat[]) => row.reduce((best, s) => (Math.abs(s.x - seat.x) < Math.abs(best.x - seat.x) ? s : best), row[0]);
    let target: Seat | undefined;
    switch (e.key) {
      case 'ArrowRight': target = rows[r][Math.min(c + 1, rows[r].length - 1)]; break;
      case 'ArrowLeft': target = rows[r][Math.max(c - 1, 0)]; break;
      case 'ArrowDown': target = rows[r + 1] && nearest(rows[r + 1]); break;
      case 'ArrowUp': target = rows[r - 1] && nearest(rows[r - 1]); break;
      case 'Home': target = e.ctrlKey ? rows[0][0] : rows[r][0]; break;
      case 'End': target = e.ctrlKey ? rows[rows.length - 1].at(-1) : rows[r].at(-1); break;
      case 'Escape':
        setTip(null);
        return;
      default:
        return;
    }
    e.preventDefault();
    if (target && target !== seat) moveTo(target);
  };

  const hoverIn = (id: string) => {
    clearTimeout(leaveTimer.current);
    setTip({ id, by: 'hover' });
  };
  // Un pequeño margen permite mover el puntero encima del tooltip sin que desaparezca (WCAG 1.4.13)
  const hoverOut = () => {
    leaveTimer.current = setTimeout(() => setTip((t) => (t?.by === 'hover' ? null : t)), 150);
  };

  const tipSeat = tip && seats.find((s) => s.id === tip.id);
  const tipStatus = tipSeat && statusOf(tipSeat);

  return (
    <div className={['map-seats', className].filter(Boolean).join(' ')}>
      <svg
        className="map-seats__plane"
        viewBox={`0 0 ${layout.width} ${layout.height}`}
        width={layout.width}
        height={layout.height}
        focusable="false"
      >
        <g role="img" aria-label="Ubicación del escenario" transform={`translate(${layout.stage.x} ${layout.stage.y})`}>
          <rect className="map-seats__stage-box" width={layout.stage.width} height={layout.stage.height} />
          <text className="map-seats__stage-text" x={layout.stage.width / 2} y={layout.stage.height / 2} aria-hidden="true">
            Escenario
          </text>
        </g>
        {layout.arrow && (
          <g className="map-seats__arrow" transform={`translate(${layout.arrow.x} ${layout.arrow.y})`} aria-hidden="true">
            <Icon name="GoDown" size="40px" />
          </g>
        )}

        <g role="grid" aria-label={`Plano de butacas: ${layout.name}`}>
          {rows.map((row, i) => (
            <g role="row" key={i}>
              {row.map((seat) => {
                const status = statusOf(seat);
                const unavailable = status === 'unavailable';
                return (
                  <g role="gridcell" key={seat.id}>
                    <foreignObject className="map-seats__cell" x={seat.x} y={seat.y} width={SEAT} height={SEAT}>
                      <button
                        type="button"
                        ref={(el) => {
                          if (el) buttons.current.set(seat.id, el);
                          else buttons.current.delete(seat.id);
                        }}
                        className="map-seats__button"
                        tabIndex={seat.id === focusId ? 0 : -1}
                        aria-label={seatLabel(layout.name, seat, status)}
                        aria-pressed={unavailable ? undefined : status === 'selected'}
                        aria-disabled={unavailable || undefined}
                        onClick={() => toggle(seat)}
                        onKeyDown={(e) => onKeyDown(e, seat)}
                        onFocus={() => {
                          setFocusId(seat.id);
                          setTip({ id: seat.id, by: 'focus' });
                        }}
                        onBlur={() => setTip((t) => (t?.by === 'focus' ? null : t))}
                        onMouseEnter={() => hoverIn(seat.id)}
                        onMouseLeave={hoverOut}
                      >
                        <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false" className="map-seats__svg">
                          <g className={seatClassName({ status, rate: seat.rate })}>
                            <SeatShape seat={{ ...seat, status }} />
                            <SeatFocusRing />
                          </g>
                        </svg>
                      </button>
                    </foreignObject>
                  </g>
                );
              })}
            </g>
          ))}
        </g>

        {tipSeat && tipStatus && (
          <foreignObject
            x={tipSeat.x - TIP_INSET}
            y={tipSeat.y - TIP_HEIGHT - TIP_GAP}
            width={TIP_WIDTH}
            height={TIP_HEIGHT}
            overflow="visible"
          >
            <div className="map-seats__tooltip-box">
              <div onMouseEnter={() => hoverIn(tipSeat.id)} onMouseLeave={hoverOut}>
                <Tooltip
                  text={layout.name}
                  rowNumber={tipSeat.row}
                  seatNumber={tipSeat.number}
                  price={price(tipSeat.rate)}
                  rate={tipSeat.rate}
                  type={tipSeat.pmr ? 'PMR' : tipSeat.lowVision ? 'Low Vision' : 'Normal'}
                  available={tipStatus === 'unavailable' ? 'No' : 'Yes'}
                />
              </div>
            </div>
          </foreignObject>
        )}
      </svg>
      <p role="status" className="map-seats__live">{announcement}</p>
    </div>
  );
}
