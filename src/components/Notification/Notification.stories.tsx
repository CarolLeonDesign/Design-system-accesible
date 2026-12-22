import { useRef, useState } from 'react';
import preview from '../../../.storybook/preview';
import { figmaDesign } from '../../../.storybook/figma';
import { soloEnTests } from '../../../.storybook/play';
import { expect, fn } from 'storybook/test';
import { Notification } from './Notification';
import { Button } from '../Button/Button';
import './Notification.stories.css';
import { withScreenReader } from '../../test/screenReader';

const meta = preview.meta({
  parameters: { design: figmaDesign('116:22238') },
  component: Notification,
  decorators: [(Story) => <div className="notification-stories__frame"><Story /></div>],
  args: { onDismiss: fn() },
});

/** Información general o avisos neutros. `role="status"`. */
export const Info = meta.story({
  args: { type: 'Info', children: 'Puedes cambiar tus butacas hasta que confirmes la compra.' },
  play: async ({ canvas }) => {
    await expect(await canvas.findByText(/Información: Puedes cambiar tus butacas/)).toBeInTheDocument();
  },
});

/** Advertencias preventivas. */
export const Warning = meta.story({
  args: { type: 'Warning', children: 'Las butacas seleccionadas no son contiguas.' },
});

/** Errores críticos. `role="alert"`: interrumpe al lector de pantalla. */
export const ErrorState = meta.story({
  name: 'Error',
  args: { type: 'Error', children: 'No se ha podido completar el pago. Revisa los datos de la tarjeta.' },
  play: async ({ canvas }) => {
    await expect(await canvas.findByText(/Error: No se ha podido completar el pago/)).toBeInTheDocument();
    await expect(canvas.getByRole('alert')).toHaveTextContent('Error: No se ha podido completar el pago');
  },
});

/** Confirmación positiva. */
export const Success = meta.story({
  args: { type: 'Success', children: 'Código promocional aplicado.' },
});

function KeyboardDemo() {
  const [open, setOpen] = useState({ butacas: true, codigo: true });
  const second = useRef<HTMLDivElement>(null);
  const after = useRef<HTMLButtonElement>(null);
  return (
    <div className="notification-stories__stack">
      {open.butacas && (
        <Notification
          type="Warning"
          dismissible="Yes"
          dismissLabel="Cerrar aviso de butacas no contiguas"
          onDismiss={() => {
            setOpen((o) => ({ ...o, butacas: false }));
            second.current?.querySelector('button')?.focus();
          }}
        >
          Las butacas seleccionadas no son contiguas.
        </Notification>
      )}
      {open.codigo && (
        <div ref={second} className="notification-stories__item">
          <Notification
            type="Success"
            dismissible="Yes"
            dismissLabel="Cerrar aviso de código promocional"
            onDismiss={() => {
              setOpen((o) => ({ ...o, codigo: false }));
              after.current?.focus();
            }}
          >
            Código promocional aplicado.
          </Notification>
        </div>
      )}
      <Button ref={after} variant="Primary">Continuar</Button>
    </div>
  );
}

/** Teclado: Tab recorre los botones de cierre; Enter y Espacio cierran y el foco pasa al siguiente. */
export const Teclado = meta.story({
  render: () => <KeyboardDemo />,
  play: soloEnTests((ctx) =>
    withScreenReader(ctx, async (sr, { canvas, userEvent }) => {
      const first = canvas.getByRole('button', { name: 'Cerrar aviso de butacas no contiguas' });
      const second = canvas.getByRole('button', { name: 'Cerrar aviso de código promocional' });
      await userEvent.tab();
      await expect(first).toHaveFocus();
      await sr.expectSpoken('button, Cerrar aviso de butacas no contiguas');
      await userEvent.tab();
      await expect(second).toHaveFocus();
      await sr.expectSpoken('button, Cerrar aviso de código promocional');
      await userEvent.tab({ shift: true });
      await expect(first).toHaveFocus();
      await userEvent.keyboard('{Enter}');
      await expect(first).not.toBeInTheDocument();
      await expect(second).toHaveFocus();
      await userEvent.keyboard(' ');
      await expect(second).not.toBeInTheDocument();
      await expect(canvas.getByRole('button', { name: 'Continuar' })).toHaveFocus();
      await sr.waitForSpoken('button, Continuar');
    })),
});

/** `Dismissible=Yes`: botón de cierre Ghost · Icon · S, con nombre accesible. */
export const Descartable = meta.story({
  args: { type: 'Warning', dismissible: 'Yes', dismissLabel: 'Cerrar aviso de butacas no contiguas', children: 'Las butacas seleccionadas no son contiguas.' },
  play: async ({ canvas, userEvent, args }) => {
    await userEvent.click(canvas.getByRole('button', { name: 'Cerrar aviso de butacas no contiguas' }));
    await expect(args.onDismiss).toHaveBeenCalledTimes(1);
  },
});

/** Mensaje largo: el texto pasa a varias líneas sin solaparse con el icono ni el botón. */
export const MensajeLargo = meta.story({
  name: 'Mensaje largo',
  args: {
    type: 'Info',
    dismissible: 'Yes',
    children: 'Las entradas de movilidad reducida incluyen una plaza para acompañante. Si necesitas más plazas, contacta con la taquilla antes de completar la compra.',
  },
});

/** Varias a la vez: orden de criticidad (Error → Warning → Info → Success), 8px entre ellas y 3 como máximo. */
export const Apiladas = meta.story({
  render: () => (
    <div className="notification-stories__stack">
      <Notification type="Error">El tiempo de compra está a punto de terminar.</Notification>
      <Notification type="Warning">Las butacas seleccionadas no son contiguas.</Notification>
      <Notification type="Info">Puedes cambiar tus butacas hasta que confirmes la compra.</Notification>
    </div>
  ),
  play: (ctx) =>
    withScreenReader(ctx, async (sr, { canvas }) => {
      await expect(canvas.getByRole('alert')).toBeVisible();
      await expect(canvas.getAllByRole('status')).toHaveLength(2);
      // Error es «alert» y el resto «status»; cada una con su prefijo para no depender del color
      await sr.expectSpoken('alert');
      await sr.nextUntil('Error:');
      await sr.nextUntil('status');
      await sr.nextUntil('Aviso:');
      await sr.nextUntil('status');
      await sr.nextUntil('Información:');
    }),
});

function DismissDemo() {
  const [open, setOpen] = useState(true);
  const after = useRef<HTMLButtonElement>(null);
  return (
    <div className="notification-stories__stack">
      {open && (
        <Notification
          type="Warning"
          dismissible="Yes"
          dismissLabel="Cerrar aviso de butacas no contiguas"
          onDismiss={() => {
            setOpen(false);
            after.current?.focus();
          }}
        >
          Las butacas seleccionadas no son contiguas.
        </Notification>
      )}
      <Button ref={after} variant="Primary">Continuar</Button>
    </div>
  );
}

/** Al cerrarla con teclado, el foco pasa al elemento siguiente y no se pierde en el `<body>`. */
export const GestionDelFoco = meta.story({
  name: 'Gestión del foco al cerrar',
  render: () => <DismissDemo />,
  play: soloEnTests((ctx) =>
    withScreenReader(ctx, async (sr, { canvas, userEvent }) => {
    await sr.expectSpoken('status');
    await sr.nextUntil('Aviso:');
    await userEvent.tab();
    await expect(canvas.getByRole('button', { name: 'Cerrar aviso de butacas no contiguas' })).toHaveFocus();
    await sr.expectSpoken('button, Cerrar aviso de butacas no contiguas');
    await userEvent.keyboard('{Enter}');
    await expect(canvas.queryByRole('status')).not.toBeInTheDocument();
    await expect(canvas.getByRole('button', { name: 'Continuar' })).toHaveFocus();
    // El foco no se pierde: el lector anuncia «Continuar»
    await sr.waitForSpoken('button, Continuar');
  })),
});

function ShowDemo() {
  const [open, setOpen] = useState(false);
  const trigger = useRef<HTMLButtonElement>(null);
  return (
    <div className="notification-stories__stack">
      <Button ref={trigger} variant="Primary" onClick={() => setOpen(true)}>Mostrar notificación</Button>
      {open && (
        <Notification
          type="Success"
          dismissible="Yes"
          dismissLabel="Cerrar aviso de código promocional"
          onDismiss={() => {
            setOpen(false);
            trigger.current?.focus();
          }}
        >
          Código promocional aplicado.
        </Notification>
      )}
    </div>
  );
}

/** Prueba: un botón saca la notificación. Al aparecer no roba el foco; al cerrarla, el foco vuelve al botón. */
export const BotonQueMuestra = meta.story({
  name: 'Botón que muestra la notificación',
  parameters: { keepFocus: true },
  render: () => <ShowDemo />,
  play: (ctx) =>
    withScreenReader(ctx, async (sr, { canvas, userEvent }) => {
      await expect(canvas.queryByRole('status')).not.toBeInTheDocument();
      const trigger = canvas.getByRole('button', { name: 'Mostrar notificación' });
      await userEvent.click(trigger);
      await expect(await canvas.findByText(/Éxito: Código promocional aplicado/)).toBeInTheDocument();
      await expect(trigger).toHaveFocus();
      // Al aparecer, el lector lo anuncia sin que nadie mueva el foco
      await sr.waitForSpoken('polite: Éxito: Código promocional aplicado');
      await userEvent.click(canvas.getByRole('button', { name: 'Cerrar aviso de código promocional' }));
      await expect(canvas.queryByRole('status')).not.toBeInTheDocument();
      await expect(trigger).toHaveFocus();
    }),
});
