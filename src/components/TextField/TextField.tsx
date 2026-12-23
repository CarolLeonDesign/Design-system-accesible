import { useId, type InputHTMLAttributes, type Ref } from 'react';
import { Icon } from '../Icon/Icon';
import './TextField.css';

interface TextFieldBaseProps extends Omit<InputHTMLAttributes<HTMLInputElement>, 'size'> {
  /** Propiedad `Label` de Figma: nombre visible y permanente del campo. */
  label: string;
  /** Propiedad `Placeholder` de Figma: solo un ejemplo de formato. Nunca sustituye a la etiqueta. */
  placeholder?: string;
  /** Propiedad `With help text` de Figma. Con `invalid` el mensaje se muestra siempre. */
  withHelpText?: 'Yes' | 'No';
  /** Propiedad `Size` de Figma: S (40px) o M (48px, recomendada). */
  size?: 'S' | 'M';
  /** Propiedad `Help text` de Figma: instrucciones o, con `invalid`, el mensaje de error (entonces es obligatorio). */
  helpText?: string;
  /**
   * Estado `Error` de Figma: añade `aria-invalid`, el borde de 2px, Icon / Error y el mensaje de `helpText`.
   * Los demás estados no son props: Focus es `:focus-visible`, Completed es tener valor y Disable es `disabled`.
   */
  invalid?: boolean;
  ref?: Ref<HTMLInputElement>;
}

/** Un error siempre lleva mensaje (WCAG 3.3.1): con `invalid`, TypeScript exige `helpText`. */
export type TextFieldProps = TextFieldBaseProps & ({ invalid?: false } | { helpText: string });

/** Texto de reserva de un error sin mensaje. El mensaje bueno explica cómo corregirlo. */
const FALLBACK_ERROR = 'Revisa este campo.';

/**
 * Campo de texto de una línea con etiqueta visible, ayuda opcional y error accesible.
 * El componente no anuncia ni mueve el foco: si al enviar hay errores, el formulario lleva el foco al primer campo
 * erróneo (`ref`). En los campos obligatorios, dilo en `label` («Email (obligatorio)») y pasa `required`;
 * en los datos personales, pasa `autoComplete`.
 *
 * @alias Input, TextInput, Campo de texto, FormField
 */
export function TextField({
  label,
  helpText,
  withHelpText = 'Yes',
  size = 'M',
  invalid = false,
  id,
  className,
  placeholder,
  disabled,
  ref,
  'aria-describedby': describedBy,
  ...rest
}: TextFieldProps) {
  const autoId = useId();
  const inputId = id ?? `text-field-${autoId}`;
  const helpId = `${inputId}-ayuda`;
  const hasText = Boolean(helpText?.trim());
  // Un error nunca se queda sin texto (WCAG 3.3.1): si llega vacío, se muestra uno de reserva
  const message = hasText ? helpText : invalid ? FALLBACK_ERROR : undefined;
  const showHelp = Boolean(message) && (withHelpText === 'Yes' || invalid);

  if (import.meta.env.DEV && invalid && !hasText) {
    console.warn('TextField: un campo con error necesita un mensaje en helpText que explique cómo corregirlo.');
  }

  return (
    <div
      className={[
        'text-field',
        `text-field--size-${size.toLowerCase()}`,
        invalid && 'text-field--invalid',
        disabled && 'text-field--disabled',
        className,
      ]
        .filter(Boolean)
        .join(' ')}
    >
      <label htmlFor={inputId} className="text-field__label">{label}</label>
      <input
        ref={ref}
        id={inputId}
        className="text-field__input"
        // Un espacio permite saber con CSS si el campo tiene valor (estado Completed)
        placeholder={placeholder ?? ' '}
        disabled={disabled}
        {...rest}
        // Después de rest: el estado y la ayuda los fija el componente
        aria-invalid={invalid || undefined}
        aria-describedby={[showHelp && helpId, describedBy].filter(Boolean).join(' ') || undefined}
      />
      {showHelp && (
        <p id={helpId} className="text-field__help">
          <Icon name={invalid ? 'Error' : 'Info'} size="16px" className="text-field__help-icon" />
          <span>{message}</span>
        </p>
      )}
    </div>
  );
}
