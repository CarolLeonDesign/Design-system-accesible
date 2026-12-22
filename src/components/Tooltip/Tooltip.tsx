import type { HTMLAttributes } from 'react';
import { SeatsTypes } from '../SeatsTypes/SeatsTypes';
import { MapPMR } from '../MapSeats/MapPMR';
import './Tooltip.css';

export interface TooltipProps extends Omit<HTMLAttributes<HTMLDivElement>, 'aria-hidden'> {
  /** Propiedad `Text` de Figma: nombre de la zona. */
  text: string;
  /** Propiedad `Row number` de Figma. */
  rowNumber: number | string;
  /** Propiedad `Seat number` de Figma. */
  seatNumber: number | string;
  /** Propiedad `Price` de Figma, sin moneda («15,00»). */
  price: string;
  /** Tarifa de la butaca (icono SeatsTypes). */
  rate?: 'A' | 'B' | 'C' | 'D';
  /** Propiedad `Type` de Figma: butaca normal, de baja visibilidad o de movilidad reducida. */
  type?: 'Normal' | 'Low Vision' | 'PMR';
  /** Propiedad `Available` de Figma. Si no está disponible, muestra «No disponible» en lugar del precio. */
  available?: 'Yes' | 'No';
}

/**
 * Información de una butaca del plano (zona, fila, asiento y precio exacto), al pasar el ratón o con el foco.
 * Va oculta a los lectores de pantalla (`aria-hidden`): la misma información está en el nombre accesible de la butaca.
 */
export function Tooltip({
  text,
  rowNumber,
  seatNumber,
  price,
  rate = 'A',
  type = 'Normal',
  available = 'Yes',
  className,
  ...rest
}: TooltipProps) {
  const isAvailable = available === 'Yes';
  return (
    <div
      className={['tooltip', !isAvailable && 'tooltip--unavailable', className].filter(Boolean).join(' ')}
      {...rest}
      // Después de `rest`: nadie puede exponerlo al lector (contrato de accesibilidad)
      aria-hidden="true"
    >
      <div className={['tooltip__main', type !== 'Normal' && 'tooltip__main--divided'].filter(Boolean).join(' ')}>
        <p className="tooltip__zone">
          <SeatsTypes type={isAvailable ? `Price ${rate}` : 'Unavailable'} />
          {text}
        </p>
        <p className="tooltip__location">
          <span>Fila <strong>{rowNumber}</strong></span>
          <span className="tooltip__divider" />
          <span>Asiento <strong>{seatNumber}</strong></span>
        </p>
        {isAvailable ? <p className="tooltip__price">{price} €</p> : <p>No disponible</p>}
      </div>
      {type === 'Low Vision' && (
        <p className="tooltip__seat-type">
          <SeatsTypes type="Low Vision" />
          <strong>Baja visibilidad</strong>
        </p>
      )}
      {type === 'PMR' && (
        <p className="tooltip__seat-type">
          <MapPMR className="tooltip__pmr" />
          <strong>Movilidad Reducida</strong>
        </p>
      )}
    </div>
  );
}
