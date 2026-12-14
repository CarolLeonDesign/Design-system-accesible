import { useEffect, useState } from 'react';
import preview from '../../../.storybook/preview';
import { expect, fn } from 'storybook/test';
import { TimerAdvice } from './TimerAdvice';
import '../Notification/Notification.stories.css';

const meta = preview.meta({
  component: TimerAdvice,
  decorators: [(Story) => <div className="notification-stories__frame"><Story /></div>],
  args: { onExtend: fn() },
});

/** Cuenta atrás en curso: 09:54. El lector lee «9 minutos 54 segundos», no «cero nueve dos puntos…». */
export const CuentaAtras = meta.story({
  name: 'Cuenta atrás en curso',
  args: { timeLeft: 594 },
  play: async ({ canvas, userEvent, args }) => {
    await expect(canvas.getByRole('timer')).toHaveTextContent('Tiempo para completar la compra, 9 minutos 54 segundos');
    await userEvent.click(canvas.getByRole('button', { name: 'Añadir 10 min al tiempo de compra' }));
    await expect(args.onExtend).toHaveBeenCalledTimes(1);
  },
});

/** Últimos minutos: mismo componente; el aviso se refuerza con un anuncio, no solo con el valor. */
export const UltimosMinutos = meta.story({
  name: 'Últimos minutos',
  args: { timeLeft: 59 },
});

/** Estados del botón «10 min» (Button / Secondary · S): hover. */
export const BotonHover = meta.story({
  name: 'Botón · Hover',
  args: { timeLeft: 594 },
  parameters: { pseudo: { hover: true } },
});

/** Estados del botón «10 min»: foco con el doble anillo. */
export const BotonFocus = meta.story({
  name: 'Botón · Focus',
  args: { timeLeft: 594 },
  parameters: { pseudo: { focusVisible: true } },
});

function LiveTimer() {
  const [timeLeft, setTimeLeft] = useState(62);
  useEffect(() => {
    const id = setInterval(() => setTimeLeft((t) => Math.max(0, t - 1)), 1000);
    return () => clearInterval(id);
  }, []);
  return <TimerAdvice timeLeft={timeLeft} onExtend={() => setTimeLeft((t) => t + 600)} />;
}

/** Cuenta atrás real: al bajar de 1 minuto se anuncia con `role="alert"`. «10 min» suma 10 minutos. */
export const Interactivo = meta.story({
  render: () => <LiveTimer />,
  play: async ({ canvas, userEvent }) => {
    await expect(canvas.getByRole('timer')).toHaveTextContent('1 minuto');
    await userEvent.click(canvas.getByRole('button', { name: 'Añadir 10 min al tiempo de compra' }));
    await expect(canvas.getByRole('timer')).toHaveTextContent('11 minutos');
  },
});
