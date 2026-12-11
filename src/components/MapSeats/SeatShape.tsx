import { icons } from '../Icon/icons';
import type { Seat } from './seatData';

/**
 * Dibujo de una butaca (Figma «_MapSeats») en su caja de 24px: círculo de 16px con la letra de la tarifa,
 * el icono ✓ o nada. Va dentro de un `<g>` con las clases `map-seats__seat--*`, que le dan el color.
 * Lo usan el plano y los visuales de su documentación.
 */
export function SeatShape({ seat }: { seat: Pick<Seat, 'status' | 'rate' | 'lowVision' | 'pmr'> }) {
  return (
    <>
      <rect className="map-seats__hit" width="24" height="24" />
      {seat.pmr && <rect className="map-seats__pmr-outline" x="1" y="1" width="22" height="22" />}
      {seat.status === 'available' && seat.lowVision ? (
        <>
          <circle className="map-seats__circle map-seats__circle--low-vision" cx="12" cy="12" r="8" />
          <path className="map-seats__circle" d="M12 4 A8 8 0 0 0 12 20 Z" />
        </>
      ) : (
        <circle className="map-seats__circle" cx="12" cy="12" r="8" />
      )}
      {seat.status === 'available' && (
        // Centrada por la altura de las mayúsculas de Roboto (0,71 em), no por la caja de la fuente
        <text className="map-seats__letter" x="12" y="12" dy="0.355em" aria-hidden="true">{seat.rate}</text>
      )}
      {seat.status === 'selected' && (
        <path className="map-seats__check" d={icons.Check[0].d} transform="translate(4 4) scale(0.6667)" />
      )}
    </>
  );
}

/** Clases de color de una butaca según su tarifa y su estado. */
export const seatClassName = (seat: Pick<Seat, 'status' | 'rate'>) =>
  ['map-seats__seat', `map-seats__seat--${seat.status}`, `map-seats__seat--rate-${seat.rate.toLowerCase()}`].join(' ');

/** Anillo doble de «Focus style» alrededor del círculo de una butaca. */
export function SeatFocusRing() {
  return (
    <>
      <circle className="map-seats__ring-outer" cx="12" cy="12" r="12" />
      <circle className="map-seats__ring-inner" cx="12" cy="12" r="9" />
    </>
  );
}
