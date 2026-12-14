import { useRef, useState, type ButtonHTMLAttributes, type FocusEvent, type KeyboardEvent, type Ref } from 'react';
import { Availability } from '../Availability/Availability';
import './DateHourSelector.css';

export interface DateHourSelectorProps extends Omit<ButtonHTMLAttributes<HTMLButtonElement>, 'type' | 'children'> {
  /** Propiedad `Date or hour` de Figma: el día del mes («23») o la franja horaria («18:00»). */
  dateOrHour: string;
  /** Propiedad `Price` de Figma: precio mínimo de la función, sin el «€» (por ejemplo «15,00»). */
  price: string;
  /** Propiedad `Selected` de Figma. Solo una tarjeta del grupo puede estar seleccionada. */
  selected?: 'Yes' | 'No';
  /** Propiedad `Availability shape` de Figma: muestra el subcomponente Availability. */
  availabilityShape?: 'No' | 'Yes';
  /** Propiedad `Type` de Availability: `Low` (poca disponibilidad) o `Moderate` (moderada). Solo con `availabilityShape="Yes"`. */
  availabilityType?: 'Low' | 'Moderate';
  ref?: Ref<HTMLButtonElement>;
}

const AVAILABILITY_TEXT = { Low: 'poca disponibilidad', Moderate: 'disponibilidad moderada' } as const;

/**
 * Tarjeta seleccionable para elegir el día o la hora de una función, con el precio mínimo y,
 * opcionalmente, un indicador de disponibilidad. Patrón APG: Button conmutable (`aria-pressed`);
 * el teclado del grupo (Tab, flechas, Intro y Espacio) lo da `DateHourSelectorGroup` (ver DateHourSelector.a11y.ts).
 * El nombre accesible por defecto es su texto visible («18:00 Desde 18,00 €») más la disponibilidad oculta; con `aria-label`
 * se sustituye por la fecha completa, que debe contener el texto visible (WCAG 2.5.3).
 */
export function DateHourSelector({
  dateOrHour,
  price,
  selected = 'No',
  availabilityShape = 'No',
  availabilityType = 'Low',
  className,
  ref,
  ...rest
}: DateHourSelectorProps) {
  const isSelected = selected === 'Yes';
  const hasShape = availabilityShape === 'Yes';

  return (
    <button
      ref={ref}
      type="button"
      aria-pressed={isSelected}
      className={['date-hour-selector', isSelected && 'date-hour-selector--selected', className].filter(Boolean).join(' ')}
      {...rest}
    >
      {hasShape && <Availability type={availabilityType} className="date-hour-selector__availability" />}
      <span className="date-hour-selector__date">{dateOrHour}</span>{' '}
      <span className="date-hour-selector__price">
        <span>Desde</span>{' '}
        <span>{price}</span>{' '}
        <span>€</span>
      </span>
      {hasShape && <span className="sr-only">{AVAILABILITY_TEXT[availabilityType]}</span>}
    </button>
  );
}

export interface DateHourSelectorItem
  extends Pick<DateHourSelectorProps, 'dateOrHour' | 'price' | 'availabilityShape' | 'availabilityType' | 'aria-label'> {
  /** Identificador estable de la función. */
  id: string;
}

export interface DateHourSelectorGroupProps {
  /** Las tarjetas del grupo, en orden cronológico. */
  items: DateHourSelectorItem[];
  /** Nombre del grupo, por ejemplo «Hora de la función del viernes 23 de octubre». */
  'aria-label': string;
  /** `id` de la tarjeta seleccionada al empezar (sin controlar). */
  defaultSelected?: string;
  /** `id` de la tarjeta seleccionada (controlada). */
  selected?: string;
  onChange?: (id: string) => void;
  className?: string;
}

/**
 * Grupo de tarjetas DateHourSelector de selección única. Tab entra por la tarjeta seleccionada (o la primera);
 * las flechas, Inicio y Fin mueven el foco sin seleccionar; Intro y Espacio seleccionan.
 */
export function DateHourSelectorGroup({ items, defaultSelected, selected, onChange, className, ...rest }: DateHourSelectorGroupProps) {
  const [internal, setInternal] = useState(defaultSelected);
  const current = selected ?? internal;
  // Tarjeta con el foco mientras este está dentro del grupo; al salir, Tab vuelve a entrar por la seleccionada.
  const [focused, setFocused] = useState<number | null>(null);
  const selectedIndex = items.findIndex((item) => item.id === current);
  const tabbable = focused ?? (selectedIndex === -1 ? 0 : selectedIndex);
  const cards = useRef<(HTMLButtonElement | null)[]>([]);

  const select = (id: string) => {
    setInternal(id);
    onChange?.(id);
  };

  // Intro y Espacio no se gestionan aquí: en un <button> ya disparan onClick.
  const onKeyDown = (e: KeyboardEvent) => {
    const last = items.length - 1;
    const next = {
      ArrowRight: tabbable === last ? 0 : tabbable + 1,
      ArrowDown: tabbable === last ? 0 : tabbable + 1,
      ArrowLeft: tabbable === 0 ? last : tabbable - 1,
      ArrowUp: tabbable === 0 ? last : tabbable - 1,
      Home: 0,
      End: last,
    }[e.key];
    if (next === undefined) return;
    e.preventDefault();
    cards.current[next]?.focus();
  };

  const onBlur = (e: FocusEvent) => {
    if (!e.currentTarget.contains(e.relatedTarget)) setFocused(null);
  };

  return (
    <div
      role="group"
      aria-label={rest['aria-label']}
      className={['date-hour-selector-group', className].filter(Boolean).join(' ')}
      onKeyDown={onKeyDown}
      onBlur={onBlur}
    >
      {items.map((item, i) => (
        <DateHourSelector
          key={item.id}
          ref={(el) => { cards.current[i] = el; }}
          dateOrHour={item.dateOrHour}
          price={item.price}
          availabilityShape={item.availabilityShape}
          availabilityType={item.availabilityType}
          aria-label={item['aria-label']}
          selected={item.id === current ? 'Yes' : 'No'}
          tabIndex={i === tabbable ? 0 : -1}
          onFocus={() => setFocused(i)}
          onClick={() => select(item.id)}
        />
      ))}
    </div>
  );
}
