import { useId, type InputHTMLAttributes, type Ref } from 'react';
import { Icon } from '../Icon/Icon';
import './TextField.css';

export interface TextFieldProps extends Omit<InputHTMLAttributes<HTMLInputElement>, 'size'> {
  /** Propiedad `Label` de Figma: nombre visible y permanente del campo. */
  label: string;
  /** Propiedad `Placeholder` de Figma: solo un ejemplo de formato. Nunca sustituye a la etiqueta. */
  placeholder?: string;
  /** Propiedad `Help text` de Figma: instrucciones o, con `invalid`, el mensaje de error. */
  helpText?: string;
  /** Propiedad `With help text` de Figma. Con `invalid` el mensaje se muestra siempre. */
  withHelpText?: 'Yes' | 'No';
  /** Propiedad `Size` de Figma: S (40px) o M (48px, recomendada). */
  size?: 'S' | 'M';
  /**
   * Estado `Error` de Figma: añade `aria-invalid`, el borde de 2px, Icon / Error y el mensaje de `helpText`.
   * Los demás estados no son props: Focus es `:focus-visible`, Completed es tener valor y Disable es `disabled`.
   */
  invalid?: boolean;
  ref?: Ref<HTMLInputElement>;
}

/**
 * Campo de texto de una línea con etiqueta visible, ayuda opcional y error accesible.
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
  const showHelp = Boolean(helpText) && (withHelpText === 'Yes' || invalid);

  if (import.meta.env.DEV && invalid && !helpText) {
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
        aria-invalid={invalid || undefined}
        aria-describedby={[showHelp && helpId, describedBy].filter(Boolean).join(' ') || undefined}
        {...rest}
      />
      {showHelp && (
        <p id={helpId} className="text-field__help">
          <Icon name={invalid ? 'Error' : 'Info'} size="16px" className="text-field__help-icon" />
          <span>{helpText}</span>
        </p>
      )}
    </div>
  );
}
