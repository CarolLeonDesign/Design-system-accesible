import preview from '../../../.storybook/preview';
import { expect } from 'storybook/test';
import { Icon } from './Icon';
import { iconNames } from './icons';
import './Icon.stories.css';

const meta = preview.meta({
  component: Icon,
  parameters: { layout: 'centered' },
  tags: ['autodocs'],
  args: { name: 'Gift', size: '24px' },
  argTypes: {
    name: { control: 'select', options: iconNames },
  },
});

/** Icono decorativo: se oculta a los lectores de pantalla. */
export const Decorativo = meta.story({
  play: async ({ canvasElement }) => {
    const svg = canvasElement.querySelector('svg');
    await expect(svg).toHaveAttribute('aria-hidden', 'true');
  },
});

/** Icono con significado propio: lleva `label` y se anuncia como imagen. */
export const ConTextoAlternativo = meta.story({
  name: 'Con texto alternativo',
  args: { name: 'Warning', label: 'Atención' },
  play: async ({ canvas }) => {
    await expect(canvas.getByRole('img', { name: 'Atención' })).toBeVisible();
  },
});

/** Los cuatro tamaños de la propiedad `Size` de Figma. */
export const Tamaños = meta.story({
  render: (args) => (
    <div className="icon-stories__row">
      <Icon {...args} size="16px" />
      <Icon {...args} size="24px" />
      <Icon {...args} size="32px" />
      <Icon {...args} size="40px" />
    </div>
  ),
});

/** Los 34 iconos del frame «Icons» de Figma. */
export const Todos = meta.story({
  parameters: { layout: 'padded' },
  render: (args) => (
    <ul className="icon-stories__grid">
      {iconNames.map((name) => (
        <li key={name} className="icon-stories__cell">
          <Icon {...args} name={name} />
          <span>{name}</span>
        </li>
      ))}
    </ul>
  ),
});
