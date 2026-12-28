import type { AnchorHTMLAttributes, ButtonHTMLAttributes, ReactNode, Ref } from 'react';
import { Icon, type IconName } from '../Icon/Icon';
import './Button.css';

export interface ButtonProps extends Omit<ButtonHTMLAttributes<HTMLButtonElement>, 'type'> {
  /** Jerarquía, como los componentes de Figma `Button / Primary`, `Button / Secondary` y `Button / Ghost`. */
  variant?: 'Primary' | 'Secondary' | 'Ghost';
  /** Propiedad `Size` de Figma: L (48px de alto), M (40px) o S (32px). */
  size?: 'L' | 'M' | 'S';
  /**
   * Propiedad `Background` de Figma: la superficie sobre la que va el botón.
   * Solo cambia Secondary y Ghost; Primary es igual en los dos fondos.
   */
  background?: 'On light' | 'On dark';
  /**
   * Propiedad `Type` de Figma: solo texto, icono a la izquierda + texto, o solo icono.
   * Con `Icon` es obligatorio `aria-label`, porque no hay texto visible.
   */
  type?: 'Text' | 'Icon + text' | 'Icon';
  /** Icono para `Icon + text` e `Icon` (propiedades `Icon normal` / `Icon small` de Figma). */
  icon?: IconName;
  /** Atributo `type` del `<button>` nativo. Se llama así porque `type` es la propiedad `Type` de Figma. */
  htmlType?: 'button' | 'submit' | 'reset';
  /**
   * Destino, si navega a otra URL: se pinta un `<a href>` con el aspecto del botón (rol `link`, se activa solo con Enter).
   * Un enlace no se deshabilita: con `disabled` se ignora y queda un `<button>` deshabilitado.
   */
  href?: string;
  /** Texto del botón. Corto y que indique la acción. */
  children?: ReactNode;
  /** Referencia al `<button>`, por ejemplo para devolverle el foco. */
  ref?: Ref<HTMLButtonElement>;
}

/**
 * Botón para acciones en la misma pantalla. Usa un `<button>` nativo: se alcanza con Tab y
 * se activa con Enter y con Espacio. Para navegar a otra URL pasa `href`: se usa un `<a>` con el mismo aspecto.
 *
 * El estado (`State` en Figma: Hover, Focus, Active, Disable) no es una prop:
 * lo da el propio navegador con `:hover`, `:focus-visible`, `:active` y `disabled`.
 *
 * @alias Botón, CTA
 */
export function Button({
  variant = 'Primary',
  size = 'L',
  background = 'On light',
  type = 'Text',
  icon = 'Left',
  htmlType = 'button',
  href,
  className,
  children,
  ...rest
}: ButtonProps) {
  if (import.meta.env.DEV && type === 'Icon' && !rest['aria-label'] && !rest['aria-labelledby']) {
    console.warn('Button: un botón con type="Icon" necesita aria-label, porque no tiene texto visible.');
  }

  const classes = [
    'button',
    `button--${variant.toLowerCase()}`,
    `button--size-${size.toLowerCase()}`,
    variant !== 'Primary' && background === 'On dark' && 'button--on-dark',
    type === 'Icon' && 'button--icon-only',
    className,
  ]
    .filter(Boolean)
    .join(' ');

  const content = (
    <>
      {type !== 'Text' && <Icon name={icon} size={size === 'S' ? '16px' : '24px'} className="button__icon" />}
      {type !== 'Icon' && <span className="button__label">{children}</span>}
    </>
  );

  if (href !== undefined && !rest.disabled) {
    return (
      <a href={href} className={classes} {...(rest as AnchorHTMLAttributes<HTMLAnchorElement>)}>
        {content}
      </a>
    );
  }

  return (
    <button type={htmlType} className={classes} {...rest}>
      {content}
    </button>
  );
}
