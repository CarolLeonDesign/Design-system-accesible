/*
 * Posición de las butacas de «MapSeats» en Figma (esquina superior izquierda de cada butaca de 24px,
 * en el sistema de coordenadas de cada zona). Son datos del plano, no medidas de diseño.
 * Figma no numera filas ni asientos: la numeración se calcula aquí (fila 1 = la más cercana al escenario
 * y asientos desde el centro hacia los laterales: los impares a la derecha y los pares a la izquierda).
 */

export type Rate = 'A' | 'B' | 'C' | 'D';
export type SeatStatus = 'available' | 'selected' | 'unavailable';
export type MapZone = '1' | '2' | '3';
export type MapState = 'Default' | 'SoldOut' | 'Various';

export interface Seat {
  id: string;
  x: number;
  y: number;
  row: number;
  number: number;
  rate: Rate;
  lowVision: boolean;
  pmr: boolean;
  status: SeatStatus;
  /** Fila visual para moverse con las flechas, cuando difiere de la numeración (zona 3: 1 = la curva, 2 = las 6 butacas de arriba). */
  navRow?: number;
}

export interface ZoneLayout {
  name: string;
  width: number;
  height: number;
  stage: { x: number; y: number; width: number; height: number };
  /** Flecha decorativa hacia el escenario (Icon / GoDown, 40px). */
  arrow?: { x: number; y: number };
  /** Coordenada x del centro del plano: a su derecha los asientos son impares y a su izquierda, pares. */
  centre: number;
}

export const PRICES: Record<Rate, number> = { A: 15, B: 18, C: 26, D: 28 };

export const ZONES: Record<MapZone, ZoneLayout> = {
  '1': { name: 'Patio de butacas', width: 736, height: 452, centre: 368, stage: { x: 0, y: 400, width: 736, height: 52 } },
  '2': { name: 'Palco Entresuelo', width: 307, height: 284, centre: 24, stage: { x: 48, y: 232, width: 259, height: 52 } },
  '3': {
    name: 'Entresuelo',
    width: 736,
    height: 336,
    centre: 368,
    stage: { x: 72, y: 284, width: 592, height: 52 },
    arrow: { x: 348, y: 188 },
  },
};

type RawSeat = { x: number; y: number; rate: Rate; lowVision?: boolean; pmr?: boolean; row: number; navRow?: number };
const key = (x: number, y: number) => `${x},${y}`;
const range = (from: number, to: number) => Array.from({ length: (to - from) / 24 + 1 }, (_, i) => from + i * 24);

/* ---------- Zona 1: Patio de butacas (bloques izquierdo y derecho, paso de 24px) ---------- */
const zone1Rows: { y: number; left: [number, number]; right: [number, number]; rate: Rate; lowVision?: number[] }[] = [
  { y: 0, left: [40, 328], right: [384, 672], rate: 'B', lowVision: [40, 136, 160, 304, 600, 624, 648, 672] },
  { y: 24, left: [40, 328], right: [384, 672], rate: 'B', lowVision: [40, 64, 88, 136, 304, 624, 648] },
  { y: 48, left: [64, 328], right: [384, 648], rate: 'C', lowVision: [88, 624] },
  { y: 72, left: [88, 328], right: [384, 624], rate: 'C' },
  { y: 96, left: [88, 328], right: [384, 624], rate: 'D' },
  { y: 120, left: [88, 328], right: [384, 624], rate: 'D' },
  { y: 144, left: [88, 328], right: [384, 624], rate: 'D' },
  { y: 200, left: [88, 328], right: [384, 624], rate: 'D' },
  { y: 224, left: [64, 328], right: [384, 648], rate: 'D' },
  { y: 248, left: [64, 328], right: [384, 648], rate: 'D' },
  { y: 272, left: [88, 328], right: [384, 624], rate: 'D' },
  { y: 296, left: [112, 328], right: [384, 600], rate: 'D' },
  { y: 320, left: [88, 328], right: [384, 624], rate: 'C' },
  { y: 344, left: [88, 328], right: [384, 624], rate: 'C' },
];
const zone1Pmr = new Set([key(624, 96), key(624, 200)]);
const zone1: RawSeat[] = zone1Rows.flatMap((r, i) =>
  [...range(...r.left), ...range(...r.right)].map((x) => ({
    x,
    y: r.y,
    rate: r.rate,
    lowVision: r.lowVision?.includes(x),
    pmr: zone1Pmr.has(key(x, r.y)),
    row: zone1Rows.length - i,
  })),
);

/* ---------- Zona 2: Palco Entresuelo (2 filas verticales de 6 butacas) ----------
 * Fila 1: las 6 butacas C (columna de la derecha). Fila 2: las 6 butacas A (columna de la izquierda). */
const zone2Ys = [0, 24, 64, 88, 128, 152];
const zone2: RawSeat[] = zone2Ys.flatMap((y) => [
  { x: 0, y, rate: 'A' as const, row: 2 },
  { x: 24, y, rate: 'C' as const, row: 1 },
]);

/* ---------- Zona 3: Entresuelo (curva) ----------
 * Son 2 filas: la 1 es la curva, de izquierda a derecha (2 C baja visibilidad, 4 C, 16 D y 3 C),
 * y la 2 son las 6 butacas C de arriba. */
const zone3Groups: { row: number; rate: Rate; seats: [number, number][]; lowVision?: [number, number][] }[] = [
  {
    row: 1,
    rate: 'D',
    seats: [
      [158, 63], [181, 57], [204, 50], [228, 44], [251, 38], [274, 32], [297, 26], [320, 19],
      [383, 19], [406, 26], [429, 32], [453, 38], [476, 44], [499, 50], [522, 57], [545, 63],
    ],
  },
  { row: 2, rate: 'C', seats: [[180, 31], [204, 25], [227, 19], [250, 12], [273, 6], [296, 0]] },
  {
    row: 1,
    rate: 'C',
    seats: [[3, 147], [24, 135], [45, 123], [65, 111], [86, 99], [107, 87]],
    lowVision: [[3, 147], [24, 135]],
  },
  { row: 1, rate: 'C', seats: [[599, 87], [620, 99], [641, 111]] },
];
const zone3: RawSeat[] = zone3Groups.flatMap((g) =>
  g.seats.map(([x, y]) => ({
    x,
    y,
    rate: g.rate,
    row: g.row,
    navRow: g.row,
    lowVision: g.lowVision?.some(([lx, ly]) => lx === x && ly === y),
  })),
);

/* ---------- Ocupación de la variante State=Various ---------- */
const various: Record<MapZone, { selected: string[]; unavailable: string[] }> = {
  '1': {
    selected: [384, 408, 432, 456].map((x) => key(x, 96)),
    unavailable: [
      ...[432, 456, 480].map((x) => key(x, 0)),
      ...[112, 184, 256, 280].map((x) => key(x, 72)),
      ...[...range(384, 504), 576, 600].map((x) => key(x, 144)),
      ...range(112, 328).map((x) => key(x, 224)),
      ...[384, 408, 480].map((x) => key(x, 272)),
      ...range(384, 528).map((x) => key(x, 344)),
    ],
  },
  '2': { selected: [key(0, 64), key(0, 88), key(24, 152)], unavailable: [key(24, 0), key(24, 24)] },
  '3': {
    selected: [key(204, 50), key(228, 44)],
    unavailable: [key(429, 32), key(453, 38), key(65, 111), key(86, 99), key(107, 87)],
  },
};

const RAW: Record<MapZone, RawSeat[]> = { '1': zone1, '2': zone2, '3': zone3 };

/** Butacas de una zona con la ocupación de la variante `State` de Figma. */
export function getSeats(zone: MapZone, state: MapState): Seat[] {
  const raw = RAW[zone];
  const occupancy = various[zone];
  // Numeración desde el centro hacia los laterales: impares a la derecha (1, 3, 5…) y pares a la izquierda (2, 4, 6…)
  const centre = ZONES[zone].centre;
  const numbers = new Map<RawSeat, number>();
  const byRow = new Map<number, RawSeat[]>();
  raw.forEach((s) => byRow.set(s.row, [...(byRow.get(s.row) ?? []), s]));
  byRow.forEach((seats) => {
    const side = (right: boolean) =>
      seats.filter((s) => s.x + 12 > centre === right).sort((a, b) => (right ? a.x - b.x : b.x - a.x) || b.y - a.y);
    side(true).forEach((s, i) => numbers.set(s, 2 * i + 1));
    side(false).forEach((s, i) => numbers.set(s, 2 * i + 2));
  });

  return raw.map((s) => {
    const k = key(s.x, s.y);
    let status: SeatStatus = 'available';
    if (state === 'SoldOut') status = 'unavailable';
    else if (state === 'Various') {
      if (occupancy.selected.includes(k)) status = 'selected';
      else if (occupancy.unavailable.includes(k)) status = 'unavailable';
    }
    const number = numbers.get(s)!;
    return {
      id: `${s.row}-${number}`,
      x: s.x,
      y: s.y,
      row: s.row,
      number,
      rate: s.rate,
      lowVision: Boolean(s.lowVision),
      pmr: Boolean(s.pmr),
      status,
      navRow: s.navRow,
    };
  });
}
