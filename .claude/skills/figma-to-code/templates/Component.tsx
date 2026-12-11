// Plantilla: copia en src/components/<Nombre>/<Nombre>.tsx y sustituye <Nombre>.
// Props con los nombres y valores literales de Figma; el estado NO es prop.
import type { HTMLAttributes, ReactNode } from 'react';
import './<Nombre>.css';

export interface <Nombre>Props extends HTMLAttributes<HTMLElement> {
  /** Propiedad `Size` de Figma. */
  size?: 'S' | 'M' | 'L';
  /** Propiedad `Background` de Figma: la superficie sobre la que va. */
  background?: 'On light' | 'On dark';
  children?: ReactNode;
}

/**
 * Qué es y cuándo se usa (la misma frase que la descripción de la ficha de Figma).
 * Patrón APG: <Patrón> (ver <Nombre>.a11y.ts). Resume aquí el teclado.
 */
export function <Nombre>({ size = 'M', background = 'On light', className, children, ...rest }: <Nombre>Props) {
  // Aviso en desarrollo si falta el nombre accesible (cuando el contrato lo exija).
  if (import.meta.env.DEV && !children && !rest['aria-label'] && !rest['aria-labelledby']) {
    console.warn('<Nombre>: necesita un nombre accesible (texto visible, aria-label o aria-labelledby).');
  }

  const classes = ['<nombre>', `<nombre>--size-${size.toLowerCase()}`, background === 'On dark' && '<nombre>--on-dark', className]
    .filter(Boolean)
    .join(' ');

  // Elemento nativo primero (button, a, input, fieldset…). Roles y atributos: los del contrato.
  return (
    <div className={classes} {...rest}>
      {children}
    </div>
  );
}
