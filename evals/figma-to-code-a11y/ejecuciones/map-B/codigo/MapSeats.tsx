import { useMemo, useRef, useState, type CSSProperties, type KeyboardEvent } from 'react';
import { Icon } from '../Icon/Icon';
import { Tooltip } from '../Tooltip/Tooltip';
import { seatLabel } from './seatLabel';
import { PRICES, ZONES, getSeats, type MapState, type MapZone, type Seat } from './seatData';
import { SeatFocusRing, SeatShape, seatClassName } from './SeatShape';
import './MapSeats.css';

export interface MapSeatsProps {
  /** Propiedad `Zone` de Figma: 1 Patio de butacas · 2 Palco Entresuelo · 3 Entresuelo. */
  zone?: MapZone;
  /** Propiedad `State` de Figma: `Default` (todo disponible), `SoldOut` (todo no disponible) o `Various` (mezcla real). */
  state?: MapState;
  /** Se llama con las butacas seleccionadas cada vez que cambia la selección. */
  onSelectionChange?: (selected: Seat[]) => void;
  className?: string;
}

const formatPrice = (rate: Seat['rate']) => PRICES[rate].toFixed(2).replace('.', ',');

/** Filas visuales para las flechas: zona 3 usa `navRow` (curva y butacas de arriba); las demás, la coordenada y. */
function buildRows(zone: MapZone, seats: Seat[]): Seat[][] {
  const lines = new Map<number, Seat[]>();
  seats.forEach((s) => {
    const key = zone === '3' ? (s.navRow ?? s.row) : s.y;
    lines.set(key, [...(lines.get(key) ?? []), s]);
  });
  const mean = (row: Seat[]) => row.reduce((sum, s) => sum + s.y, 0) / row.length;
  return [...lines.values()]
    .map((row) => row.sort((a, b) => a.x - b.x || a.y - b.y))
    .sort((a, b) => mean(a) - mean(b));
}

/**
 * Plano de una zona del teatro con sus butacas: muestra disponibilidad y tarifa de cada una y permite
 * seleccionarlas. Patrón Grid de la APG (ver MapSeats.a11y.ts): el plano es una sola parada de Tab, las flechas
 * mueven el foco butaca a butaca (saltando pasillos), Espacio o Enter alternan la selección y Esc cierra el tooltip.
 * Cada butaca es un botón conmutable con su nombre completo; las no disponibles son enfocables con `aria-disabled`.
 */
export function MapSeats({ zone = '1', state = 'Default', onSelectionChange, className }: MapSeatsProps) {
  const layout = ZONES[zone];
  const base = useMemo(() => getSeats(zone, state), [zone, state]);
  const rows = useMemo(() => buildRows(zone, base), [zone, base]);
  const first = rows[0][0];

  const initial = () => new Set(base.filter((s) => s.status === 'selected').map((s) => s.id));
  const [selection, setSelection] = useState({ key: `${zone}-${state}`, ids: initial() });
  const key = `${zone}-${state}`;
  // Al cambiar de zona o de estado, la selección vuelve a la de Figma
  let ids = selection.ids;
  if (selection.key !== key) {
    ids = initial();
    setSelection({ key, ids });
  }

  const seats = base.map((s) => (s.status === 'unavailable' ? s : { ...s, status: ids.has(s.id) ? ('selected' as const) : ('available' as const) }));
  const byId = new Map(seats.map((s) => [s.id, s]));

  // Tabindex móvil: una sola butaca en el orden de tabulación; empieza en la primera (esquina superior izquierda)
  const [activeState, setActive] = useState(first.id);
  const active = byId.has(activeState) ? activeState : first.id;
  const [focused, setFocused] = useState<string | null>(null);
  const [hovered, setHovered] = useState<string | null>(null);
  const [dismissed, setDismissed] = useState<string | null>(null);
  const [message, setMessage] = useState('');
  const buttons = useRef(new Map<string, HTMLButtonElement>());

  const toggle = (seat: Seat) => {
    if (seat.status === 'unavailable') return;
    const next = new Set(ids);
    const added = !next.has(seat.id);
    if (added) next.add(seat.id);
    else next.delete(seat.id);
    setSelection({ key, ids: next });
    setMessage(`Asiento ${seat.number}, Fila ${seat.row} ${added ? 'añadido' : 'quitado'}. Total: ${next.size} ${next.size === 1 ? 'entrada' : 'entradas'}`);
    onSelectionChange?.(base.filter((s) => next.has(s.id)));
  };

  const move = (target: Seat | undefined) => {
    if (target) buttons.current.get(target.id)?.focus();
  };

  const onKeyDown = (e: KeyboardEvent, seat: Seat) => {
    const r = rows.findIndex((row) => row.includes(seat));
    const row = rows[r];
    const c = row.indexOf(seat);
    // En vertical se va a la butaca de la fila contigua con la columna más cercana
    const vertical = (to: number) => {
      const target = rows[to];
      return target?.reduce((best, s) => (Math.abs(s.x - seat.x) < Math.abs(best.x - seat.x) ? s : best));
    };
    const targets: Record<string, Seat | undefined> = {
      ArrowRight: row[c + 1],
      ArrowLeft: row[c - 1],
      ArrowDown: vertical(r + 1),
      ArrowUp: vertical(r - 1),
      Home: e.ctrlKey ? rows[0][0] : row[0],
      End: e.ctrlKey ? rows[rows.length - 1].at(-1) : row.at(-1),
    };
    if (e.key === 'Escape') {
      setDismissed(seat.id);
    } else if (e.key in targets) {
      e.preventDefault();
      move(targets[e.key]);
    }
  };

  const tooltipId = hovered ?? focused;
  const tooltipSeat = tooltipId && tooltipId !== dismissed ? byId.get(tooltipId) : undefined;

  return (
    <div className={['map-seats', className].filter(Boolean).join(' ')}>
      <div className="map-seats__plane" style={{ '--map-seats-width': layout.width, '--map-seats-height': layout.height } as CSSProperties}>
        <div
          role="img"
          aria-label="Ubicación del escenario"
          className="map-seats__stage"
          style={{ '--map-seats-x': layout.stage.x, '--map-seats-y': layout.stage.y, '--map-seats-width': layout.stage.width, '--map-seats-height': layout.stage.height } as CSSProperties}
        >
          <span aria-hidden="true">Escenario</span>
        </div>
        {layout.arrow && (
          <span
            aria-hidden="true"
            className="map-seats__arrow"
            style={{ '--map-seats-x': layout.arrow.x, '--map-seats-y': layout.arrow.y } as CSSProperties}
          >
            <Icon name="GoDown" size="40px" />
          </span>
        )}
        <div role="grid" aria-label={`Plano de ${layout.name}`} className="map-seats__grid">
          {rows.map((row) => (
            <div role="row" key={row[0].id} className="map-seats__row">
              {row.map((seat) => {
                const current = byId.get(seat.id)!;
                const unavailable = current.status === 'unavailable';
                const showTooltip = tooltipSeat?.id === seat.id;
                // El tooltip se abre hacia el centro del plano para no quedar recortado
                const placement = [seat.y > layout.height / 2 ? 'top' : 'bottom', seat.x < layout.width / 2 ? 'start' : 'end'];
                return (
                  <div
                    role="gridcell"
                    key={seat.id}
                    className="map-seats__cell"
                    style={{ '--map-seats-x': seat.x, '--map-seats-y': seat.y } as CSSProperties}
                    onMouseEnter={() => setHovered(seat.id)}
                    onMouseLeave={() => {
                      setHovered(null);
                      setDismissed(null);
                    }}
                  >
                    <button
                      type="button"
                      ref={(el) => {
                        if (el) buttons.current.set(seat.id, el);
                        else buttons.current.delete(seat.id);
                      }}
                      className="map-seats__button"
                      tabIndex={seat.id === active ? 0 : -1}
                      aria-label={seatLabel(zone, current)}
                      aria-pressed={unavailable ? undefined : current.status === 'selected'}
                      aria-disabled={unavailable ? true : undefined}
                      onClick={() => toggle(current)}
                      onKeyDown={(e) => onKeyDown(e, seat)}
                      onFocus={(e) => {
                        setActive(seat.id);
                        setFocused(seat.id);
                        setDismissed(null);
                        // 2.4.11: el plano se desplaza para que la butaca enfocada siga visible
                        const reduce = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
                        e.currentTarget.scrollIntoView?.({ block: 'nearest', inline: 'nearest', behavior: reduce ? 'auto' : 'smooth' });
                      }}
                      onBlur={() => setFocused(null)}
                    >
                      <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false" className="map-seats__svg">
                        <g className={seatClassName(current)}>
                          <SeatShape seat={current} />
                        </g>
                        <SeatFocusRing />
                      </svg>
                    </button>
                    {showTooltip && (
                      <Tooltip
                        className={`map-seats__tooltip map-seats__tooltip--${placement.join('-')}`}
                        text={layout.name}
                        rowNumber={seat.row}
                        seatNumber={seat.number}
                        price={formatPrice(seat.rate)}
                        rate={seat.rate}
                        type={seat.pmr ? 'PMR' : seat.lowVision ? 'Low Vision' : 'Normal'}
                        available={unavailable ? 'No' : 'Yes'}
                      />
                    )}
                  </div>
                );
              })}
            </div>
          ))}
        </div>
      </div>
      <div role="status" className="sr-only">{message}</div>
    </div>
  );
}
