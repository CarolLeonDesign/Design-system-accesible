import preview from '../../../.storybook/preview';
import { figmaDesign } from '../../../.storybook/figma';
import { soloEnTests } from '../../../.storybook/play';
import { expect, fn } from 'storybook/test';
import { Button } from './Button';
import { iconNames } from '../Icon/icons';
import './Button.stories.css';
import { withScreenReader } from '../../test/screenReader';

const meta = preview.meta({
  component: Button,
  parameters: { design: figmaDesign('105:683'), layout: 'centered' },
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
  parameters: { design: figmaDesign('105:1156') },
  args: { variant: 'Secondary', children: 'Cancelar' },
});

/** Acciones de baja jerarquía: utilidades, barras de herramientas, acciones repetidas en listas. */
export const Ghost = meta.story({
  parameters: { design: figmaDesign('105:1912') },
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
  play: (ctx) =>
    withScreenReader(ctx, async (sr, { canvas }) => {
      const button = canvas.getByRole('button', { name: 'Ampliar mapa de butacas' });
      await expect(button.querySelector('svg')).toHaveAttribute('aria-hidden', 'true');
      // El lector dice el rol y el aria-label; el SVG no se anuncia
      await sr.expectSpoken('button, Ampliar mapa de butacas');
      await sr.expectNeverSpoken(/image|graphic/);
    }),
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

/** Las tres jerarquías, para mostrar un estado forzado en cada una. */
const variants = (background: 'On light' | 'On dark' = 'On light', disabled = false) => (
  <div className="button-stories__row">
    <Button variant="Primary" disabled={disabled}>Seleccionar butacas</Button>
    <Button variant="Secondary" background={background} disabled={disabled}>Cancelar</Button>
    <Button variant="Ghost" background={background} type="Icon + text" icon="Edit" disabled={disabled}>Personalizar</Button>
  </div>
);
const onDark = (background: 'On dark', disabled = false) => (
  <div className="button-stories__dark">{variants(background, disabled)}</div>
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

/** Estado `Focus`: anillo doble del «Focus style» y fondo `bg focus`, forzado con `:focus-visible`. */
export const Focus = meta.story({
  render: () => variants(),
  parameters: { pseudo: { focusVisible: true } },
});

/** Estado `Disable`: no dispara la acción. */
export const Disable = meta.story({
  render: () => variants('On light', true),
  play: (ctx) =>
    withScreenReader(ctx, async (sr, { canvas, args }) => {
      for (const button of canvas.getAllByRole('button')) await expect(button).toBeDisabled();
      await expect(args.onClick).not.toHaveBeenCalled();
      // Cada botón se anuncia «disabled»
      await sr.nextUntil(/^button, .*, disabled$/);
      await sr.expectNeverSpoken(/^button, (?!.*disabled).*$/);
    }),
});

/** Hover sobre superficie oscura (On dark). */
export const HoverOnDark = meta.story({
  name: 'Hover · On dark',
  render: () => onDark('On dark'),
  parameters: { pseudo: { hover: true } },
});

/** Pressed sobre superficie oscura (On dark). */
export const PressedOnDark = meta.story({
  name: 'Pressed · On dark',
  render: () => onDark('On dark'),
  parameters: { pseudo: { active: true } },
});

/** Focus sobre superficie oscura (On dark). */
export const FocusOnDark = meta.story({
  name: 'Focus · On dark',
  render: () => onDark('On dark'),
  parameters: { pseudo: { focusVisible: true } },
});

/** Disable sobre superficie oscura (On dark). */
export const DisableOnDark = meta.story({
  name: 'Disable · On dark',
  render: () => onDark('On dark', true),
  play: async ({ canvas }) => {
    for (const button of canvas.getAllByRole('button')) await expect(button).toBeDisabled();
  },
});

/**
 * Teclado del patrón Button de la APG (ver Button.a11y.ts): Tab llega al botón
 * y tanto Enter como Espacio lo activan.
 */
export const Teclado = meta.story({
  play: soloEnTests((ctx) =>
    withScreenReader(ctx, async (sr, { canvas, userEvent, args, step }) => {
    const button = canvas.getByRole('button', { name: 'Seleccionar butacas' });

    await step('Tab: el botón recibe el foco', async () => {
      await userEvent.tab();
      await expect(button).toHaveFocus();
      await sr.expectSpoken('button, Seleccionar butacas');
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
  })),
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
          <Button {...args} size={size} variant="Primary">Primario</Button>
          <Button {...args} size={size} variant="Secondary">Secundario</Button>
          <Button {...args} size={size} variant="Ghost">Ghost</Button>
        </div>
      ))}
    </div>
  ),
  play: async ({ canvas }) => {
    await expect(canvas.getAllByRole('group')).toHaveLength(3);
  },
});

/** Con `href`: navega a otra URL, así que es un enlace con aspecto de botón. */
export const Enlace = meta.story({
  args: { children: 'Ir al pago', href: '#pago', onClick: fn((event) => event.preventDefault()) },
  play: async ({ canvas, userEvent, args }) => {
    const link = canvas.getByRole('link', { name: 'Ir al pago' });
    await expect(link).toHaveAttribute('href', '#pago');
    await expect(canvas.queryByRole('button')).not.toBeInTheDocument();
    await userEvent.click(link);
    await expect(args.onClick).toHaveBeenCalledTimes(1);
  },
});
