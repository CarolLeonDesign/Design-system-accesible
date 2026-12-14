import { useId, useRef, useState, type ComponentProps, type KeyboardEvent } from 'react';
import { Availability } from '../Availability/Availability';
import './DateHourSelector.css';

export interface DateHourSelectorProps extends Omit<ComponentProps<'button'>, 'children' | 'type' | 'role' | 'aria-label' | 'aria-checked'> {
  /** Propiedad de texto `Date or hour` de Figma: día del mes («23») o franja horaria («18:00»). */
  dateOrHour: string;
  /** Propiedad de texto `Price` de Figma: precio mínimo de la función, sin «Desde» ni «€» («15,00»). */
  price: string;
  /** Propiedad `Selected` de Figma: función elegida. */
  selected?: 'Yes' | 'No';
  /** Propiedad `Availability shape` de Figma: muestra el indicador Availability. */
  availabilityShape?: 'No' | 'Yes';
  /** Propiedad `Type` de Availability (Low · Moderate). Obligatoria con `availabilityShape="Yes"`. */
  type?: 'Low' | 'Moderate';
  /** Nombre accesible completo: «Viernes 23 de octubre de 2026, desde 15 €, poca disponibilidad». */
  'aria-label': string;
}

/**
 * Tarjeta seleccionable para elegir el día o la hora de una función, con el precio mínimo y,
 * opcionalmente, el indicador de disponibilidad.
 * Patrón APG: Radio Group (ver DateHourSelector.a11y.ts). Cada tarjeta es un `radio`; el teclado
 * del grupo (Tab, flechas, Espacio) lo gestiona DateHourSelectorGroup.
 */
export function DateHourSelector({
  dateOrHour,
  price,
  selected = 'No',
  availabilityShape = 'No',
  type,
  className,
  ...rest
}: DateHourSelectorProps) {
  if (import.meta.env.DEV && availabilityShape === 'Yes' && !type) {
    console.warn('DateHourSelector: availabilityShape="Yes" necesita type ("Low" o "Moderate").');
  }
  const isSelected = selected === 'Yes';
  const classes = ['date-hour-selector', isSelected && 'date-hour-selector--selected', className].filter(Boolean).join(' ');

  return (
    <button type="button" role="radio" aria-checked={isSelected} className={classes} {...rest}>
      {availabilityShape === 'Yes' && type && <Availability type={type} className="date-hour-selector__availability" />}
      <span className="date-hour-selector__date">{dateOrHour}</span>
      <span className="date-hour-selector__price">
        <span>Desde</span>
        <span>{price}</span>
        <span>€</span>
      </span>
    </button>
  );
}

export interface DateHourSelectorGroupItem extends Pick<DateHourSelectorProps, 'dateOrHour' | 'price' | 'availabilityShape' | 'type' | 'aria-label'> {
  /** Identificador de la función; es el valor de `value` y `defaultValue`. */
  id: string;
}

export interface DateHourSelectorGroupProps {
  items: DateHourSelectorGroupItem[];
  /** Nombre del grupo: «Hora de la función». */
  'aria-label': string;
  /** `id` de la tarjeta seleccionada al empezar (sin controlar). */
  defaultValue?: string;
  /** `id` de la tarjeta seleccionada (controlada). */
  value?: string;
  onChange?: (id: string) => void;
  className?: string;
}

/**
 * Grupo de opción única de DateHourSelector (APG Radio Group): Tab entra en la tarjeta seleccionada
 * (o en la primera), las flechas mueven el foco y seleccionan con vuelta al principio o al final,
 * y Espacio o Intro seleccionan la tarjeta enfocada.
 */
export function DateHourSelectorGroup({ items, defaultValue, value, onChange, className, ...rest }: DateHourSelectorGroupProps) {
  const [internal, setInternal] = useState<string | undefined>(defaultValue);
  const current = value ?? internal;
  const baseId = useId();
  const buttons = useRef<(HTMLButtonElement | null)[]>([]);
  const checkedIndex = items.findIndex((i) => i.id === current);
  const tabbable = checkedIndex === -1 ? 0 : checkedIndex;

  const select = (index: number) => {
    const id = items[index].id;
    if (id !== current) {
      setInternal(id);
      onChange?.(id);
    }
  };

  const onKeyDown = (e: KeyboardEvent) => {
    const last = items.length - 1;
    const from = buttons.current.findIndex((b) => b === document.activeElement);
    if (from === -1) return;
    const step = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[e.key];
    if (step === undefined) return;
    e.preventDefault();
    const next = step === 1 ? (from === last ? 0 : from + 1) : from === 0 ? last : from - 1;
    buttons.current[next]?.focus();
    select(next);
  };

  return (
    <div role="radiogroup" aria-label={rest['aria-label']} className={['date-hour-selector-group', className].filter(Boolean).join(' ')} onKeyDown={onKeyDown}>
      {items.map((item, i) => (
        <DateHourSelector
          key={item.id}
          id={`${baseId}-${item.id}`}
          ref={(el) => { buttons.current[i] = el; }}
          dateOrHour={item.dateOrHour}
          price={item.price}
          availabilityShape={item.availabilityShape}
          type={item.type}
          aria-label={item['aria-label']}
          selected={i === checkedIndex ? 'Yes' : 'No'}
          tabIndex={i === tabbable ? 0 : -1}
          onClick={() => select(i)}
        />
      ))}
    </div>
  );
}
