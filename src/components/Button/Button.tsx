import type { ButtonHTMLAttributes, ReactNode } from 'react';
import './Button.css';

export interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  /** Estilo visual del botón */
  variant?: 'primary' | 'secondary' | 'ghost' | 'danger';
  /** Tamaño. Todos miden al menos 24×24px (WCAG 2.5.8); `md` y `lg` llegan a 44px. */
  size?: 'sm' | 'md' | 'lg';
  /** Ocupa todo el ancho disponible */
  fullWidth?: boolean;
  /** Texto o contenido del botón */
  children: ReactNode;
}

/**
 * Botón para acciones. Usa un `<button>` nativo, así que funciona con teclado
 * (Tab, Enter y Espacio) y con lectores de pantalla sin trabajo extra.
 * Para navegar a otra página usa un enlace, no un botón.
 */
export function Button({
  variant = 'primary',
  size = 'md',
  fullWidth = false,
  type = 'button',
  className,
  children,
  ...rest
}: ButtonProps) {
  const classes = [
    'ds-button',
    `ds-button--${variant}`,
    `ds-button--${size}`,
    fullWidth && 'ds-button--full',
    className,
  ]
    .filter(Boolean)
    .join(' ');

  return (
    <button type={type} className={classes} {...rest}>
      {children}
    </button>
  );
}
