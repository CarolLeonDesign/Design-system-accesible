import { useEffect, useState } from 'react';
import preview from '../../../.storybook/preview';
import { figmaDesign } from '../../../.storybook/figma';
import { soloEnTests } from '../../../.storybook/play';
import { expect, fn } from 'storybook/test';
import { TimerAdvice } from './TimerAdvice';
import '../Notification/Notification.stories.css';
import { withScreenReader } from '../../test/screenReader';

const meta = preview.meta({
  parameters: { design: figmaDesign('116:22386') },
  component: TimerAdvice,
  decorators: [(Story) => <div className="notification-stories__frame"><Story /></div>],
  args: { onExtend: fn() },
});

/** Cuenta atrás en curso: 09:54. El lector lee «9 minutos 54 segundos», no «cero nueve dos puntos…». */
export const CuentaAtras = meta.story({
  name: 'Cuenta atrás en curso',
  args: { timeLeft: 594 },
  play: async ({ canvas }) => {
    await expect(canvas.getByRole('timer')).toHaveTextContent('Tiempo para completar la compra, 9 minutos 54 segundos');
    await expect(canvas.getByRole('button', { name: 'Añadir 10 min al tiempo de compra' })).toBeVisible();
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

function LiveTimer({ from = 62 }: { from?: number }) {
  const [timeLeft, setTimeLeft] = useState(from);
  useEffect(() => {
    const id = setInterval(() => setTimeLeft((t) => Math.max(0, t - 1)), 1000);
    return () => clearInterval(id);
  }, []);
  return <TimerAdvice timeLeft={timeLeft} onExtend={() => setTimeLeft((t) => t + 600)} />;
}

const EXTEND = 'Añadir 10 min al tiempo de compra';

/** Cuenta atrás real: al llegar a 1 minuto se anuncia sin interrumpir. «10 min» suma 10 minutos y lo anuncia. */
export const Interactivo = meta.story({
  render: () => <LiveTimer />,
  play: soloEnTests((ctx) =>
    withScreenReader(ctx, async (sr, { canvas, userEvent }) => {
      await expect(canvas.getByRole('timer')).toHaveTextContent('1 minuto');
      // El tiempo se lee en palabras y no se anuncia cada segundo
      await sr.expectSpoken('timer');
      await sr.next();
      await sr.expectSpoken('Tiempo para completar la compra,');
      await sr.next();
      await sr.expectSpoken(/^1 minuto \d+ segundos?$/);
      await sr.nextUntil(`button, ${EXTEND}`);
      await sr.waitForSpoken('polite: Queda 1 minuto para completar la compra. Puedes añadir 10 minutos.', 4000);
      await sr.expectNeverSpoken(/(polite|assertive): Tiempo para completar/);
      await userEvent.click(canvas.getByRole('button', { name: EXTEND }));
      // Según el segundo en que se pulse, quedan 10 u 11 minutos
      await expect(canvas.getByRole('timer')).toHaveTextContent(/1[01] minutos/);
      await sr.waitForSpoken(/polite: Tiempo ampliado\. Quedan 1[01] minutos/, 4000);
      await expect(canvas.queryByText(/^Queda 1 minuto/)).toBeNull();
    })),
});

function Jumps() {
  const [timeLeft, setTimeLeft] = useState(400);
  return (
    <>
      <TimerAdvice timeLeft={timeLeft} onExtend={() => setTimeLeft((t) => t + 600)} />
      <button type="button" onClick={() => setTimeLeft(15)}>Simular: quedan 15 segundos</button>
      <button type="button" onClick={() => setTimeLeft(0)}>Simular: fin del tiempo</button>
    </>
  );
}

/** Avisos urgentes: si la cuenta salta varios hitos, solo se anuncia el más urgente; al llegar a 00:00, el final. */
export const AvisosUrgentes = meta.story({
  name: 'Avisos urgentes',
  render: () => <Jumps />,
  play: soloEnTests((ctx) =>
    withScreenReader(ctx, async (sr, { canvas, userEvent }) => {
      await userEvent.click(canvas.getByRole('button', { name: 'Simular: quedan 15 segundos' }));
      await sr.waitForSpoken('assertive: Quedan 20 segundos. Añade 10 minutos para no perder tus butacas.', 4000);
      await sr.expectNeverSpoken(/Quedan 5 minutos|Queda 1 minuto/);
      await userEvent.click(canvas.getByRole('button', { name: 'Simular: fin del tiempo' }));
      await sr.waitForSpoken('assertive: Se ha acabado el tiempo para completar la compra.', 4000);
    })),
});

/** Teclado (ver TimerAdvice.a11y.ts): «10 min» es la única parada; Enter y Espacio amplían y el foco no se mueve. */
export const Teclado = meta.story({
  args: { timeLeft: 80 },
  render: () => (
    <>
      <LiveTimer from={80} />
      <button type="button">Continuar</button>
    </>
  ),
  play: soloEnTests((ctx) =>
    withScreenReader(ctx, async (sr, { canvas, userEvent, step }) => {
      const extend = canvas.getByRole('button', { name: EXTEND });
      await step('Tab: entra en «10 min»', async () => {
        await userEvent.tab();
        await expect(extend).toHaveFocus();
        await sr.expectSpoken(`button, ${EXTEND}`);
      });
      await step('Enter: amplía y el foco se queda', async () => {
        await userEvent.keyboard('{Enter}');
        await expect(extend).toHaveFocus();
        await expect(canvas.getByRole('timer')).toHaveTextContent('11 minutos');
        await sr.waitForSpoken(/polite: Tiempo ampliado\. Quedan 11 minutos/, 4000);
      });
      await step('Espacio: amplía otros 10 minutos', async () => {
        await userEvent.keyboard(' ');
        await expect(extend).toHaveFocus();
        await expect(canvas.getByRole('timer')).toHaveTextContent('21 minutos');
      });
      await step('Tab: sale a lo siguiente', async () => {
        await userEvent.tab();
        await expect(canvas.getByRole('button', { name: 'Continuar' })).toHaveFocus();
      });
      await step('Mayús + Tab: vuelve a «10 min»', async () => {
        await userEvent.tab({ shift: true });
        await expect(extend).toHaveFocus();
      });
    })),
});
