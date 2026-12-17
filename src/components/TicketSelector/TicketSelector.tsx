import type { ButtonHTMLAttributes, MouseEvent, Ref } from 'react';
import { formatPrice } from '../../utils/format';
import './TicketSelector.css';

export interface TicketSelectorProps extends Omit<ButtonHTMLAttributes<HTMLButtonElement>, 'type' | 'disabled'> {
  /** Nombre de la zona, por ejemplo «Patio de butacas». */
  zone: string;
  /** Precio mínimo de la zona, en euros. */
  minPrice: number;
  /** Precio máximo de la zona, en euros. */
  maxPrice: number;
  /** Entradas libres. */
  available: number;
  /** Propiedad `Selected` de Figma. Solo una tarjeta del grupo puede estar seleccionada. */
  selected?: 'Yes' | 'No';
  /**
   * Estado `Disable` de Figma (zona agotada): muestra «Entradas agotadas» y lleva `aria-disabled`.
   * Sigue recibiendo el foco para que se pueda saber por qué no está disponible, pero no se puede seleccionar.
   */
  soldOut?: boolean;
  ref?: Ref<HTMLButtonElement>;
}

/**
 * Tarjeta seleccionable con una zona del teatro, su rango de precios y las entradas disponibles.
 * Es un botón con `aria-pressed`; el grupo va en una lista `<ul aria-label="Zonas entradas">`.
 *
 * @alias ZoneSelector, Selector de zona
 */
export function TicketSelector({
  zone,
  minPrice,
  maxPrice,
  available,
  selected = 'No',
  soldOut = false,
  className,
  onClick,
  ref,
  ...rest
}: TicketSelectorProps) {
  const isSelected = selected === 'Yes' && !soldOut;
  const handleClick = (e: MouseEvent<HTMLButtonElement>) => {
    if (soldOut) return; // aria-disabled no bloquea el clic: se bloquea aquí
    onClick?.(e);
  };
  return (
    <button
      ref={ref}
      type="button"
      aria-pressed={isSelected}
      aria-disabled={soldOut || undefined}
      className={[
        'ticket-selector',
        isSelected && 'ticket-selector--selected',
        soldOut && 'ticket-selector--sold-out',
        className,
      ]
        .filter(Boolean)
        .join(' ')}
      onClick={handleClick}
      {...rest}
    >
      <span className="ticket-selector__zone">{zone}</span>
      <span className="ticket-selector__prices">
        <span aria-hidden="true">{formatPrice(minPrice)} - {formatPrice(maxPrice)}</span>
        <span className="sr-only">de {formatPrice(minPrice)} a {formatPrice(maxPrice)},</span>
      </span>
      <span className="ticket-selector__availability">
        {soldOut ? 'Entradas agotadas' : `${available} ${available === 1 ? 'entrada disponible' : 'entradas disponibles'}`}
      </span>
    </button>
  );
}
