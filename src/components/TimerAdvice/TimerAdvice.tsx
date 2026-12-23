import { useEffect, useRef, useState, type HTMLAttributes } from 'react';
import { Button } from '../Button/Button';
import { Icon } from '../Icon/Icon';
import './TimerAdvice.css';

export interface TimerAdviceProps extends Omit<HTMLAttributes<HTMLDivElement>, 'role' | 'children'> {
  /** Segundos que quedan para completar la compra. El componente solo lo muestra: la cuenta atrás la lleva quien lo usa. */
  timeLeft: number;
  /** Se llama al pulsar «10 min». Quien lo usa suma 10 minutos a `timeLeft`. */
  onExtend?: () => void;
}

const pad = (n: number) => String(n).padStart(2, '0');
const plural = (n: number, one: string, many: string) => `${n} ${n === 1 ? one : many}`;

/** «09:54» para la vista; «9 minutos 54 segundos» para los lectores de pantalla, sin ambigüedad. */
function formatTime(seconds: number) {
  const s = Math.max(0, Math.floor(seconds));
  const m = Math.floor(s / 60);
  const r = s % 60;
  const spoken = [m > 0 && plural(m, 'minuto', 'minutos'), (r > 0 || m === 0) && plural(r, 'segundo', 'segundos')]
    .filter(Boolean)
    .join(' ');
  return { visible: `${pad(m)}:${pad(r)}`, spoken };
}

type Announcement = { role: 'status' | 'alert'; text: string };

/** Hitos que se anuncian, de menos a más urgente. Solo interrumpen (alert) los 20 s y el final. */
const MILESTONES: (Announcement & { at: number })[] = [
  { at: 300, role: 'status', text: 'Quedan 5 minutos para completar la compra.' },
  { at: 60, role: 'status', text: 'Queda 1 minuto para completar la compra. Puedes añadir 10 minutos.' },
  { at: 20, role: 'alert', text: 'Quedan 20 segundos. Añade 10 minutos para no perder tus butacas.' },
  { at: 0, role: 'alert', text: 'Se ha acabado el tiempo para completar la compra.' },
];

/**
 * Aviso del tiempo que queda para completar la compra, con un botón para ampliarlo (WCAG 2.2.1).
 * El mensaje es `role="timer"`, que no anuncia cada segundo. Los hitos, la ampliación y el final se anuncian en
 * regiones vivas aparte, sin mover el foco.
 *
 * @alias Timer, Countdown, Temporizador, Cuenta atrás
 */
export function TimerAdvice({ timeLeft, onExtend, className, ...rest }: TimerAdviceProps) {
  const { visible, spoken } = formatTime(timeLeft);
  const [announcement, setAnnouncement] = useState<Announcement | null>(null);
  const previous = useRef(timeLeft);

  useEffect(() => {
    const before = previous.current;
    previous.current = timeLeft;
    // Si la cuenta salta varios hitos de golpe (pestaña en segundo plano), solo cuenta el más urgente.
    const crossed = MILESTONES.filter((m) => before > m.at && timeLeft <= m.at).at(-1);
    const next: Announcement | undefined =
      timeLeft > before ? { role: 'status', text: `Tiempo ampliado. Quedan ${formatTime(timeLeft).spoken}.` } : crossed;
    // Sincroniza el anuncio con el cambio de la cuenta atrás; el nuevo sustituye al anterior.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    if (next) setAnnouncement({ role: next.role, text: next.text });
  }, [timeLeft]);

  return (
    <div className={['timer-advice', className].filter(Boolean).join(' ')} {...rest}>
      <div className="timer-advice__message">
        <Icon name="Timer" size="24px" className="timer-advice__icon" />
        <p role="timer" className="timer-advice__text">
          <span aria-hidden="true">Tiempo para completar la compra: {visible}</span>
          <span className="sr-only">Tiempo para completar la compra, {spoken}</span>
        </p>
      </div>
      <Button
        variant="Secondary"
        size="S"
        type="Icon + text"
        icon="Refresh"
        aria-label="Añadir 10 min al tiempo de compra"
        onClick={onExtend}
      >
        10 min
      </Button>
      {/* Las regiones vivas existen desde el principio: así los lectores anuncian lo que se escribe en ellas */}
      <div role="status" className="sr-only">{announcement?.role === 'status' ? announcement.text : ''}</div>
      <div role="alert" className="sr-only">{announcement?.role === 'alert' ? announcement.text : ''}</div>
    </div>
  );
}
