import preview from '../../../.storybook/preview';
import { expect, fn } from 'storybook/test';
import { Button } from './Button';
import { iconNames } from '../Icon/icons';
import './Button.stories.css';

const meta = preview.meta({
  component: Button,
  parameters: { layout: 'centered' },
  args: { children: 'Seleccionar butacas', onClick: fn() },
  argTypes: {
    icon: { control: 'select', options: iconNames },
  },
});

/** Acción principal de la pantalla. Idealmente uno por vista o sección. */
export const Primary = meta.story({
  args: { variant: 'Primary' },
  play: async ({ canvas, userEvent, args }) => {
    await userEvent.click(canvas.getByRole('button', { name: 'Seleccionar butacas' }));
    await expect(args.onClick).toHaveBeenCalledTimes(1);
  },
});

/** Acciones secundarias o alternativas a la principal (Cancelar, Editar, Volver). */
export const Secondary = meta.story({
  args: { variant: 'Secondary', children: 'Cancelar' },
});

/** Acciones de baja jerarquía: utilidades, barras de herramientas, acciones repetidas en listas. */
export const Ghost = meta.story({
  args: { variant: 'Ghost', children: 'Personalizar' },
});

/** Propiedad `Size`: L (48px), M (40px) y S (32px). */
export const Tamaños = meta.story({
  render: (args) => (
    <div className="button-stories__row">
      <Button {...args} size="L">Talla L</Button>
      <Button {...args} size="M">Talla M</Button>
      <Button {...args} size="S">Talla S</Button>
    </div>
  ),
});

/** Propiedad `Type`: solo texto, icono + texto y solo icono (con `aria-label`). */
export const Tipos = meta.story({
  render: (args) => (
    <div className="button-stories__row">
      <Button {...args} type="Text">Añadir a la cesta</Button>
      <Button {...args} type="Icon + text" icon="Cart">Añadir a la cesta</Button>
      <Button {...args} type="Icon" icon="Edit" aria-label="Editar" />
    </div>
  ),
  play: async ({ canvas }) => {
    await expect(canvas.getByRole('button', { name: 'Editar' })).toBeVisible();
    await expect(canvas.getAllByRole('button', { name: 'Añadir a la cesta' })).toHaveLength(2);
  },
});

/** Solo icono: el nombre accesible sale de `aria-label` y el icono queda oculto. */
export const SoloIcono = meta.story({
  name: 'Solo icono',
  args: { variant: 'Secondary', type: 'Icon', icon: 'Fullscreen', 'aria-label': 'Ampliar mapa de butacas' },
  play: async ({ canvas }) => {
    const button = canvas.getByRole('button', { name: 'Ampliar mapa de butacas' });
    await expect(button.querySelector('svg')).toHaveAttribute('aria-hidden', 'true');
  },
});

/** Propiedad `Background=On dark`: Secondary y Ghost sobre `Surface/Dark`. */
export const OnDark = meta.story({
  name: 'On dark',
  args: { background: 'On dark' },
  render: (args) => (
    <div className="button-stories__dark button-stories__row">
      <Button {...args} variant="Primary">Ir al pago</Button>
      <Button {...args} variant="Secondary">Cancelar</Button>
      <Button {...args} variant="Ghost">Personalizar</Button>
    </div>
  ),
});

/** Estado `Disable`: no dispara la acción. */
const variants = (background: 'On light' | 'On dark' = 'On light') => (
  <div className="button-stories__row">
    <Button variant="Primary">Seleccionar butacas</Button>
    <Button variant="Secondary" background={background}>Cancelar</Button>
    <Button variant="Ghost" background={background} type="Icon + text" icon="Edit">Personalizar</Button>
  </div>
);

/** Hover: cada variante cambia su fondo al token `bg hover`. */
export const Hover = meta.story({
  render: () => variants(),
  parameters: { pseudo: { hover: true } },
});

/** Pressed (`:active`): fondo `bg pressed`. */
export const Pressed = meta.story({
  render: () => variants(),
  parameters: { pseudo: { active: true } },
});

/** Hover sobre superficie oscura (On dark). */
export const HoverOnDark = meta.story({
  name: 'Hover · On dark',
  render: () => <div className="button-stories__dark">{variants('On dark')}</div>,
  parameters: { pseudo: { hover: true } },
});

export const Disable = meta.story({
  args: { disabled: true },
  play: async ({ canvas, args }) => {
    await expect(canvas.getByRole('button')).toBeDisabled();
    await expect(args.onClick).not.toHaveBeenCalled();
  },
});

/** Estado `Focus`: al llegar con Tab se ve el anillo doble del «Focus style». */
export const Focus = meta.story({
  parameters: { keepFocus: true },
  play: async ({ canvas, userEvent }) => {
    await userEvent.tab();
    await expect(canvas.getByRole('button')).toHaveFocus();
  },
});

/**
 * Teclado del patrón Button de la APG (ver Button.a11y.ts): Tab llega al botón
 * y tanto Enter como Espacio lo activan.
 */
export const Teclado = meta.story({
  parameters: { keepFocus: true },
  play: async ({ canvas, userEvent, args, step }) => {
    const button = canvas.getByRole('button', { name: 'Seleccionar butacas' });

    await step('Tab: el botón recibe el foco', async () => {
      await userEvent.tab();
      await expect(button).toHaveFocus();
    });

    await step('Enter: activa el botón', async () => {
      await userEvent.keyboard('{Enter}');
      await expect(args.onClick).toHaveBeenCalledTimes(1);
    });

    await step('Espacio: activa el botón', async () => {
      await userEvent.keyboard(' ');
      await expect(args.onClick).toHaveBeenCalledTimes(2);
    });

    await step('Tras activarlo, el foco se queda en el botón', async () => {
      await expect(button).toHaveFocus();
    });
  },
});

/**
 * Grupo de botones: como mucho un Primary por grupo, todos de la misma talla
 * y con `role="group"` y un `aria-label`. Separación: L 16px, M 12px, S 8px.
 */
export const Grupo = meta.story({
  render: (args) => (
    <div className="button-stories__column">
      {(['L', 'M', 'S'] as const).map((size) => (
        <div
          key={size}
          role="group"
          aria-label={`Acciones del formulario, talla ${size}`}
          className={`button-stories__group button-stories__group--${size.toLowerCase()}`}
        >
          <Button {...args} size={size} variant="Primary">Aceptar</Button>
          <Button {...args} size={size} variant="Secondary">Cancelar</Button>
          <Button {...args} size={size} variant="Ghost">Personalizar</Button>
        </div>
      ))}
    </div>
  ),
  play: async ({ canvas }) => {
    await expect(canvas.getAllByRole('group')).toHaveLength(3);
  },
});
