import preview from '../../../.storybook/preview';
import { expect } from 'storybook/test';
import { Availability, AvailabilityLegend } from './Availability';

const meta = preview.meta({
  component: Availability,
  parameters: { layout: 'centered' },
  tags: ['autodocs'],
});

/** `Type=Low`: círculo en Status/Error/Dark. Poca disponibilidad. */
export const Low = meta.story({
  args: { type: 'Low' },
  play: async ({ canvasElement }) => {
    await expect(canvasElement.querySelector('svg')).toHaveAttribute('aria-hidden', 'true');
  },
});

/** `Type=Moderate`: triángulo en Status/Warning/Dark con borde blanco. Disponibilidad moderada. */
export const Moderate = meta.story({ args: { type: 'Moderate' } });

/** Con `label` la forma se anuncia como imagen. Úsalo solo si no hay otro texto que lo diga. */
export const ConEtiqueta = meta.story({
  name: 'Con etiqueta',
  args: { type: 'Low', label: 'Poca disponibilidad' },
  play: async ({ canvas }) => {
    await expect(canvas.getByRole('img', { name: 'Poca disponibilidad' })).toBeVisible();
  },
});

/** Leyenda visible, como pide la documentación: forma + texto. */
export const Leyenda = meta.story({
  render: () => <AvailabilityLegend />,
  play: async ({ canvas }) => {
    await expect(canvas.getByRole('list', { name: 'Leyenda de disponibilidad' })).toBeVisible();
    await expect(canvas.getAllByRole('listitem')).toHaveLength(2);
  },
});
