import { useEffect, useId, useMemo, useRef, useState, type KeyboardEvent } from 'react';
import { icons } from '../Icon/icons';
import { Tooltip } from '../Tooltip/Tooltip';
import { getSeats, PRICES, ZONES, type MapState, type MapZone, type Seat } from './seatData';
import { PMR_PATH } from './MapPMR';
import { SeatFocusRing, SeatShape, seatClassName } from './SeatShape';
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

export function seatLabel(zoneName: string, s: Seat) {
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

/**
 * El tooltip va debajo en las filas de arriba y se alinea al borde en los laterales, para no salirse del plano.
 * `centre` y `width` son los de la parte visible, que puede estar desplazada en pantallas estrechas.
 */
function tooltipClass(seat: Seat, centre: number, width: number, height: number) {
  return [
    'map-seats__tooltip',
    seat.y < height / 3 && 'map-seats__tooltip--below',
    centre < width / 4 && 'map-seats__tooltip--start',
    centre > (width * 3) / 4 && 'map-seats__tooltip--end',
  ]
    .filter(Boolean)
    .join(' ');
}

const NAV_KEYS = ['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', 'Home', 'End'];

/** Butacas de una fila, en el orden en que se leen. */
const rowSeats = (seats: Seat[], row: number) =>
  seats.filter((s) => s.row === row).sort((a, b) => a.x - b.x || a.y - b.y);

/**
 * Orden visual del plano: la primera es por donde entra Tab (esquina superior izquierda o, en un plano
 * con `navRow`, la primera de la fila 1).
 */
const planOrder = (seats: Seat[]) =>
  [...seats].sort((a, b) =>
    a.navRow !== undefined && b.navRow !== undefined ? a.navRow - b.navRow || a.x - b.x : a.y - b.y || a.x - b.x,
  );

/** Butaca más cercana en la dirección de la flecha. */
function neighbour(seats: Seat[], from: Seat, key: string): Seat | undefined {
  // Misma línea: con `navRow` (zona 3), la fila visual; si no, la misma altura
  const sameLine = (s: Seat) => (from.navRow !== undefined ? s.navRow === from.navRow : s.y === from.y);
  const line = seats.filter(sameLine).sort((a, b) => a.x - b.x);
  const i = line.indexOf(from);
  if (key === 'ArrowLeft') return line[i - 1];
  if (key === 'ArrowRight') return line[i + 1];
  // Inicio y Fin van a los extremos de la «Fila» (en la zona 2 las filas son verticales)
  if (key === 'Home' || key === 'End') {
    const row = rowSeats(seats, from.row);
    return key === 'Home' ? row[0] : row[row.length - 1];
  }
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
 * Plano de butacas de una zona, con el patrón Grid de la APG: cada fila es un `row` y cada butaca,
 * un botón con `aria-pressed` y un nombre completo (zona, fila, asiento, tarifa y precio) dentro de
 * un `gridcell`. El plano es una sola parada de tabulación: las flechas recorren las butacas, Inicio
 * y Fin van a los extremos de la fila (con Control, del plano) y Espacio o Enter seleccionan.
 * Los cambios se anuncian en `role="status"`.
 *
 * @alias SeatMap, Plano de butacas
 */
export function MapSeats({ zone = '1', state = 'Default', ...rest }: MapSeatsProps) {
  // Cambiar de zona o de ocupación reinicia el plano
  return <MapSeatsInner key={`${zone}-${state}`} zone={zone} state={state} {...rest} />;
}

function MapSeatsInner({ zone = '1', state = 'Default', onSelectionChange, className }: MapSeatsProps) {
  const layout = ZONES[zone];
  const baseId = useId();
  const [seats, setSeats] = useState(() => getSeats(zone, state));
  const [activeId, setActiveId] = useState(() => planOrder(seats)[0].id);
  const [tipId, setTipId] = useState<string | null>(null);
  // El anillo se pinta solo mientras una butaca tiene foco de teclado y la ventana está activa
  const [ringOn, setRingOn] = useState(false);
  const [message, setMessage] = useState('');
  const refs = useRef(new Map<string, SVGGElement | null>());
  const hideTimer = useRef<number | undefined>(undefined);
  const messageTimer = useRef<number | undefined>(undefined);
  const scroller = useRef<HTMLDivElement>(null);
  // Parte visible del plano cuando no cabe y se desplaza en horizontal
  const [view, setView] = useState({ left: 0, width: layout.width });
  const byId = useMemo(() => new Map(seats.map((s) => [s.id, s])), [seats]);
  // Filas en orden de número: la posición de cada `row` del grid coincide con «Fila N»
  const rows = useMemo(
    () =>
      [...new Set(seats.map((s) => s.row))]
        .sort((a, b) => a - b)
        .map((row) => ({ row, seats: rowSeats(seats, row) })),
    [seats],
  );

  useEffect(
    () => () => {
      window.clearTimeout(hideTimer.current);
      window.clearTimeout(messageTimer.current);
    },
    [],
  );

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

  // Escape cierra el tooltip también con el ratón encima, sin foco en la butaca (WCAG 1.4.13)
  useEffect(() => {
    if (!tipId) return;
    const onEscape = (e: globalThis.KeyboardEvent) => {
      if (e.key !== 'Escape') return;
      window.clearTimeout(hideTimer.current);
      setTipId(null);
    };
    document.addEventListener('keydown', onEscape);
    return () => document.removeEventListener('keydown', onEscape);
  }, [tipId]);

  const updateView = () => {
    const el = scroller.current;
    if (el) setView({ left: el.scrollLeft, width: el.clientWidth || layout.width });
  };

  const announce = (text: string) => {
    window.clearTimeout(messageTimer.current);
    if (text !== message) {
      setMessage(text);
      return;
    }
    // Un aviso repetido no se vuelve a anunciar si la región no cambia: se vacía y se vuelve a escribir
    setMessage('');
    messageTimer.current = window.setTimeout(() => setMessage(text), 100);
  };

  const showTip = (id: string) => {
    window.clearTimeout(hideTimer.current);
    updateView();
    setTipId(id);
  };
  // Pequeño retraso: se puede pasar el ratón al tooltip sin que desaparezca (WCAG 1.4.13)
  const hideTip = () => {
    window.clearTimeout(hideTimer.current);
    hideTimer.current = window.setTimeout(() => setTipId(null), 150);
  };

  const toggle = (seat: Seat) => {
    if (seat.status === 'unavailable') {
      announce(`Asiento ${seat.number}, Fila ${seat.row} no disponible.`);
      return;
    }
    const next = seats.map((s) =>
      s.id === seat.id ? { ...s, status: s.status === 'selected' ? ('available' as const) : ('selected' as const) } : s,
    );
    const selected = next.filter((s) => s.status === 'selected');
    const added = seat.status !== 'selected';
    setSeats(next);
    announce(
      `Asiento ${seat.number}, Fila ${seat.row} ${added ? 'añadido' : 'eliminado'}. Total: ${selected.length} ${
        selected.length === 1 ? 'entrada' : 'entradas'
      }`,
    );
    onSelectionChange?.(selected);
  };

  const onKeyDown = (e: KeyboardEvent, seat: Seat) => {
    // Los atajos del navegador y del lector no se tocan (Alt + ← es «Atrás»)
    if (e.altKey || e.metaKey) return;
    const toPlanEdge = e.ctrlKey && (e.key === 'Home' || e.key === 'End');
    if ((e.ctrlKey && !toPlanEdge) || (e.shiftKey && NAV_KEYS.includes(e.key))) return;
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      toggle(seat);
      return;
    }
    if (!NAV_KEYS.includes(e.key)) return;
    e.preventDefault();
    const order = planOrder(seats);
    const target = toPlanEdge ? order[e.key === 'Home' ? 0 : order.length - 1] : neighbour(seats, seat, e.key);
    if (!target) return;
    setActiveId(target.id);
    setTipId(target.id);
    refs.current.get(target.id)?.focus();
  };

  const tip = tipId ? byId.get(tipId) : undefined;
  const active = byId.get(activeId);

  return (
    <div className={['map-seats', className].filter(Boolean).join(' ')}>
      <p id={`${baseId}-ayuda`} className="sr-only">
        Usa las flechas para moverte por las butacas y Espacio o Enter para seleccionarlas.
      </p>
      <div className="map-seats__canvas">
        <div ref={scroller} className="map-seats__scroll" onScroll={updateView}>
          <svg
            viewBox={`0 0 ${layout.width} ${layout.height}`}
            width={layout.width}
            height={layout.height}
            className="map-seats__svg"
          >
            <g role="grid" aria-label={`Plano de butacas: ${layout.name}`} aria-describedby={`${baseId}-ayuda`}>
              {rows.map(({ row, seats: inRow }) => (
                <g key={row} role="row">
                  {inRow.map((s) => (
                    <g key={s.id} role="gridcell">
                      <g
                        ref={(el) => { refs.current.set(s.id, el); }}
                        role="button"
                        tabIndex={s.id === activeId ? 0 : -1}
                        aria-label={seatLabel(layout.name, s)}
                        aria-pressed={s.status === 'unavailable' ? undefined : s.status === 'selected'}
                        aria-disabled={s.status === 'unavailable' || undefined}
                        transform={`translate(${s.x} ${s.y})`}
                        className={seatClassName(s)}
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
                        <SeatShape seat={s} />
                      </g>
                    </g>
                  ))}
                </g>
              ))}
            </g>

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
                <SeatFocusRing />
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
        </div>

        {tip && (
          <Tooltip
            className={tooltipClass(tip, tip.x + 12 - view.left, view.width, layout.height)}
            style={{
              left: tip.x + 12 - view.left,
              top: tip.y < layout.height / 3 ? tip.y + 24 : tip.y,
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
