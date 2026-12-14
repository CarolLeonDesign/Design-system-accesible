import type { ButtonHTMLAttributes, MouseEvent, Ref } from 'react';
import { Availability } from '../Availability/Availability';
import './DateHourSelector.css';

export interface DateHourSelectorProps extends Omit<ButtonHTMLAttributes<HTMLButtonElement>, 'type' | 'children'> {
  /** Propiedad `Date or hour` de Figma: el día del mes («23») o la hora («18:00»). */
  dateOrHour: string;
  /** Propiedad `Price` de Figma: precio mínimo de la función, sin el símbolo («15,00»). */
  price: string;
  /** Propiedad `Selected` de Figma. Solo una tarjeta del grupo puede estar seleccionada. */
  selected?: 'Yes' | 'No';
  /** Propiedad `Availability shape` de Figma: muestra el subcomponente Availability. */
  availabilityShape?: 'Yes' | 'No';
  /** Propiedad `Type` del subcomponente Availability: `Low` (círculo) o `Moderate` (triángulo). */
  type?: 'Low' | 'Moderate';
  /**
   * Nombre accesible completo: fecha, precio y disponibilidad («Viernes 23 de octubre de 2026,
   * desde 15,00 €, poca disponibilidad»). Se lee como texto oculto y el texto visible se silencia,
   * para no romper «Label in Name» (WCAG 2.5.3). Sin él, el nombre es el texto visible.
   */
  label?: string;
  ref?: Ref<HTMLButtonElement>;
}

/**
 * Tarjeta seleccionable para elegir el día o la hora de una función, con el precio mínimo y,
 * opcionalmente, un indicador de disponibilidad.
 * Patrón APG: Button conmutable (`aria-pressed`) dentro de un `role="group"`; el recorrido con
 * flechas, Inicio y Fin es el de Toolbar (ver DateHourSelector.a11y.ts y `useRovingFocus`).
 * Pon en `label` el nombre completo: fecha, precio y disponibilidad.
 */
export function DateHourSelector({
  dateOrHour,
  price,
  selected = 'No',
  availabilityShape = 'No',
  type = 'Low',
  label,
  className,
  onClick,
  ref,
  ...rest
}: DateHourSelectorProps) {
  if (import.meta.env.DEV && !label && !rest['aria-label'] && !rest['aria-labelledby']) {
    console.warn('DateHourSelector: pon un label con el nombre completo (fecha, precio y disponibilidad).');
  }
  const isSelected = selected === 'Yes';
  const handleClick = (e: MouseEvent<HTMLButtonElement>) => onClick?.(e);
  return (
    <button
      ref={ref}
      type="button"
      aria-pressed={isSelected}
      className={['date-hour-selector', isSelected && 'date-hour-selector--selected', className].filter(Boolean).join(' ')}
      onClick={handleClick}
      {...rest}
    >
      {availabilityShape === 'Yes' && <Availability type={type} className="date-hour-selector__availability" />}
      <span className="date-hour-selector__date" aria-hidden={label ? true : undefined}>{dateOrHour}</span>
      <span className="date-hour-selector__price" aria-hidden={label ? true : undefined}>
        <span>Desde</span> <span>{price}</span> <span>€</span>
      </span>
      {label && <span className="sr-only">{label}</span>}
    </button>
  );
}
