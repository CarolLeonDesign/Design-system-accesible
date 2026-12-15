import preview from '../../../.storybook/preview';
import { expect } from 'storybook/test';
import { Tooltip } from './Tooltip';
import { withScreenReader } from '../../test/screenReader';

const meta = preview.meta({
  component: Tooltip,
  parameters: { layout: 'centered' },
  tags: ['autodocs'],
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
