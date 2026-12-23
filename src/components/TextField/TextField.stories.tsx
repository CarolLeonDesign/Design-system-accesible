import { useRef, useState, type FormEvent } from 'react';
import { flushSync } from 'react-dom';
import preview from '../../../.storybook/preview';
import { figmaDesign } from '../../../.storybook/figma';
import { soloEnTests } from '../../../.storybook/play';
import { expect } from 'storybook/test';
import { TextField } from './TextField';
import { Button } from '../Button/Button';
import './TextField.stories.css';
import { withScreenReader } from '../../test/screenReader';

const meta = preview.meta({
  parameters: { design: figmaDesign('225:10123') },
  component: TextField,
  args: {
    label: 'Código',
    placeholder: 'Introduce tu código',
    helpText: 'Lo encontrarás en el email de tu promoción.',
  },
});

/** Default: borde Interactive de 1px. El texto de ayuda se asocia con `aria-describedby`. */
export const Default = meta.story({
  play: async ({ canvas }) => {
    const input = canvas.getByRole('textbox', { name: 'Código' });
    await expect(input).toHaveAccessibleDescription('Lo encontrarás en el email de tu promoción.');
  },
});

/** Talla S (40px): formularios compactos o paneles laterales. */
export const TallaS = meta.story({ name: 'Talla S', args: { size: 'S' } });

/** Focus: doble anillo, forzado con `:focus-visible`. */
export const Focus = meta.story({ parameters: { pseudo: { focusVisible: true } } });

/** Teclado: Tab lleva el foco al campo y sale de él; Mayús + Tab vuelve. */
export const Teclado = meta.story({
  render: (args) => (
    <>
      <TextField {...args} />
      <button type="button">Continuar</button>
    </>
  ),
  play: soloEnTests((ctx) =>
    withScreenReader(ctx, async (sr, { canvas, userEvent }) => {
      const input = canvas.getByRole('textbox', { name: 'Código' });
      await userEvent.tab();
      await expect(input).toHaveFocus();
      await sr.expectSpoken(/textbox, Código, Lo encontrarás/);
      await userEvent.tab();
      await expect(canvas.getByRole('button', { name: 'Continuar' })).toHaveFocus();
      await userEvent.tab({ shift: true });
      await expect(input).toHaveFocus();
    })),
});

/** Obligatorio: lo dice la etiqueta, además de `required`. En datos personales, con `autoComplete`. */
export const Obligatorio = meta.story({
  args: { label: 'Email (obligatorio)', required: true, type: 'email', autoComplete: 'email', placeholder: 'nombre@dominio.com', helpText: 'Te enviaremos las entradas a este correo.' },
  play: async ({ canvas }) => {
    await expect(canvas.getByRole('textbox', { name: 'Email (obligatorio)' })).toBeRequired();
  },
});

/** Completed: con valor, borde Strong y texto Primary. */
export const Completed = meta.story({ args: { defaultValue: 'TEATRO2026' } });

/** Error: `aria-invalid`, borde de 2px, Icon / Error y un mensaje que explica cómo corregirlo. */
export const ErrorState = meta.story({
  name: 'Error',
  args: { defaultValue: 'TEATRO2026', invalid: true, helpText: 'El código no es válido. Revísalo e inténtalo de nuevo.' },
  play: async ({ canvas }) => {
    const input = canvas.getByRole('textbox', { name: 'Código' });
    await expect(input).toBeInvalid();
    await expect(input).toHaveAccessibleDescription('El código no es válido. Revísalo e inténtalo de nuevo.');
  },
});

/** Red de seguridad: si el mensaje de error llega vacío, se muestra «Revisa este campo.». */
export const ErrorSinMensaje = meta.story({
  name: 'Error sin mensaje',
  args: { defaultValue: 'TEATRO2026', invalid: true, helpText: '', withHelpText: 'No' },
  render: (args) => (
    <div className="text-field-stories__with-note">
      <TextField {...args} />
      <div className="text-field-stories__note" role="note">
        <p>
          <strong>Cuándo se muestra «Revisa este campo.»</strong>
        </p>
        <p>
          Cuando el campo está en error (<code>invalid</code>) y no hay mensaje que mostrar: <code>helpText</code> llega vacío o no se
          ha escrito. Aparece aunque el texto de ayuda esté desactivado (<code>withHelpText="No"</code>).
        </p>
        <p>Si hay mensaje, se muestra el tuyo. Escribe siempre uno que explique cómo corregir el error.</p>
      </div>
    </div>
  ),
  play: async ({ canvas }) => {
    const input = canvas.getByRole('textbox', { name: 'Código' });
    await expect(input).toBeInvalid();
    await expect(input).toHaveAccessibleDescription('Revisa este campo.');
    await expect(canvas.getByText('Revisa este campo.')).toBeVisible();
  },
});

/** Disable: superficie deshabilitada. Evítalo si puedes explicar por qué no se puede usar. */
export const Disable = meta.story({
  args: { disabled: true },
  play: async ({ canvas }) => {
    await expect(canvas.getByRole('textbox', { name: 'Código' })).toBeDisabled();
  },
});

/** `With help text=No`: para campos que se explican solos. */
export const SinAyuda = meta.story({ name: 'Sin texto de ayuda', args: { withHelpText: 'No' } });

const ERROR = 'El código no es válido. Revísalo e inténtalo de nuevo.';

function PromoForm() {
  const input = useRef<HTMLInputElement>(null);
  const [value, setValue] = useState('');
  const [error, setError] = useState(false);
  const [status, setStatus] = useState('');
  const submit = (e: FormEvent) => {
    e.preventDefault();
    const ok = value.trim().toUpperCase() === 'TEATRO2026';
    const inField = document.activeElement === input.current;
    // El error tiene que estar pintado antes de mover el foco, para que se lea con el campo
    flushSync(() => {
      setError(!ok);
      // Con Enter el foco no cambia: el mensaje se anuncia en la región de estado
      setStatus(ok ? 'Código promocional aplicado.' : inField ? ERROR : '');
    });
    if (!ok) input.current?.focus();
  };
  return (
    <form className="text-field-stories__form" onSubmit={submit} aria-label="¿Tienes un código promocional?">
      <TextField
        ref={input}
        label="Código"
        placeholder="Introduce tu código"
        autoComplete="off"
        value={value}
        onChange={(e) => {
          setValue(e.target.value);
          setStatus('');
        }}
        invalid={error}
        helpText={error ? ERROR : 'Lo encontrarás en el email de tu promoción.'}
      />
      <Button variant="Secondary" size="M" htmlType="submit">Validar</Button>
      <p role="status" className="sr-only">{status}</p>
    </form>
  );
}

/**
 * Código promocional, como en la pantalla de resumen. Si el código falla, «Validar» devuelve el foco al campo y se oye
 * el error; con Enter, que no mueve el foco, el mensaje se anuncia. Al corregirlo desaparece.
 */
export const CodigoPromocional = meta.story({
  name: 'Código promocional',
  render: () => <PromoForm />,
  // Pulsa teclas: como el resto de historias de teclado, solo se ejecuta en los tests o desde la pestaña Lector de pantalla
  play: soloEnTests((ctx) =>
    withScreenReader(ctx, async (sr, { canvas, userEvent, step }) => {
      const input = canvas.getByRole('textbox', { name: 'Código' });
      await step('Validar con un código incorrecto: el foco vuelve al campo', async () => {
        await sr.press('Tab');
        await sr.expectSpoken(/textbox, Código, Lo encontrarás/);
        await sr.type('XXXX');
        await userEvent.click(canvas.getByRole('button', { name: 'Validar' }));
        await expect(input).toHaveFocus();
        await expect(input).toBeInvalid();
        await sr.waitForSpoken(/^textbox, Código, XXXX, El código no es válido.*invalid/, 4000);
      });
      await step('Enter desde el campo: el error se anuncia', async () => {
        await sr.type('Y');
        await sr.press('Enter');
        await sr.waitForSpoken(`polite: ${ERROR}`, 4000);
      });
      await step('Código correcto: desaparece el error', async () => {
        for (let i = 0; i < 'XXXXY'.length; i++) await sr.press('Backspace');
        await sr.type('teatro2026');
        await sr.press('Enter');
        await expect(input).not.toBeInvalid();
        await sr.waitForSpoken('polite: Código promocional aplicado.');
      });
    })),
});
