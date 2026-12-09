import { useId, useRef, useState, type KeyboardEvent, type ReactNode } from 'react';
import { Icon, type IconName } from '../Icon/Icon';
import './SmallTab.css';

export interface SmallTabItem {
  /** Etiqueta corta. Si lleva contador, va en el texto: «Tus entradas (2)». */
  label: string;
  /** Propiedad `Icon` de _SmallTabItem (16px). Acompaña siempre a la etiqueta. */
  icon: IconName;
  /** Contenido del panel. */
  content: ReactNode;
}

export interface SmallTabProps {
  /** Las pestañas (en Figma, dos instancias de _SmallTabItem). */
  items: SmallTabItem[];
  /** Nombre del grupo de pestañas, por ejemplo «Información de la compra». */
  'aria-label': string;
  /** Pestaña activa al empezar (sin controlar). */
  defaultSelected?: number;
  /** Pestaña activa (controlada). */
  selected?: number;
  onChange?: (index: number) => void;
  className?: string;
}

/**
 * Pestañas compactas para alternar entre dos vistas del mismo panel sin cambiar de página.
 * Patrón de pestañas de ARIA: Tab entra en la pestaña activa y las flechas, Inicio y Fin cambian de pestaña.
 */
export function SmallTab({ items, defaultSelected = 0, selected, onChange, className, ...rest }: SmallTabProps) {
  const [internal, setInternal] = useState(defaultSelected);
  const current = selected ?? internal;
  const baseId = useId();
  const tabs = useRef<(HTMLButtonElement | null)[]>([]);

  const select = (index: number) => {
    setInternal(index);
    onChange?.(index);
    tabs.current[index]?.focus();
  };

  const onKeyDown = (e: KeyboardEvent) => {
    const last = items.length - 1;
    const next = { ArrowRight: current === last ? 0 : current + 1, ArrowLeft: current === 0 ? last : current - 1, Home: 0, End: last }[
      e.key
    ];
    if (next === undefined) return;
    e.preventDefault();
    select(next);
  };

  return (
    <div className={['small-tab', className].filter(Boolean).join(' ')}>
      <div role="tablist" aria-label={rest['aria-label']} className="small-tab__list" onKeyDown={onKeyDown}>
        {items.map((item, i) => {
          const isSelected = i === current;
          return (
            <button
              key={item.label}
              ref={(el) => { tabs.current[i] = el; }}
              type="button"
              role="tab"
              id={`${baseId}-tab-${i}`}
              aria-selected={isSelected}
              aria-controls={`${baseId}-panel-${i}`}
              tabIndex={isSelected ? 0 : -1}
              className={['small-tab__item', isSelected && 'small-tab__item--selected'].filter(Boolean).join(' ')}
              onClick={() => select(i)}
            >
              <span className="small-tab__pill">
                <Icon name={item.icon} size="16px" />
                <span>{item.label}</span>
              </span>
            </button>
          );
        })}
      </div>
      {items.map((item, i) => (
        <div
          key={item.label}
          role="tabpanel"
          id={`${baseId}-panel-${i}`}
          aria-labelledby={`${baseId}-tab-${i}`}
          // APG Tabs: el panel entra en el orden de tabulación porque su primer contenido no es enfocable
          tabIndex={0}
          hidden={i !== current}
          className="small-tab__panel"
        >
          {item.content}
        </div>
      ))}
    </div>
  );
}
