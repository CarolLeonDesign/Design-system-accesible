import type { HTMLAttributes, ReactNode } from 'react';
import { Button } from '../Button/Button';
import { Icon, type IconName } from '../Icon/Icon';
import './Notification.css';

type NotificationType = 'Info' | 'Warning' | 'Error' | 'Success';

export interface NotificationProps extends Omit<HTMLAttributes<HTMLDivElement>, 'role'> {
  /** Propiedad `Type` de Figma: variante semántica. */
  type?: NotificationType;
  /** Propiedad `Dismissible` de Figma: `Yes` añade el botón de cierre. */
  dismissible?: 'Yes' | 'No';
  /** Mensaje: breve (1 o 2 líneas) y accionable. */
  children: ReactNode;
  /** Se llama al pulsar el botón de cierre. Quien la usa debe quitarla y llevar el foco al elemento anterior o posterior. */
  onDismiss?: () => void;
  /** Nombre accesible del botón de cierre. Mejor si dice qué se cierra: «Cerrar aviso de butacas no contiguas». */
  dismissLabel?: string;
}

const ICONS: Record<NotificationType, IconName> = { Info: 'Info', Warning: 'Warning', Error: 'Error', Success: 'Check' };
/** Prefijo oculto: el tipo no depende solo del color ni del icono (WCAG 1.4.1). */
const PREFIX: Record<NotificationType, string> = {
  Info: 'Información:',
  Warning: 'Aviso:',
  Error: 'Error:',
  Success: 'Éxito:',
};

/**
 * Mensaje del sistema que no interrumpe el flujo. Error usa `role="alert"` (interrumpe al lector);
 * Info, Warning y Success usan `role="status"` (se anuncian al terminar la lectura actual).
 * Al aparecer no mueve el foco.
 *
 * @alias Alert, Toast, Banner, Snackbar, Callout, Aviso
 */
export function Notification({
  type = 'Info',
  dismissible = 'No',
  children,
  onDismiss,
  dismissLabel = 'Cerrar notificación',
  className,
  ...rest
}: NotificationProps) {
  return (
    <div
      role={type === 'Error' ? 'alert' : 'status'}
      className={['notification', `notification--${type.toLowerCase()}`, className].filter(Boolean).join(' ')}
      {...rest}
    >
      <div className="notification__content">
        <Icon name={ICONS[type]} size="24px" className="notification__icon" />
        <p className="notification__message">
          <span className="sr-only">{PREFIX[type]} </span>
          {children}
        </p>
      </div>
      {dismissible === 'Yes' && (
        <Button
          variant="Ghost"
          size="S"
          type="Icon"
          icon="Close"
          aria-label={dismissLabel}
          onClick={onDismiss}
          className="notification__dismiss"
        />
      )}
    </div>
  );
}
