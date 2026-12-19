import { useState, type FormEvent } from 'react';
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

/** Teclado: Tab lleva el foco al campo y se ve el doble anillo. */
export const Teclado = meta.story({
  play: soloEnTests(async ({ canvas, userEvent }) => {
    await userEvent.tab();
    await expect(canvas.getByRole('textbox', { name: 'Código' })).toHaveFocus();
  }),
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

/** Disable: superficie deshabilitada. Evítalo si puedes explicar por qué no se puede usar. */
export const Disable = meta.story({
  args: { disabled: true },
  play: async ({ canvas }) => {
    await expect(canvas.getByRole('textbox', { name: 'Código' })).toBeDisabled();
  },
});

/** `With help text=No`: para campos que se explican solos. */
export const SinAyuda = meta.story({ name: 'Sin texto de ayuda', args: { withHelpText: 'No' } });

function PromoForm() {
  const [value, setValue] = useState('');
  const [error, setError] = useState(false);
  const [applied, setApplied] = useState(false);
  const submit = (e: FormEvent) => {
    e.preventDefault();
    const ok = value.trim().toUpperCase() === 'TEATRO2026';
    setError(!ok);
    setApplied(ok);
  };
  return (
    <form className="text-field-stories__form" onSubmit={submit} aria-label="¿Tienes un código promocional?">
      <TextField
        label="Código"
        placeholder="Introduce tu código"
        value={value}
        onChange={(e) => setValue(e.target.value)}
        invalid={error}
        helpText={error ? 'El código no es válido. Revísalo e inténtalo de nuevo.' : 'Lo encontrarás en el email de tu promoción.'}
      />
      <Button variant="Secondary" size="M" htmlType="submit">Validar</Button>
      <p role="status" className="sr-only">{applied ? 'Código promocional aplicado.' : ''}</p>
    </form>
  );
}

/** Código promocional, como en la pantalla de resumen: Enter envía el formulario; al corregirlo desaparece el error. */
export const CodigoPromocional = meta.story({
  name: 'Código promocional',
  render: () => <PromoForm />,
  // Pulsa teclas: como el resto de historias de teclado, solo se ejecuta en los tests o desde la pestaña Lector de pantalla
  play: soloEnTests((ctx) =>
    withScreenReader(ctx, async (sr) => {
      const input = ctx.canvas.getByRole('textbox', { name: 'Código' });
      // Etiqueta y ayuda (aria-describedby)
      await sr.press('Tab');
      await sr.expectSpoken('textbox, Código, Lo encontrarás en el email de tu promoción., placeholder Introduce tu código');
      await sr.type('XXXX');
      await sr.press('Enter');
      await expect(input).toBeInvalid();
      // Con error: «invalid» y el mensaje como descripción
      await sr.expectSpoken('textbox, Código, XXXX, El código no es válido. Revísalo e inténtalo de nuevo., invalid');
      for (let i = 0; i < 'XXXX'.length; i++) await sr.press('Backspace');
      await sr.type('teatro2026');
      await sr.press('Enter');
      await expect(input).not.toBeInvalid();
      await expect(ctx.canvas.getByRole('status')).toHaveTextContent('Código promocional aplicado.');
      await sr.waitForSpoken('polite: Código promocional aplicado.');
    })),
});
