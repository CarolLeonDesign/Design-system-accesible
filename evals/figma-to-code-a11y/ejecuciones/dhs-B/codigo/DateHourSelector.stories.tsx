import preview from '../../../.storybook/preview';
import { soloEnTests } from '../../../.storybook/play';
import { expect, fn } from 'storybook/test';
import { AvailabilityLegend } from '../Availability/Availability';
import { DateHourSelector, DateHourSelectorGroup, type DateHourSelectorGroupItem } from './DateHourSelector';

const meta = preview.meta({
  component: DateHourSelector,
  parameters: { layout: 'centered' },
  args: {
    dateOrHour: '23',
    price: '15,00',
    selected: 'No',
    availabilityShape: 'No',
    'aria-label': 'Viernes 23 de octubre de 2026, desde 15 €',
    onClick: fn(),
  },
});

const horas: DateHourSelectorGroupItem[] = [
  { id: '1200', dateOrHour: '12:00', price: '15,00', 'aria-label': '12:00, desde 15 €' },
  { id: '1800', dateOrHour: '18:00', price: '18,00', availabilityShape: 'Yes', type: 'Low', 'aria-label': '18:00, desde 18 €, poca disponibilidad' },
  { id: '2000', dateOrHour: '20:00', price: '18,00', availabilityShape: 'Yes', type: 'Moderate', 'aria-label': '20:00, desde 18 €, disponibilidad moderada' },
  { id: '2230', dateOrHour: '22:30', price: '15,00', 'aria-label': '22:30, desde 15 €' },
];

/** `Selected=No`, `State=Default`: función disponible, borde Interactive de 1px. */
export const Default = meta.story({
  play: async ({ canvas }) => {
    const card = canvas.getByRole('radio', { name: 'Viernes 23 de octubre de 2026, desde 15 €' });
    await expect(card).toBeVisible();
    await expect(card).toHaveAttribute('aria-checked', 'false');
    await expect(card).toHaveTextContent('23');
    await expect(card).toHaveTextContent('Desde');
  },
});

/** `Selected=Yes`: función elegida, borde Accent de 2px. */
export const Selected = meta.story({
  args: { selected: 'Yes' },
  play: async ({ canvas }) => {
    await expect(canvas.getByRole('radio', { name: /Viernes 23/ })).toHaveAttribute('aria-checked', 'true');
  },
});

/** `State=Hover`: borde de 2px. */
export const Hover = meta.story({ parameters: { pseudo: { hover: true } } });

/** `State=Hover` con `Selected=Yes`: borde de 2px con el color de interacción Hover. */
export const HoverSelected = meta.story({ name: 'Hover (seleccionado)', args: { selected: 'Yes' }, parameters: { pseudo: { hover: true } } });

/** `State=Focus`: «Focus style» (doble anillo). */
export const Focus = meta.story({ parameters: { pseudo: { focusVisible: true } } });

/** `State=Active` (solo con `Selected=Yes`): fondo Accent 2. */
export const Pressed = meta.story({ name: 'Active', args: { selected: 'Yes' }, parameters: { pseudo: { active: true } } });

/** `Availability shape=Yes`, `Type=Low`: círculo, poca disponibilidad. */
export const AvailabilityLow = meta.story({
  name: 'Availability shape · Low',
  args: { availabilityShape: 'Yes', type: 'Low', 'aria-label': 'Viernes 23 de octubre de 2026, desde 15 €, poca disponibilidad' },
  play: async ({ canvas }) => {
    const card = canvas.getByRole('radio', { name: /poca disponibilidad/ });
    // La forma es decorativa: no se anuncia por separado
    await expect(card.querySelector('svg')).toHaveAttribute('aria-hidden', 'true');
  },
});

/** `Availability shape=Yes`, `Type=Moderate`: triángulo, disponibilidad moderada. */
export const AvailabilityModerate = meta.story({
  name: 'Availability shape · Moderate',
  args: { availabilityShape: 'Yes', type: 'Moderate', 'aria-label': 'Viernes 23 de octubre de 2026, desde 15 €, disponibilidad moderada' },
  play: async ({ canvas }) => {
    const card = canvas.getByRole('radio', { name: /disponibilidad moderada/ });
    await expect(card.querySelector('svg')).toHaveAttribute('aria-hidden', 'true');
  },
});

/** Uso con hora: el mismo componente sirve para el día («23») y para la hora («18:00»). */
export const Hora = meta.story({
  args: { dateOrHour: '18:00', price: '18,00', 'aria-label': '18:00, desde 18 €' },
  play: async ({ canvas }) => {
    await expect(canvas.getByRole('radio', { name: '18:00, desde 18 €' })).toHaveTextContent('18:00');
  },
});

/** Composición real: leyenda visible encima de las tarjetas agrupadas en un grupo de opción única. */
export const Grupo = meta.story({
  render: () => (
    <div style={{ display: 'grid', gap: 'var(--spacing-16)', maxWidth: 'calc(var(--spacing-80) * 5)' }}>
      <AvailabilityLegend />
      <DateHourSelectorGroup aria-label="Hora de la función" items={horas} defaultValue="1800" />
    </div>
  ),
  play: async ({ canvas }) => {
    const group = canvas.getByRole('radiogroup', { name: 'Hora de la función' });
    await expect(group).toBeVisible();
    await expect(canvas.getAllByRole('radio')).toHaveLength(4);
    await expect(canvas.getByRole('radio', { name: /^18:00/ })).toHaveAttribute('aria-checked', 'true');
    await expect(canvas.getByRole('list', { name: 'Leyenda de disponibilidad' })).toBeVisible();
  },
});

/**
 * Teclado del patrón Radio Group de la APG (ver DateHourSelector.a11y.ts): un paso por cada tecla del contrato.
 */
export const Teclado = meta.story({
  parameters: { keepFocus: true },
  render: (args) => <DateHourSelectorGroup aria-label="Hora de la función" items={horas} onChange={args.onClick as never} />,
  play: soloEnTests(async ({ canvas, userEvent, step }) => {
    const card = (name: RegExp) => canvas.getByRole('radio', { name });
    const doce = () => card(/^12:00/);
    const seis = () => card(/^18:00/);
    const ocho = () => card(/^20:00/);
    const diez = () => card(/^22:30/);

    await step('Tab: entra en la primera tarjeta si no hay ninguna seleccionada', async () => {
      await userEvent.tab();
      await expect(doce()).toHaveFocus();
      await expect(doce()).toHaveAttribute('tabindex', '0');
      await expect(seis()).toHaveAttribute('tabindex', '-1');
      await expect(doce()).toHaveAttribute('aria-checked', 'false');
    });

    await step('Espacio: selecciona la tarjeta enfocada', async () => {
      await userEvent.keyboard(' ');
      await expect(doce()).toHaveAttribute('aria-checked', 'true');
    });

    await step('→: foco a la siguiente, la selecciona y deselecciona la anterior', async () => {
      await userEvent.keyboard('{ArrowRight}');
      await expect(seis()).toHaveFocus();
      await expect(seis()).toHaveAttribute('aria-checked', 'true');
      await expect(doce()).toHaveAttribute('aria-checked', 'false');
      await expect(seis()).toHaveAttribute('tabindex', '0');
    });

    await step('↓: igual que →', async () => {
      await userEvent.keyboard('{ArrowDown}');
      await expect(ocho()).toHaveFocus();
      await expect(ocho()).toHaveAttribute('aria-checked', 'true');
      await expect(seis()).toHaveAttribute('aria-checked', 'false');
    });

    await step('→ desde la última: vuelve a la primera', async () => {
      await userEvent.keyboard('{ArrowRight}{ArrowRight}');
      await expect(doce()).toHaveFocus();
      await expect(doce()).toHaveAttribute('aria-checked', 'true');
    });

    await step('← desde la primera: va a la última', async () => {
      await userEvent.keyboard('{ArrowLeft}');
      await expect(diez()).toHaveFocus();
      await expect(diez()).toHaveAttribute('aria-checked', 'true');
    });

    await step('↑: igual que ←', async () => {
      await userEvent.keyboard('{ArrowUp}');
      await expect(ocho()).toHaveFocus();
      await expect(ocho()).toHaveAttribute('aria-checked', 'true');
      await expect(diez()).toHaveAttribute('aria-checked', 'false');
    });

    await step('Intro: selecciona la tarjeta enfocada (opcional)', async () => {
      await userEvent.keyboard('{ArrowLeft}');
      await expect(seis()).toHaveAttribute('aria-checked', 'true');
      await userEvent.keyboard('{Enter}');
      await expect(seis()).toHaveAttribute('aria-checked', 'true');
      await expect(canvas.getAllByRole('radio', { checked: true })).toHaveLength(1);
    });

    await step('Mayús + Tab: sale del grupo y Tab vuelve a entrar por la seleccionada', async () => {
      await userEvent.tab({ shift: true });
      for (const radio of canvas.getAllByRole('radio')) await expect(radio).not.toHaveFocus();
      await userEvent.tab();
      await expect(seis()).toHaveFocus();
    });
  }),
});
