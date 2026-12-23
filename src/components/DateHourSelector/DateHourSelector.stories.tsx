import { useState } from 'react';
import preview from '../../../.storybook/preview';
import { figmaDesign } from '../../../.storybook/figma';
import { soloEnTests } from '../../../.storybook/play';
import { expect, fn } from 'storybook/test';
import { DateHourSelector } from './DateHourSelector';
import { AvailabilityLegend } from '../Availability/Availability';
import { useRovingFocus } from '../../a11y/useRovingFocus';
import './DateHourSelector.stories.css';
import { withScreenReader } from '../../test/screenReader';

const meta = preview.meta({
  component: DateHourSelector,
  parameters: { design: figmaDesign('110:3908'), layout: 'centered' },
  args: {
    dateOrHour: '23',
    price: '15,00',
    fullDate: 'viernes 23 de octubre de 2026',
    onClick: fn(),
  },
});

/** Sin seleccionar: borde Interactive de 1px. */
export const SinSeleccionar = meta.story({
  name: 'Sin seleccionar',
  play: async ({ canvas, userEvent, args }) => {
    // El nombre empieza por el texto visible y añade la fecha completa
    const card = canvas.getByRole('button', { name: /^23 Desde 15,00 €\s*, viernes 23 de octubre de 2026$/ });
    await expect(card).toHaveAttribute('aria-pressed', 'false');
    await userEvent.click(card);
    await expect(args.onClick).toHaveBeenCalledTimes(1);
  },
});

/** Seleccionado: borde Accent de 2px. */
export const Seleccionado = meta.story({ args: { dateOrHour: '30', selected: 'Yes', fullDate: 'viernes 30 de octubre de 2026' } });

/** Con indicador de poca disponibilidad (círculo). El nombre accesible lo dice en texto: «…, poca disponibilidad». */
export const PocaDisponibilidad = meta.story({
  name: 'Poca disponibilidad',
  args: { dateOrHour: '24', availabilityShape: 'Yes', availabilityType: 'Low', fullDate: 'sábado 24 de octubre de 2026' },
  play: async ({ canvas }) => {
    await expect(canvas.getByRole('button', { name: /sábado 24 de octubre de 2026, poca disponibilidad$/ })).toBeVisible();
  },
});

/** Con indicador de disponibilidad moderada (triángulo). */
export const DisponibilidadModerada = meta.story({
  name: 'Disponibilidad moderada',
  args: { dateOrHour: '25', availabilityShape: 'Yes', availabilityType: 'Moderate', fullDate: 'domingo 25 de octubre de 2026' },
});

/** El mismo componente sirve para la hora. */
export const Hora = meta.story({ args: { dateOrHour: '18:00', price: '18,00', fullDate: 'sesión de las 18:00 del viernes 23 de octubre de 2026' } });

/** Hover: borde de 2px. */
export const Hover = meta.story({ parameters: { pseudo: { hover: true } } });

/** Focus: doble anillo. */
export const Focus = meta.story({ args: { selected: 'Yes' }, parameters: { pseudo: { focusVisible: true } } });

/** Active: fondo Accent 2 (solo seleccionado). */
export const Active = meta.story({ args: { selected: 'Yes' }, parameters: { pseudo: { active: true } } });

const functions = [
  { value: '23', label: 'viernes 23 de octubre de 2026', availability: 'Low' as const },
  { value: '24', label: 'sábado 24 de octubre de 2026' },
  { value: '25', label: 'domingo 25 de octubre de 2026', availability: 'Moderate' as const },
  { value: '30', label: 'viernes 30 de octubre de 2026' },
];

/**
 * Calendario: un grupo con nombre (el mes) que es una sola parada de Tab. Tab entra en la tarjeta
 * seleccionada, las flechas recorren las funciones (useRovingFocus) y Enter o Espacio seleccionan.
 */
function Calendar() {
  const [selected, setSelected] = useState(1);
  const { itemProps } = useRovingFocus(functions.length, selected);
  return (
    <div className="date-hour-selector-stories__calendar">
      <AvailabilityLegend />
      <h3 id="mes" className="date-hour-selector-stories__title">Octubre 2026</h3>
      <div role="group" aria-labelledby="mes" className="date-hour-selector-stories__row">
        {functions.map((f, i) => (
          <DateHourSelector
            key={f.value}
            {...itemProps(i)}
            dateOrHour={f.value}
            price="15,00"
            availabilityShape={f.availability ? 'Yes' : 'No'}
            availabilityType={f.availability}
            fullDate={f.label}
            selected={selected === i ? 'Yes' : 'No'}
            onClick={() => setSelected(i)}
          />
        ))}
      </div>
    </div>
  );
}

/** Leyenda de disponibilidad: lista con nombre; se oye el texto de cada nivel, no la forma. */
export const Leyenda = meta.story({
  render: () => <AvailabilityLegend />,
  play: soloEnTests((ctx) =>
    withScreenReader(ctx, async (sr, { canvas }) => {
      await expect(canvas.getByRole('list', { name: 'Leyenda de disponibilidad' })).toBeVisible();
      await expect(canvas.getAllByRole('listitem')).toHaveLength(2);
      await sr.nextUntil('list, Leyenda de disponibilidad');
      await sr.nextUntil('Poca disponibilidad');
      await sr.nextUntil('Disponibilidad moderada');
      await sr.expectNeverSpoken(/image|graphics/);
    })),
});

/** Calendario con leyenda visible y selección única. */
export const Calendario = meta.story({
  render: () => <Calendar />,
  play: async ({ canvas, userEvent }) => {
    await expect(canvas.getByRole('group', { name: 'Octubre 2026' })).toBeVisible();
    await userEvent.click(canvas.getByRole('button', { name: /domingo 25/ }));
    await expect(canvas.getByRole('button', { name: /domingo 25/ })).toHaveAttribute('aria-pressed', 'true');
    await expect(canvas.getByRole('button', { name: /sábado 24/ })).toHaveAttribute('aria-pressed', 'false');
  },
});

/**
 * Teclado (ver DateHourSelector.a11y.ts): Tab entra en la tarjeta seleccionada, las flechas,
 * Inicio y Fin recorren las funciones sin seleccionar, y Enter o Espacio seleccionan.
 */
export const Teclado = meta.story({
  render: () => (
    <>
      <Calendar />
      <button type="button">Continuar</button>
    </>
  ),
  play: soloEnTests((ctx) =>
    withScreenReader(ctx, async (sr, { canvas, userEvent, step }) => {
    const card = (name: RegExp) => canvas.getByRole('button', { name });

    await step('Tab: entra en la tarjeta seleccionada', async () => {
      await userEvent.tab();
      await expect(card(/sábado 24/)).toHaveFocus();
      await expect(card(/sábado 24/)).toHaveAttribute('tabindex', '0');
      await expect(card(/viernes 23/)).toHaveAttribute('tabindex', '-1');
      await sr.expectSpoken('sábado 24 de octubre de 2026, pressed');
    });

    await step('→: siguiente función, sin seleccionarla', async () => {
      await userEvent.keyboard('{ArrowRight}');
      await expect(card(/domingo 25/)).toHaveFocus();
      await expect(card(/domingo 25/)).toHaveAttribute('aria-pressed', 'false');
      await expect(card(/sábado 24/)).toHaveAttribute('aria-pressed', 'true');
      await sr.expectSpoken('domingo 25 de octubre de 2026, disponibilidad moderada, not pressed');
    });

    await step('Espacio: selecciona la función y deselecciona la anterior', async () => {
      await userEvent.keyboard(' ');
      await expect(card(/domingo 25/)).toHaveAttribute('aria-pressed', 'true');
      await expect(card(/sábado 24/)).toHaveAttribute('aria-pressed', 'false');
    });

    await step('←: función anterior', async () => {
      await userEvent.keyboard('{ArrowLeft}');
      await expect(card(/sábado 24/)).toHaveFocus();
      // Tras Espacio, la seleccionada es el domingo: el sábado ya se oye «not pressed»
      await sr.expectSpoken('sábado 24 de octubre de 2026, not pressed');
    });

    await step('↓ y ↑: igual que → y ←', async () => {
      await userEvent.keyboard('{ArrowDown}');
      await expect(card(/domingo 25/)).toHaveFocus();
      await userEvent.keyboard('{ArrowUp}');
      await expect(card(/sábado 24/)).toHaveFocus();
    });

    await step('Inicio: primera función', async () => {
      await userEvent.keyboard('{Home}');
      await expect(card(/viernes 23/)).toHaveFocus();
    });

    await step('← en la primera: se queda en ella', async () => {
      await userEvent.keyboard('{ArrowLeft}');
      await expect(card(/viernes 23/)).toHaveFocus();
    });

    await step('Fin: última función', async () => {
      await userEvent.keyboard('{End}');
      await expect(card(/viernes 30/)).toHaveFocus();
    });

    await step('Enter: selecciona la función', async () => {
      await userEvent.keyboard('{Enter}');
      await expect(card(/viernes 30/)).toHaveAttribute('aria-pressed', 'true');
      await expect(card(/domingo 25/)).toHaveAttribute('aria-pressed', 'false');
    });

    await step('Tab: sale del calendario (una sola parada)', async () => {
      await userEvent.tab();
      await expect(canvas.getByRole('button', { name: 'Continuar' })).toHaveFocus();
    });

    await step('Mayús + Tab: vuelve a la última función con foco', async () => {
      await userEvent.tab({ shift: true });
      await expect(card(/viernes 30/)).toHaveFocus();
    });
  })),
});
