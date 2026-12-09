import { useRef, useState, type KeyboardEvent } from 'react';
import preview from '../../../.storybook/preview';
import { expect, fn } from 'storybook/test';
import { DateHourSelector } from './DateHourSelector';
import { AvailabilityLegend } from '../Availability/Availability';
import './DateHourSelector.stories.css';

const meta = preview.meta({
  component: DateHourSelector,
  parameters: { layout: 'centered' },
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

/** Grupo con foco itinerante: Tab entra en la tarjeta seleccionada y las flechas recorren las funciones. */
function Calendar() {
  const [selected, setSelected] = useState(1);
  const [focused, setFocused] = useState(1);
  const refs = useRef<(HTMLButtonElement | null)[]>([]);
  const move = (e: KeyboardEvent, index: number) => {
    const last = functions.length - 1;
    const next = { ArrowRight: index + 1, ArrowDown: index + 1, ArrowLeft: index - 1, ArrowUp: index - 1, Home: 0, End: last }[e.key];
    if (next === undefined) return;
    e.preventDefault();
    const target = Math.min(last, Math.max(0, next));
    setFocused(target);
    refs.current[target]?.focus();
  };
  return (
    <div className="date-hour-selector-stories__calendar">
      <AvailabilityLegend />
      <h3 id="mes" className="date-hour-selector-stories__title">Octubre 2026</h3>
      <div role="group" aria-labelledby="mes" className="date-hour-selector-stories__row">
        {functions.map((f, i) => (
          <DateHourSelector
            key={f.value}
            ref={(el) => { refs.current[i] = el; }}
            dateOrHour={f.value}
            price="15,00"
            availabilityShape={f.availability ? 'Yes' : 'No'}
            availabilityType={f.availability}
            fullDate={f.label}
            selected={selected === i ? 'Yes' : 'No'}
            tabIndex={focused === i ? 0 : -1}
            onClick={() => { setSelected(i); setFocused(i); }}
            onKeyDown={(e) => move(e, i)}
          />
        ))}
      </div>
    </div>
  );
}

/** Calendario con leyenda visible y selección única. */
export const Calendario = meta.story({
  render: () => <Calendar />,
  play: async ({ canvas, userEvent }) => {
    await userEvent.tab();
    await expect(canvas.getByRole('button', { name: /sábado 24/ })).toHaveFocus();
    await userEvent.keyboard('{ArrowRight}');
    await expect(canvas.getByRole('button', { name: /domingo 25/ })).toHaveFocus();
    await userEvent.keyboard(' ');
    await expect(canvas.getByRole('button', { name: /domingo 25/ })).toHaveAttribute('aria-pressed', 'true');
    await expect(canvas.getByRole('button', { name: /sábado 24/ })).toHaveAttribute('aria-pressed', 'false');
  },
});
