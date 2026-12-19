import preview from '../../../.storybook/preview';
import { figmaDesign } from '../../../.storybook/figma';
import { expect } from 'storybook/test';
import { SeatsTypes, type SeatsTypesType } from './SeatsTypes';
import './SeatsTypes.stories.css';
import { withScreenReader } from '../../test/screenReader';

const meta = preview.meta({
  component: SeatsTypes,
  parameters: { design: figmaDesign('116:21404'), layout: 'centered' },
  tags: ['autodocs'],
});

/** Tarifa A (15 €): color y letra. */
export const PriceA = meta.story({ name: 'Price A', args: { type: 'Price A', label: 'Tarifa A' } });
export const PriceB = meta.story({ name: 'Price B', args: { type: 'Price B', label: 'Tarifa B' } });
export const PriceC = meta.story({ name: 'Price C', args: { type: 'Price C', label: 'Tarifa C' } });
export const PriceD = meta.story({ name: 'Price D', args: { type: 'Price D', label: 'Tarifa D' } });

/** Butaca seleccionada: fondo oscuro e icono ✓. */
export const Selected = meta.story({ args: { type: 'Selected', label: 'Seleccionada' } });

/** Butaca no disponible: gris, sin contenido. */
export const Unavailable = meta.story({ args: { type: 'Unavailable', label: 'No disponible' } });

/** Butaca de baja visibilidad: mitad rellena. */
export const LowVision = meta.story({ name: 'Low Vision', args: { type: 'Low Vision', label: 'Baja visibilidad' } });

const legend: [SeatsTypesType, string][] = [
  ['Price A', '15 €'],
  ['Price B', '18 €'],
  ['Price C', '26 €'],
  ['Price D', '28 €'],
  ['Unavailable', 'No disponible'],
  ['Selected', 'Seleccionada'],
  ['Low Vision', 'Baja visibilidad'],
];

/** Leyenda del plano: el texto visible acompaña al icono, que queda decorativo. */
export const Leyenda = meta.story({
  render: () => (
    <ul className="seats-types-stories__legend" aria-label="Leyenda del plano">
      {legend.map(([type, text]) => (
        <li key={type}>
          <SeatsTypes type={type} />
          {type.startsWith('Price') ? `Tarifa ${type.slice(-1)}, ${text}` : text}
        </li>
      ))}
    </ul>
  ),
  play: (ctx) =>
    withScreenReader(ctx, async (sr) => {
      await expect(ctx.canvas.getAllByRole('listitem')).toHaveLength(7);
      await expect(ctx.canvas.queryAllByRole('img')).toHaveLength(0);
      // El lector lee el texto de cada tipo y no anuncia los iconos
      await sr.expectSpoken('list, Leyenda del plano');
      for (const item of ['Tarifa A, 15 €', 'Tarifa B, 18 €', 'Tarifa C, 26 €', 'Tarifa D, 28 €', 'No disponible', 'Seleccionada', 'Baja visibilidad']) {
        await sr.nextUntil(item);
      }
      await sr.expectNeverSpoken('image');
    }),
});
