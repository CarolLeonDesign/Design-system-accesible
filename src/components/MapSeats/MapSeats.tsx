import { useEffect, useId, useMemo, useRef, useState, type KeyboardEvent } from 'react';
import { icons } from '../Icon/icons';
import { Tooltip } from '../Tooltip/Tooltip';
import { getSeats, PRICES, ZONES, type MapState, type MapZone, type Seat } from './seatData';
import { PMR_PATH } from './MapPMR';
import './MapSeats.css';

export type { Seat, MapZone, MapState } from './seatData';

export interface MapSeatsProps {
  /** Propiedad `Zone` de Figma: 1 Patio de butacas, 2 Palco Entresuelo, 3 Entresuelo. */
  zone?: MapZone;
  /**
   * Propiedad `State` de Figma: ocupación de la zona (todas libres, agotada o con butacas ocupadas y seleccionadas).
   * No es un estado de interacción: son los datos de partida del plano.
   */
  state?: MapState;
  /** Se llama cada vez que cambia la selección, con las butacas seleccionadas. */
  onSelectionChange?: (seats: Seat[]) => void;
  className?: string;
}

const priceText = (n: number) => n.toLocaleString('es-ES', { minimumFractionDigits: 2 });
const CHECK = icons.Check[0].d;

function seatLabel(zoneName: string, s: Seat) {
  const place = [zoneName, `Fila ${s.row}`, `Asiento ${s.number}`];
  // Como en Figma: una butaca no disponible solo dice dónde está y que no se puede elegir
  if (s.status === 'unavailable') return [...place, 'No disponible'].join(', ');
  return [
    ...place,
    `Tarifa ${s.rate}`,
    s.lowVision && 'Baja visibilidad',
    s.pmr && 'Plaza de movilidad reducida',
    `${PRICES[s.rate]} euros`,
  ]
    .filter(Boolean)
    .join(', ');
}

/** El tooltip va debajo en las filas de arriba y se alinea al borde en los laterales, para no salirse del plano. */
function tooltipClass(seat: Seat, width: number, height: number) {
  const centre = seat.x + 12;
  return [
    'map-seats__tooltip',
    seat.y < height / 3 && 'map-seats__tooltip--below',
    centre < width / 4 && 'map-seats__tooltip--start',
    centre > (width * 3) / 4 && 'map-seats__tooltip--end',
  ]
    .filter(Boolean)
    .join(' ');
}

/** Butaca más cercana en la dirección de la flecha. */
function neighbour(seats: Seat[], from: Seat, key: string): Seat | undefined {
  // Con `navRow` (zona 3) el plano son filas visuales: arriba/abajo cambian de fila y buscan la butaca de x más cercana
  const rowOf = (s: Seat) => s.navRow ?? s.row;
  const row = seats.filter((s) => rowOf(s) === rowOf(from)).sort((a, b) => a.x - b.x);
  const i = row.indexOf(from);
  if (key === 'ArrowLeft') return row[i - 1];
  if (key === 'ArrowRight') return row[i + 1];
  if (key === 'Home') return row[0];
  if (key === 'End') return row[row.length - 1];
  const up = key === 'ArrowUp';
  if (from.navRow !== undefined) {
    const target = seats.filter((s) => s.navRow === from.navRow! + (up ? 1 : -1));
    return target.sort((a, b) => Math.abs(a.x - from.x) - Math.abs(b.x - from.x))[0];
  }
  const candidates = seats.filter((s) => (up ? s.y < from.y - 4 : s.y > from.y + 4));
  if (!candidates.length) return undefined;
  const dy = (s: Seat) => Math.abs(s.y - from.y);
  const nearest = Math.min(...candidates.map(dy));
  return candidates
    .filter((s) => dy(s) <= nearest + 12)
    .sort((a, b) => Math.abs(a.x - from.x) - Math.abs(b.x - from.x))[0];
}

/**
 * Plano de butacas de una zona. Cada butaca es un botón con `aria-pressed` y un nombre completo
 * (zona, fila, asiento, tarifa y precio). El plano es una sola parada de tabulación: las flechas
 * recorren las butacas y Espacio o Enter seleccionan. Los cambios se anuncian en `role="status"`.
 */
export function MapSeats({ zone = '1', state = 'Default', ...rest }: MapSeatsProps) {
  // Cambiar de zona o de ocupación reinicia el plano
  return <MapSeatsInner key={`${zone}-${state}`} zone={zone} state={state} {...rest} />;
}

function MapSeatsInner({ zone = '1', state = 'Default', onSelectionChange, className }: MapSeatsProps) {
  const layout = ZONES[zone];
  const baseId = useId();
  const [seats, setSeats] = useState(() => getSeats(zone, state));
  // Tab entra por la primera butaca de la primera fila: la de la esquina superior izquierda,
  // o, en un plano con `navRow`, la primera de la fila 1
  const [activeId, setActiveId] = useState(() =>
    [...seats].sort((a, b) =>
      a.navRow !== undefined && b.navRow !== undefined ? a.navRow - b.navRow || a.x - b.x : a.y - b.y || a.x - b.x,
    )[0].id,
  );
  const [tipId, setTipId] = useState<string | null>(null);
  // El anillo se pinta solo mientras una butaca tiene foco de teclado y la ventana está activa
  const [ringOn, setRingOn] = useState(false);
  const [message, setMessage] = useState('');
  const refs = useRef(new Map<string, SVGGElement | null>());
  const hideTimer = useRef<number | undefined>(undefined);
  const byId = useMemo(() => new Map(seats.map((s) => [s.id, s])), [seats]);

  useEffect(() => () => window.clearTimeout(hideTimer.current), []);

  // Si el foco sale del documento (otra ventana, la interfaz del navegador…), quita anillo y tooltip
  useEffect(() => {
    const onWindowBlur = () => {
      setRingOn(false);
      window.clearTimeout(hideTimer.current);
      setTipId(null);
    };
    window.addEventListener('blur', onWindowBlur);
    return () => window.removeEventListener('blur', onWindowBlur);
  }, []);

  const showTip = (id: string) => {
    window.clearTimeout(hideTimer.current);
    setTipId(id);
  };
  // Pequeño retraso: se puede pasar el ratón al tooltip sin que desaparezca (WCAG 1.4.13)
  const hideTip = () => {
    window.clearTimeout(hideTimer.current);
    hideTimer.current = window.setTimeout(() => setTipId(null), 150);
  };

  const toggle = (seat: Seat) => {
    if (seat.status === 'unavailable') {
      setMessage(`Asiento ${seat.number}, Fila ${seat.row} no disponible.`);
      return;
    }
    const next = seats.map((s) =>
      s.id === seat.id ? { ...s, status: s.status === 'selected' ? ('available' as const) : ('selected' as const) } : s,
    );
    const selected = next.filter((s) => s.status === 'selected');
    const added = seat.status !== 'selected';
    setSeats(next);
    setMessage(
      `Asiento ${seat.number}, Fila ${seat.row} ${added ? 'añadido' : 'eliminado'}. Total: ${selected.length} ${
        selected.length === 1 ? 'entrada' : 'entradas'
      }`,
    );
    onSelectionChange?.(selected);
  };

  const onKeyDown = (e: KeyboardEvent, seat: Seat) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      toggle(seat);
      return;
    }
    if (e.key === 'Escape') {
      setTipId(null);
      return;
    }
    const target = neighbour(seats, seat, e.key);
    if (!['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', 'Home', 'End'].includes(e.key)) return;
    e.preventDefault();
    if (!target) return;
    setActiveId(target.id);
    setTipId(target.id);
    refs.current.get(target.id)?.focus();
  };

  const tip = tipId ? byId.get(tipId) : undefined;
  const active = byId.get(activeId);

  return (
    <div
      role="group"
      aria-label={`Plano de butacas: ${layout.name}`}
      aria-describedby={`${baseId}-ayuda`}
      className={['map-seats', className].filter(Boolean).join(' ')}
    >
      <p id={`${baseId}-ayuda`} className="sr-only">
        Usa las flechas para moverte por las butacas y Espacio o Enter para seleccionarlas.
      </p>
      <div className="map-seats__canvas">
        <svg viewBox={`0 0 ${layout.width} ${layout.height}`} width={layout.width} className="map-seats__svg">
          {seats.map((s) => (
            <g
              key={s.id}
              ref={(el) => { refs.current.set(s.id, el); }}
              role="button"
              tabIndex={s.id === activeId ? 0 : -1}
              aria-label={seatLabel(layout.name, s)}
              aria-pressed={s.status === 'selected'}
              aria-disabled={s.status === 'unavailable' || undefined}
              transform={`translate(${s.x} ${s.y})`}
              className={['map-seats__seat', `map-seats__seat--${s.status}`, `map-seats__seat--rate-${s.rate.toLowerCase()}`]
                .join(' ')}
              onClick={() => { setActiveId(s.id); toggle(s); }}
              onKeyDown={(e) => onKeyDown(e, s)}
              onFocus={(e) => {
                setActiveId(s.id);
                setRingOn(e.currentTarget.matches(':focus-visible'));
                showTip(s.id);
              }}
              onBlur={() => { setRingOn(false); hideTip(); }}
              onPointerEnter={() => showTip(s.id)}
              onPointerLeave={hideTip}
            >
              <rect className="map-seats__hit" width="24" height="24" />
              {s.pmr && <rect className="map-seats__pmr-outline" x="1" y="1" width="22" height="22" />}
              {s.status === 'available' && s.lowVision ? (
                <>
                  <circle className="map-seats__circle map-seats__circle--low-vision" cx="12" cy="12" r="8" />
                  <path className="map-seats__circle" d="M12 4 A8 8 0 0 0 12 20 Z" />
                </>
              ) : (
                <circle className="map-seats__circle" cx="12" cy="12" r="8" />
              )}
              {s.status === 'available' && (
                // Centrada por la altura de las mayúsculas de Roboto (0,71 em), no por la caja de la fuente
                <text className="map-seats__letter" x="12" y="12" dy="0.355em" aria-hidden="true">{s.rate}</text>
              )}
              {s.status === 'selected' && (
                <path className="map-seats__check" d={CHECK} transform="translate(4 4) scale(0.6667)" />
              )}
            </g>
          ))}

          {/* Símbolo de movilidad reducida junto a la butaca (Figma «_MapPMR») */}
          {seats.filter((s) => s.pmr).map((s) => (
            <g key={`pmr-${s.id}`} transform={`translate(${s.x} ${s.y})`} aria-hidden="true">
              <rect className="map-pmr__bg" x="24" width="24" height="24" />
              <use href={`#${baseId}-pmr`} />
            </g>
          ))}

          {/* Anillo de foco por encima de las butacas vecinas */}
          {active && ringOn && (
            <g className="map-seats__focus-ring" transform={`translate(${active.x} ${active.y})`} aria-hidden="true">
              <circle className="map-seats__ring-outer" cx="12" cy="12" r="12" />
              <circle className="map-seats__ring-inner" cx="12" cy="12" r="9" />
            </g>
          )}

          {layout.arrow && (
            <path
              className="map-seats__arrow"
              d={icons.GoDown[0].d}
              transform={`translate(${layout.arrow.x} ${layout.arrow.y}) scale(1.6667)`}
              aria-hidden="true"
            />
          )}

          <g role="img" aria-label="Ubicación del escenario" transform={`translate(${layout.stage.x} ${layout.stage.y})`}>
            <rect
              className="map-seats__stage"
              x="1"
              y="1"
              width={layout.stage.width - 2}
              height={layout.stage.height - 2}
            />
            <text className="map-seats__stage-text" x={layout.stage.width / 2} y={layout.stage.height / 2} aria-hidden="true">
              Escenario
            </text>
          </g>

          <defs>
            <path
              id={`${baseId}-pmr`}
              className="map-pmr__symbol"
              d={PMR_PATH}
            />
          </defs>
        </svg>

        {tip && (
          <Tooltip
            className={tooltipClass(tip, layout.width, layout.height)}
            style={{
              left: `${((tip.x + 12) / layout.width) * 100}%`,
              top: `${((tip.y < layout.height / 3 ? tip.y + 24 : tip.y) / layout.height) * 100}%`,
            }}
            onPointerEnter={() => showTip(tip.id)}
            onPointerLeave={hideTip}
            text={layout.name}
            rowNumber={tip.row}
            seatNumber={tip.number}
            price={priceText(PRICES[tip.rate])}
            rate={tip.rate}
            type={tip.pmr ? 'PMR' : tip.lowVision ? 'Low Vision' : 'Normal'}
            available={tip.status === 'unavailable' ? 'No' : 'Yes'}
          />
        )}
      </div>
      <p role="status" className="sr-only">{message}</p>
    </div>
  );
}
