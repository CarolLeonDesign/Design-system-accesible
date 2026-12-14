import preview from '../../../.storybook/preview';
import { soloEnTests } from '../../../.storybook/play';
import { expect, fn } from 'storybook/test';
import { AvailabilityLegend } from '../Availability/Availability';
import { DateHourSelector, DateHourSelectorGroup } from './DateHourSelector';

const meta = preview.meta({
  component: DateHourSelector,
  parameters: { layout: 'centered' },
  args: { dateOrHour: '23', price: '15,00', onClick: fn() },
});

/** `Selected=No`: borde Interactive de 1px. */
export const Default = meta.story({
  play: async ({ canvas, userEvent, args }) => {
    const card = canvas.getByRole('button', { name: '23 Desde 15,00 €' });
    await expect(card).toBeVisible();
    await expect(card).toHaveAttribute('aria-pressed', 'false');
    await userEvent.click(card);
    await expect(args.onClick).toHaveBeenCalledTimes(1);
  },
});

/** `Selected=Yes`: borde Accent de 2px (cambia grosor y color). */
export const Selected = meta.story({
  args: { selected: 'Yes' },
  play: async ({ canvas }) => {
    await expect(canvas.getByRole('button', { name: '23 Desde 15,00 €' })).toHaveAttribute('aria-pressed', 'true');
  },
});

/** `State=Hover` sin seleccionar: el borde pasa a 2px. */
export const Hover = meta.story({ parameters: { pseudo: { hover: true } } });

/** `State=Hover` con `Selected=Yes`: borde Interaction / General interaction / Hover. */
export const HoverSelected = meta.story({ name: 'Hover seleccionada', args: { selected: 'Yes' }, parameters: { pseudo: { hover: true } } });

/** `State=Active` (solo con `Selected=Yes`): fondo Surface / Accent 2. */
export const Pressed = meta.story({ args: { selected: 'Yes' }, parameters: { pseudo: { active: true } } });

/** `State=Focus`: «Focus style», doble anillo. */
export const Focus = meta.story({ args: { selected: 'Yes' }, parameters: { pseudo: { focusVisible: true } } });

/** `Availability shape=Yes` con `Type=Low`: círculo y «poca disponibilidad» en el nombre. */
export const AvailabilityLow = meta.story({
  name: 'Availability Low',
  args: { availabilityShape: 'Yes', availabilityType: 'Low' },
  play: async ({ canvas }) => {
    await expect(canvas.getByRole('button', { name: '23 Desde 15,00 € poca disponibilidad' })).toBeVisible();
    // La forma es decorativa: no se anuncia por separado
    await expect(canvas.queryByRole('img')).not.toBeInTheDocument();
  },
});

/** `Availability shape=Yes` con `Type=Moderate`: triángulo y «disponibilidad moderada» en el nombre. */
export const AvailabilityModerate = meta.story({
  name: 'Availability Moderate',
  args: { availabilityShape: 'Yes', availabilityType: 'Moderate' },
  play: async ({ canvas }) => {
    await expect(canvas.getByRole('button', { name: '23 Desde 15,00 € disponibilidad moderada' })).toBeVisible();
  },
});

/** El mismo componente sirve para la hora: «18:00». */
export const Hora = meta.story({
  args: { dateOrHour: '18:00', price: '18,00' },
  play: async ({ canvas }) => {
    await expect(canvas.getByRole('button', { name: '18:00 Desde 18,00 €' })).toBeVisible();
  },
});

/** Nombre completo con la fecha entera, como pide la ficha de accesibilidad. */
export const NombreCompleto = meta.story({
  name: 'Nombre completo',
  args: {
    'aria-label': '23 Desde 15,00 €, viernes 23 de octubre de 2026, poca disponibilidad',
    availabilityShape: 'Yes',
  },
  play: async ({ canvas }) => {
    await expect(canvas.getByRole('button', { name: '23 Desde 15,00 €, viernes 23 de octubre de 2026, poca disponibilidad' })).toBeVisible();
  },
});

const funciones = [
  { id: '1', dateOrHour: '17:00', price: '15,00' },
  { id: '2', dateOrHour: '18:00', price: '18,00', availabilityShape: 'Yes' as const, availabilityType: 'Moderate' as const },
  { id: '3', dateOrHour: '19:30', price: '18,00', availabilityShape: 'Yes' as const, availabilityType: 'Low' as const },
  { id: '4', dateOrHour: '21:00', price: '22,00' },
];

/** Composición real: fila de horas de un día, con la leyenda visible encima. */
export const Grupo = meta.story({
  render: () => (
    <div>
      <AvailabilityLegend />
      <p />
      <DateHourSelectorGroup aria-label="Hora de la función del viernes 23 de octubre" items={funciones} defaultSelected="1" />
    </div>
  ),
  play: async ({ canvas }) => {
    const group = canvas.getByRole('group', { name: 'Hora de la función del viernes 23 de octubre' });
    await expect(group).toBeVisible();
    await expect(canvas.getAllByRole('button')).toHaveLength(4);
    await expect(canvas.getByRole('button', { name: '17:00 Desde 15,00 €' })).toHaveAttribute('aria-pressed', 'true');
    await expect(canvas.getByRole('list', { name: 'Leyenda de disponibilidad' })).toBeVisible();
  },
});

/** Teclado (ver DateHourSelector.a11y.ts): un paso por cada tecla del contrato. */
export const Teclado = meta.story({
  parameters: { keepFocus: true },
  render: () => (
    <DateHourSelectorGroup aria-label="Hora de la función del viernes 23 de octubre" items={funciones} defaultSelected="2" />
  ),
  play: soloEnTests(async ({ canvas, userEvent, step }) => {
    const c17 = () => canvas.getByRole('button', { name: '17:00 Desde 15,00 €' });
    const c18 = () => canvas.getByRole('button', { name: '18:00 Desde 18,00 € disponibilidad moderada' });
    const c1930 = () => canvas.getByRole('button', { name: '19:30 Desde 18,00 € poca disponibilidad' });
    const c21 = () => canvas.getByRole('button', { name: '21:00 Desde 22,00 €' });

    await step('Tab: entra por la tarjeta seleccionada', async () => {
      await userEvent.tab();
      await expect(c18()).toHaveFocus();
      await expect(c18()).toHaveAttribute('tabindex', '0');
      await expect(c17()).toHaveAttribute('tabindex', '-1');
    });

    await step('→: mueve el foco sin seleccionar', async () => {
      await userEvent.keyboard('{ArrowRight}');
      await expect(c1930()).toHaveFocus();
      await expect(c18()).toHaveAttribute('aria-pressed', 'true');
      await expect(c1930()).toHaveAttribute('aria-pressed', 'false');
    });

    await step('↓: también avanza', async () => {
      await userEvent.keyboard('{ArrowDown}');
      await expect(c21()).toHaveFocus();
    });

    await step('→ desde la última: vuelve a la primera', async () => {
      await userEvent.keyboard('{ArrowRight}');
      await expect(c17()).toHaveFocus();
    });

    await step('← desde la primera: va a la última', async () => {
      await userEvent.keyboard('{ArrowLeft}');
      await expect(c21()).toHaveFocus();
    });

    await step('↑: retrocede', async () => {
      await userEvent.keyboard('{ArrowUp}');
      await expect(c1930()).toHaveFocus();
    });

    await step('Inicio y Fin: primera y última tarjeta', async () => {
      await userEvent.keyboard('{Home}');
      await expect(c17()).toHaveFocus();
      await userEvent.keyboard('{End}');
      await expect(c21()).toHaveFocus();
    });

    await step('Enter: selecciona y deselecciona la anterior', async () => {
      await userEvent.keyboard('{Enter}');
      await expect(c21()).toHaveAttribute('aria-pressed', 'true');
      await expect(c18()).toHaveAttribute('aria-pressed', 'false');
    });

    await step('Espacio: selecciona la tarjeta enfocada', async () => {
      await userEvent.keyboard('{ArrowLeft}');
      await userEvent.keyboard(' ');
      await expect(c1930()).toHaveAttribute('aria-pressed', 'true');
      await expect(c21()).toHaveAttribute('aria-pressed', 'false');
    });

    await step('Mayús + Tab: sale del grupo; al volver, entra por la seleccionada', async () => {
      await userEvent.tab({ shift: true });
      await expect(canvas.queryByRole('button', { pressed: true })).not.toHaveFocus();
      await userEvent.tab();
      await expect(c1930()).toHaveFocus();
    });
  }),
});
