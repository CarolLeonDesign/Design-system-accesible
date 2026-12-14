import { useState, type FormEvent } from 'react';
import preview from '../../../.storybook/preview';
import { soloEnTests } from '../../../.storybook/play';
import { expect } from 'storybook/test';
import { TextField } from './TextField';
import { Button } from '../Button/Button';
import './TextField.stories.css';

const meta = preview.meta({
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
  play: async ({ canvas, userEvent }) => {
    const input = canvas.getByRole('textbox', { name: 'Código' });
    await userEvent.type(input, 'XXXX{Enter}');
    await expect(input).toBeInvalid();
    await userEvent.clear(input);
    await userEvent.type(input, 'teatro2026{Enter}');
    await expect(input).not.toBeInvalid();
    await expect(canvas.getByRole('status')).toHaveTextContent('Código promocional aplicado.');
  },
});
