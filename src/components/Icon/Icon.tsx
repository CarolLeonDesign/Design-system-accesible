import type { SVGAttributes } from 'react';
import { icons, type IconName, type IconPath } from './icons';
import './Icon.css';

export type { IconName } from './icons';

export interface IconProps extends Omit<SVGAttributes<SVGSVGElement>, 'name'> {
  /** Nombre del icono en Figma, sin el prefijo «Icon / » (por ejemplo, `Gift` para «Icon / Gift»). */
  name: IconName;
  /** Tamaño, con los mismos valores que la propiedad `Size` de Figma. */
  size?: '16px' | '24px' | '32px' | '40px';
  /**
   * Texto alternativo. Solo si el icono transmite información por sí mismo:
   * entonces se anuncia como imagen. Sin `label`, el icono es decorativo y se oculta a los lectores de pantalla.
   */
  label?: string;
}

/**
 * Icono del sistema, exportado de Figma («Icon / …»).
 * Hereda el color del texto (`currentColor`); por defecto usa `Icon/default`.
 */
export function Icon({ name, size = '24px', label, className, ...rest }: IconProps) {
  const paths: readonly IconPath[] = icons[name];
  const a11y = label ? { role: 'img', 'aria-label': label } : { 'aria-hidden': true as const };
  return (
    <svg
      viewBox="0 0 24 24"
      focusable="false"
      className={['icon', `icon--${size}`, className].filter(Boolean).join(' ')}
      {...a11y}
      {...rest}
    >
      {paths.map((p, i) => (
        <path key={i} d={p.d} fill="currentColor" {...(p.evenOdd ? { fillRule: 'evenodd', clipRule: 'evenodd' } : {})} />
      ))}
    </svg>
  );
}
