/** Butaca suelta para los ejemplos de Do's y Don'ts de MapSeats. */
import { SeatsTypes, type SeatsTypesType } from '../SeatsTypes/SeatsTypes';

const NAMES: Record<SeatsTypesType, string> = {
  'Price A': 'Tarifa A',
  'Price B': 'Tarifa B',
  'Price C': 'Tarifa C',
  'Price D': 'Tarifa D',
  Selected: 'Seleccionada',
  Unavailable: 'No disponible',
  'Low Vision': 'Baja visibilidad',
};

export function Seat({ type, focus = false }: { type: SeatsTypesType; focus?: boolean }) {
  return (
    <span className={`map-seats-demo${focus ? ' map-seats-demo--focus' : ''}`}>
      <SeatsTypes type={type} label={focus ? `${NAMES[type]}, con foco` : NAMES[type]} />
    </span>
  );
}
