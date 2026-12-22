import preview from '../../../.storybook/preview';
import { figmaDesign } from '../../../.storybook/figma';
import { expect } from 'storybook/test';
import { Tooltip } from './Tooltip';
import { withScreenReader } from '../../test/screenReader';

const meta = preview.meta({
  component: Tooltip,
  parameters: {
    design: figmaDesign('356:57909'),
    layout: 'centered',
    // Nota de la pestaña «Lector de pantalla»: explica por qué el Tooltip no anuncia nada
    screenReader: {
      note: {
        title: 'Oculto a los lectores de pantalla, a propósito',
        body: `El Tooltip lleva \`aria-hidden="true"\`: el lector no lo anuncia, y por eso esta historia no anuncia nada. No es un fallo.

Todo lo que muestra (zona, fila, asiento, tarifa, precio, baja visibilidad, movilidad reducida o «No disponible») ya está en el nombre accesible de la butaca del plano (MapSeats). Al llegar a una butaca, el lector dice: \`button, Palco Entresuelo, Fila 2, Asiento 12, Tarifa A, 15 euros, not pressed\`. Si el Tooltip también se leyera, se oiría todo dos veces en cada butaca.

Por eso no sigue el patrón Tooltip de la ARIA APG (\`role="tooltip"\` con \`aria-describedby\`), pensado para un tooltip que añade información.

Si lo usas fuera de MapSeats, pon esa información en el nombre accesible del elemento que lo abre: si no, se pierde para quien usa lector de pantalla.`,
      },
    },
  },
  args: { text: 'Patio de butacas', rowNumber: 7, seatNumber: 12, price: '15,00', rate: 'A' },
});

/** Butaca normal disponible: zona, fila, asiento y precio exacto. */
export const Normal = meta.story({
  play: (ctx) =>
    withScreenReader(ctx, async (sr) => {
      // Oculto a los lectores: la información ya está en el nombre accesible de la butaca
      await expect(ctx.canvasElement.querySelector('.tooltip')).toHaveAttribute('aria-hidden', 'true');
      await sr.next();
      await sr.expectNeverSpoken('Patio de butacas');
    }),
});

/** Butaca de baja visibilidad. */
export const BajaVisibilidad = meta.story({ name: 'Low Vision', args: { type: 'Low Vision' } });

/** Butaca de movilidad reducida. */
export const MovilidadReducida = meta.story({ name: 'PMR', args: { type: 'PMR', rate: 'D', price: '28,00' } });

/** Butaca no disponible: fondo Sunken y «No disponible» en lugar del precio. */
export const NoDisponible = meta.story({ name: 'No disponible', args: { available: 'No' } });

/** Baja visibilidad y no disponible. */
export const BajaVisibilidadNoDisponible = meta.story({ name: 'Low Vision · No disponible', args: { type: 'Low Vision', available: 'No' } });

/** Movilidad reducida y no disponible. */
export const MovilidadReducidaNoDisponible = meta.story({ name: 'PMR · No disponible', args: { type: 'PMR', available: 'No' } });

/** Aunque se pase `aria-hidden={false}` desde JavaScript, el Tooltip sigue oculto a los lectores. */
export const SiempreOculto = meta.story({
  name: 'Siempre oculto al lector',
  tags: ['!dev', '!autodocs'],
  render: (args) => <Tooltip {...args} {...({ 'aria-hidden': false } as object)} />,
  play: async ({ canvasElement }) => {
    await expect(canvasElement.querySelector('.tooltip')).toHaveAttribute('aria-hidden', 'true');
  },
});
