import preview from '../../../.storybook/preview';
import { figmaDesign } from '../../../.storybook/figma';
import { expect, within } from 'storybook/test';
import { SeatsTypes, type SeatsTypesType } from './SeatsTypes';
import './SeatsTypes.stories.css';
import { withScreenReader } from '../../test/screenReader';

const meta = preview.meta({
  component: SeatsTypes,
  parameters: { design: figmaDesign('116:21404'), layout: 'centered' },
});

/** Con `label` es una imagen con ese nombre. */
const namedImage = async ({ canvasElement, args }: { canvasElement: HTMLElement; args: { label?: string } }) => {
  await expect(within(canvasElement).getByRole('img', { name: args.label })).toBeVisible();
};

/** Tarifa A (15 €): color y letra. */
export const PriceA = meta.story({ name: 'Price A', args: { type: 'Price A', label: 'Tarifa A' }, play: namedImage });
export const PriceB = meta.story({ name: 'Price B', args: { type: 'Price B', label: 'Tarifa B' }, play: namedImage });
export const PriceC = meta.story({ name: 'Price C', args: { type: 'Price C', label: 'Tarifa C' }, play: namedImage });
export const PriceD = meta.story({ name: 'Price D', args: { type: 'Price D', label: 'Tarifa D' }, play: namedImage });

/** Butaca seleccionada: fondo oscuro e icono ✓. */
export const Selected = meta.story({ args: { type: 'Selected', label: 'Seleccionada' }, play: namedImage });

/** Butaca no disponible: gris, sin contenido. */
export const Unavailable = meta.story({ args: { type: 'Unavailable', label: 'No disponible' }, play: namedImage });

/** Butaca de baja visibilidad: mitad rellena. */
export const LowVision = meta.story({ name: 'Low Vision', args: { type: 'Low Vision', label: 'Baja visibilidad' }, play: namedImage });

const legend: [SeatsTypesType, string][] = [
  ['Price A', '15 €'],
  ['Price B', '18 €'],
  ['Price C', '26 €'],
  ['Price D', '28 €'],
  ['Unavailable', 'No disponible'],
  ['Selected', 'Seleccionada'],
  ['Low Vision', 'Baja visibilidad'],
];

/**
 * El lector de pantalla no lo anuncia: sin `label` el icono lleva `aria-hidden="true"` y se trata como decorativo.
 * Úsalo así solo cuando un texto junto a él ya diga la tarifa o el estado.
 */
export const SinLabel = meta.story({
  name: 'Sin label',
  args: { type: 'Price A' },
  parameters: {
    // Nota de la pestaña «Lector de pantalla»: explica por qué el icono no anuncia nada
    screenReader: {
      note: {
        title: 'Oculto a los lectores de pantalla, a propósito',
        body: `Sin \`label\`, SeatsTypes lleva \`aria-hidden="true"\`: el lector no lo anuncia, y por eso esta historia no anuncia nada. No es un fallo.

Úsalo así solo cuando un texto junto al icono ya diga la tarifa o el estado, como en la leyenda del plano: si el icono también se leyera, se oiría dos veces.

Si el icono es lo único que lo dice, pon \`label="Tarifa A"\`: se anuncia como imagen con ese nombre.`,
      },
    },
  },
  play: async ({ canvasElement }) => {
    await expect(within(canvasElement).queryByRole('img')).toBeNull();
    await expect(canvasElement.querySelector('.seats-types')).toHaveAttribute('aria-hidden', 'true');
  },
});

/** Leyenda del plano: el texto visible acompaña al icono, que queda decorativo. */
export const Leyenda = meta.story({
  render: () => (
    <ul className="seats-types-stories__legend" role="list" aria-label="Leyenda del plano">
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
