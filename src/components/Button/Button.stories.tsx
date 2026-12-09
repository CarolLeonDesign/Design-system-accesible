import preview from '../../../.storybook/preview';
import { fn } from 'storybook/test';
import { Button } from './Button';

const meta = preview.meta({
  title: 'Componentes/Button',
  component: Button,
  parameters: { layout: 'centered' },
  tags: ['autodocs'],
  args: { children: 'Guardar cambios', onClick: fn() },
});

export const Primario = meta.story({
  args: { variant: 'primary' },
});

export const Secundario = meta.story({
  args: { variant: 'secondary' },
});

export const Ghost = meta.story({
  args: { variant: 'ghost', children: 'Cancelar' },
});

export const Peligro = meta.story({
  args: { variant: 'danger', children: 'Eliminar cuenta' },
});

export const Tamaños = meta.story({
  render: (args) => (
    <div style={{ display: 'flex', gap: 16, alignItems: 'center' }}>
      <Button {...args} size="sm">Pequeño</Button>
      <Button {...args} size="md">Mediano</Button>
      <Button {...args} size="lg">Grande</Button>
    </div>
  ),
});

export const Deshabilitado = meta.story({
  args: { disabled: true },
});
