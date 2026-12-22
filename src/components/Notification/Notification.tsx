import { useEffect, useState, type HTMLAttributes, type ReactNode } from 'react';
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
/** Espera antes de escribir el mensaje en la región viva, para que se anuncie al aparecer. */
const ANNOUNCE_DELAY = 100;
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
  // Los lectores de pantalla (VoiceOver) no anuncian una región viva que aparece ya con su texto:
  // la región se monta vacía y el mensaje se escribe un instante después.
  const [announced, setAnnounced] = useState(false);
  useEffect(() => {
    const id = setTimeout(() => setAnnounced(true), ANNOUNCE_DELAY);
    return () => clearTimeout(id);
  }, []);

  if (import.meta.env.DEV && dismissible === 'Yes' && !onDismiss) {
    console.warn('Notification: con dismissible="Yes" hace falta onDismiss; sin él el botón de cierre no hace nada.');
  }

  return (
    <div
      className={['notification', `notification--${type.toLowerCase()}`, className].filter(Boolean).join(' ')}
      {...rest}
    >
      {/* Lo que se ve; el lector lo recibe por la región viva de abajo, no por aquí. */}
      <div className="notification__content" aria-hidden="true">
        <Icon name={ICONS[type]} size="24px" className="notification__icon" />
        <p className="notification__message">{children}</p>
      </div>
      <div className="sr-only" role={type === 'Error' ? 'alert' : 'status'}>
        {announced && (
          <>
            {PREFIX[type]} {children}
          </>
        )}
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
