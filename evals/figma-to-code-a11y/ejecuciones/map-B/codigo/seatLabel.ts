import { PRICES, ZONES, type MapZone, type Seat } from './seatData';

/** Nombre accesible completo de una butaca: zona, fila, asiento, tarifa, características y precio (o «No disponible»). */
export function seatLabel(zone: MapZone, seat: Seat): string {
  const where = `${ZONES[zone].name}, Fila ${seat.row}, Asiento ${seat.number}`;
  if (seat.status === 'unavailable') return `${where}, No disponible`;
  return [
    where,
    `Tarifa ${seat.rate}`,
    seat.lowVision && 'Baja visibilidad',
    seat.pmr && 'Plaza de movilidad reducida',
    `${PRICES[seat.rate]} euros`,
  ]
    .filter(Boolean)
    .join(', ');
}
