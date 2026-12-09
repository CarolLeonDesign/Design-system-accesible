import { Icon } from '../Icon/Icon';
import './SeatsTypes.css';

export type SeatsTypesType =
  | 'Price A'
  | 'Price B'
  | 'Price C'
  | 'Price D'
  | 'Selected'
  | 'Unavailable'
  | 'Low Vision';

export interface SeatsTypesProps {
  /** Propiedad `Type` de Figma. */
  type: SeatsTypesType;
  /**
   * Texto para lectores de pantalla (por ejemplo «Tarifa A»). Sin `label` el icono es decorativo:
   * úsalo así cuando el texto de al lado ya lo dice (leyenda del plano).
   */
  label?: string;
  className?: string;
}

/**
 * Icono de 20px que identifica la tarifa (A–D) o el estado de una butaca.
 * La letra o el icono acompañan siempre al color (WCAG 1.4.1).
 */
export function SeatsTypes({ type, label, className }: SeatsTypesProps) {
  const letter = type.startsWith('Price ') ? type.slice(-1) : null;
  const a11y = label ? { role: 'img', 'aria-label': label } : { 'aria-hidden': true as const };
  return (
    <span
      className={['seats-types', `seats-types--${type.toLowerCase().replace(' ', '-')}`, className].filter(Boolean).join(' ')}
      {...a11y}
    >
      {letter && <span className="seats-types__letter">{letter}</span>}
      {type === 'Selected' && <Icon name="Check" size="16px" className="seats-types__icon" />}
    </span>
  );
}
