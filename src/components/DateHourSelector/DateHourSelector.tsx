import type { ButtonHTMLAttributes, Ref } from 'react';
import { Availability } from '../Availability/Availability';
import './DateHourSelector.css';

export interface DateHourSelectorProps extends Omit<ButtonHTMLAttributes<HTMLButtonElement>, 'type'> {
  /** Propiedad `Date or hour` de Figma: día del mes («23») u hora («18:00»). */
  dateOrHour: string;
  /** Propiedad `Price` de Figma: precio mínimo de la función, sin moneda («15,00»). */
  price: string;
  /** Propiedad `Selected` de Figma. Solo una por grupo. */
  selected?: 'Yes' | 'No';
  /** Propiedad `Availability shape` de Figma: muestra el indicador Availability. */
  availabilityShape?: 'Yes' | 'No';
  /** Propiedad `Type` del subcomponente Availability. */
  availabilityType?: 'Low' | 'Moderate';
  /**
   * Fecha u hora completa para lectores de pantalla, obligatoria: «23» no basta.
   * Se añade (oculta) después del texto visible, así el nombre accesible incluye lo que se ve (WCAG 2.5.3).
   * Ejemplo: «viernes 23 de octubre de 2026».
   */
  fullDate: string;
  ref?: Ref<HTMLButtonElement>;
}

/**
 * Tarjeta seleccionable para elegir el día o la hora de una función, con su precio «desde».
 * Es un botón conmutable con `aria-pressed` y se selecciona con Enter o Espacio. En el calendario, el grupo
 * es una sola parada de Tab y se recorre con las flechas: aplica `useRovingFocus` (src/a11y) a las tarjetas
 * (ver DateHourSelector.a11y.ts y la historia «Calendario»).
 *
 * @alias DatePicker, Calendar, Calendario, Selector de fecha
 */
export function DateHourSelector({
  dateOrHour,
  price,
  selected = 'No',
  availabilityShape = 'No',
  availabilityType = 'Low',
  fullDate,
  className,
  ref,
  ...rest
}: DateHourSelectorProps) {
  return (
    <button
      ref={ref}
      type="button"
      aria-pressed={selected === 'Yes'}
      className={['date-hour-selector', selected === 'Yes' && 'date-hour-selector--selected', className]
        .filter(Boolean)
        .join(' ')}
      {...rest}
    >
      {availabilityShape === 'Yes' && <Availability type={availabilityType} className="date-hour-selector__availability" />}
      <span className="date-hour-selector__value">{dateOrHour}</span>
      <span className="date-hour-selector__price">
        <span>Desde</span> <span>{price}</span> <span>€</span>
      </span>
      <span className="sr-only">
        , {fullDate}
        {availabilityShape === 'Yes' && (availabilityType === 'Low' ? ', poca disponibilidad' : ', disponibilidad moderada')}
      </span>
    </button>
  );
}
