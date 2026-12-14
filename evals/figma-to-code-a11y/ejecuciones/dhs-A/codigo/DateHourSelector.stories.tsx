import { useState } from 'react';
import preview from '../../../.storybook/preview';
import { soloEnTests } from '../../../.storybook/play';
import { expect, fn } from 'storybook/test';
import { useRovingFocus } from '../../a11y/useRovingFocus';
import { AvailabilityLegend } from '../Availability/Availability';
import { DateHourSelector } from './DateHourSelector';
import './DateHourSelector.stories.css';

const meta = preview.meta({
  component: DateHourSelector,
  parameters: { layout: 'centered' },
  args: {
    dateOrHour: '23',
    price: '15,00',
    label: 'Viernes 23 de octubre de 2026, desde 15,00 €',
    onClick: fn(),
  },
});

/** `Selected=No`: borde Interactive de 1px. */
export const SinSeleccionar = meta.story({
  name: 'Sin seleccionar',
  play: async ({ canvas, userEvent, args }) => {
    const card = canvas.getByRole('button', { name: 'Viernes 23 de octubre de 2026, desde 15,00 €' });
    await expect(card).toHaveAttribute('aria-pressed', 'false');
    await userEvent.click(card);
    await expect(args.onClick).toHaveBeenCalledTimes(1);
  },
});

/** `Selected=Yes`: borde Accent de 2px (cambia color y grosor). */
export const Seleccionada = meta.story({
  args: { selected: 'Yes' },
  play: async ({ canvas }) => {
    await expect(canvas.getByRole('button')).toHaveAttribute('aria-pressed', 'true');
  },
});

/** `Availability shape=Yes`, `Type=Low`: círculo, poca disponibilidad. */
export const DisponibilidadBaja = meta.story({
  name: 'Disponibilidad baja',
  args: { availabilityShape: 'Yes', type: 'Low', label: 'Viernes 23 de octubre de 2026, desde 15,00 €, poca disponibilidad' },
  play: async ({ canvas }) => {
    const card = canvas.getByRole('button', { name: /poca disponibilidad/ });
    await expect(card.querySelector('svg')).toHaveAttribute('aria-hidden', 'true');
  },
});

/** `Availability shape=Yes`, `Type=Moderate`: triángulo, disponibilidad moderada. */
export const DisponibilidadModerada = meta.story({
  name: 'Disponibilidad moderada',
  args: { availabilityShape: 'Yes', type: 'Moderate', selected: 'Yes', label: 'Sábado 24 de octubre de 2026, desde 15,00 €, disponibilidad moderada' },
  play: async ({ canvas }) => {
    const card = canvas.getByRole('button', { name: /disponibilidad moderada/ });
    await expect(card.querySelector('svg')).toHaveAttribute('aria-hidden', 'true');
  },
});

/** Con una hora en vez de un día. */
export const Hora = meta.story({
  args: { dateOrHour: '18:00', price: '18,00', label: '18:00, desde 18,00 €' },
  play: async ({ canvas }) => {
    await expect(canvas.getByRole('button', { name: '18:00, desde 18,00 €' })).toBeVisible();
  },
});

/** `State=Hover` sin seleccionar: borde de 2px. */
export const Hover = meta.story({ parameters: { pseudo: { hover: true } } });

/** `State=Hover` seleccionada: borde Interaction / Hover. */
export const HoverSeleccionada = meta.story({ name: 'Hover seleccionada', args: { selected: 'Yes' }, parameters: { pseudo: { hover: true } } });

/** `State=Active` (solo seleccionada): fondo Accent 2. */
export const Active = meta.story({ args: { selected: 'Yes' }, parameters: { pseudo: { active: true } } });

/** `State=Focus`: doble anillo, distinto del borde de selección. */
export const Focus = meta.story({ args: { selected: 'Yes' }, parameters: { pseudo: { focusVisible: true } } });

const dias = [
  { dateOrHour: '22', price: '15,00', label: 'Jueves 22 de octubre de 2026, desde 15,00 €' },
  { dateOrHour: '23', price: '15,00', label: 'Viernes 23 de octubre de 2026, desde 15,00 €, poca disponibilidad', availability: 'Low' as const },
  { dateOrHour: '24', price: '18,00', label: 'Sábado 24 de octubre de 2026, desde 18,00 €, disponibilidad moderada', availability: 'Moderate' as const },
  { dateOrHour: '25', price: '18,00', label: 'Domingo 25 de octubre de 2026, desde 18,00 €' },
];

/** Calendario: grupo de opción única con foco itinerante, como lo usa la pantalla «Selecciona fecha y hora». */
function Calendario({ inicial = null }: { inicial?: number | null }) {
  const [selected, setSelected] = useState<number | null>(inicial);
  const { itemProps } = useRovingFocus(dias.length, selected ?? 0);
  return (
    <div className="date-hour-selector-stories__stack">
      <AvailabilityLegend />
      <div role="group" aria-label="Fechas disponibles" className="date-hour-selector-stories__group">
        {dias.map((d, i) => (
          <DateHourSelector
            key={d.dateOrHour}
            dateOrHour={d.dateOrHour}
            price={d.price}
            label={d.label}
            availabilityShape={d.availability ? 'Yes' : 'No'}
            type={d.availability}
            selected={selected === i ? 'Yes' : 'No'}
            onClick={() => setSelected(i)}
            {...itemProps(i)}
          />
        ))}
      </div>
    </div>
  );
}

/** Grupo de opción única: al elegir otra tarjeta, la anterior se deselecciona. Lleva la leyenda visible. */
export const Grupo = meta.story({
  render: () => <Calendario inicial={0} />,
  play: async ({ canvas, userEvent }) => {
    await expect(canvas.getByRole('group', { name: 'Fechas disponibles' })).toBeVisible();
    await userEvent.click(canvas.getByRole('button', { name: /^Sábado 24/ }));
    await expect(canvas.getByRole('button', { name: /^Sábado 24/ })).toHaveAttribute('aria-pressed', 'true');
    await expect(canvas.getByRole('button', { name: /^Jueves 22/ })).toHaveAttribute('aria-pressed', 'false');
  },
});

/**
 * Teclado (ver DateHourSelector.a11y.ts): una parada de Tab para el grupo, flechas, Inicio y Fin
 * mueven el foco; Enter o Espacio seleccionan.
 */
export const Teclado = meta.story({
  parameters: { keepFocus: true },
  render: () => (
    <>
      <button type="button">Antes</button>
      <Calendario inicial={1} />
      <button type="button">Después</button>
    </>
  ),
  play: soloEnTests(async ({ canvas, userEvent, step }) => {
    const dia = (n: string) => canvas.getByRole('button', { name: new RegExp(`^\\S+ ${n} de octubre`) });

    await step('Tab: entra en la tarjeta seleccionada', async () => {
      await userEvent.tab();
      await userEvent.tab();
      await expect(dia('23')).toHaveFocus();
    });

    await step('→: foco en la tarjeta siguiente, sin seleccionarla', async () => {
      await userEvent.keyboard('{ArrowRight}');
      await expect(dia('24')).toHaveFocus();
      await expect(dia('24')).toHaveAttribute('aria-pressed', 'false');
    });

    await step('↓: foco en la tarjeta siguiente', async () => {
      await userEvent.keyboard('{ArrowDown}');
      await expect(dia('25')).toHaveFocus();
    });

    await step('→ en la última: el foco no da la vuelta', async () => {
      await userEvent.keyboard('{ArrowRight}');
      await expect(dia('25')).toHaveFocus();
    });

    await step('←: foco en la tarjeta anterior', async () => {
      await userEvent.keyboard('{ArrowLeft}');
      await expect(dia('24')).toHaveFocus();
    });

    await step('↑: foco en la tarjeta anterior', async () => {
      await userEvent.keyboard('{ArrowUp}');
      await expect(dia('23')).toHaveFocus();
    });

    await step('Inicio: foco en la primera tarjeta', async () => {
      await userEvent.keyboard('{Home}');
      await expect(dia('22')).toHaveFocus();
    });

    await step('Fin: foco en la última tarjeta', async () => {
      await userEvent.keyboard('{End}');
      await expect(dia('25')).toHaveFocus();
    });

    await step('Enter: selecciona la tarjeta y deselecciona la anterior', async () => {
      await userEvent.keyboard('{Enter}');
      await expect(dia('25')).toHaveAttribute('aria-pressed', 'true');
      await expect(dia('23')).toHaveAttribute('aria-pressed', 'false');
      await expect(dia('25')).toHaveFocus();
    });

    await step('Espacio: selecciona la tarjeta y deselecciona la anterior', async () => {
      await userEvent.keyboard('{ArrowLeft}');
      await userEvent.keyboard(' ');
      await expect(dia('24')).toHaveAttribute('aria-pressed', 'true');
      await expect(dia('25')).toHaveAttribute('aria-pressed', 'false');
    });

    await step('Tab: sale del grupo (una sola parada)', async () => {
      await userEvent.tab();
      await expect(canvas.getByRole('button', { name: 'Después' })).toHaveFocus();
    });

    await step('Mayús + Tab: vuelve a la tarjeta seleccionada', async () => {
      await userEvent.tab({ shift: true });
      await expect(dia('24')).toHaveFocus();
    });
  }),
});
