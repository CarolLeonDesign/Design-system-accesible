import './Availability.css';

export interface AvailabilityProps {
  /** Propiedad `Type` de Figma: `Low` (círculo, poca disponibilidad) o `Moderate` (triángulo equilátero, disponibilidad moderada). */
  type: 'Low' | 'Moderate';
  /**
   * Texto para lectores de pantalla. Por defecto la forma es decorativa (`aria-hidden`):
   * la disponibilidad se anuncia en el nombre accesible del selector y en la leyenda visible.
   */
  label?: string;
  className?: string;
}

/**
 * Indicador de disponibilidad de una función (subcomponente de DateHourSelector).
 * La forma, y no solo el color, distingue los dos niveles (WCAG 1.4.1).
 */
export function Availability({ type, label, className }: AvailabilityProps) {
  const a11y = label ? { role: 'img', 'aria-label': label } : { 'aria-hidden': true as const };
  return (
    <svg
      viewBox="0 0 10 10"
      focusable="false"
      className={['availability', `availability--${type.toLowerCase()}`, className].filter(Boolean).join(' ')}
      {...a11y}
    >
      {type === 'Low' ? (
        <circle className="availability__shape" cx="5" cy="5" r="4" />
      ) : (
        // Geometría de Figma: triángulo equilátero de 8,66 × 7,5 arriba del cuadro de 10 × 10
        <polygon className="availability__shape" points="5,0 9.33,7.5 0.67,7.5" />
      )}
    </svg>
  );
}

/**
 * Leyenda visible de los indicadores de disponibilidad. La documentación de DateHourSelector
 * pide mostrarla siempre que se use el indicador: sin ella, las formas no comunican nada.
 */
export function AvailabilityLegend({ className }: { className?: string }) {
  return (
    // role="list": Safari deja de anunciar la lista cuando se le quitan las viñetas
    <ul className={['availability-legend', className].filter(Boolean).join(' ')} role="list" aria-label="Leyenda de disponibilidad">
      <li className="availability-legend__item"><Availability type="Low" /> Poca disponibilidad</li>
      <li className="availability-legend__item"><Availability type="Moderate" /> Disponibilidad moderada</li>
    </ul>
  );
}
