import { useId, type KeyboardEvent } from 'react';
import './MapZones.css';

export type ZoneId = '1' | '2' | '3';

export interface MapZonesProps {
  /** Zonas agotadas: se muestran en Surface/Disabled con el texto «Butacas agotadas» y se anuncian «butacas agotadas». */
  soldOut?: ZoneId[];
  /** Se llama al elegir una zona disponible. */
  onSelect?: (zone: ZoneId) => void;
  className?: string;
}

const NAMES: Record<ZoneId, string> = { '1': 'Patio de butacas', '2': 'Palco Entresuelo', '3': 'Entresuelo' };

/* Interlínea de Figma entre el nombre de la zona y «Butacas agotadas» */
const LINE = 28;

/* Formas de Figma «MapZones» (coordenadas del plano desplazadas 171px para incluir la etiqueta del palco) */
const SHAPES: Record<ZoneId, { d: string; transform: string; label: { x: number; y: number }; soldOutY?: number }> = {
  '3': {
    transform: 'translate(171 0)',
    d: 'M 394.553 63.857 C 355.514 21.467 300.978 0 232.592 0 L 224.540 0 C 153.528 0 97.551 22.092 58.332 65.668 C 7.427 122.098 0.072 199.088 0 237.493 L 63.404 237.493 C 63.404 228.254 64.038 215.845 65.940 201.987 C 69.744 174.995 79.617 136.771 105.432 108.058 C 132.152 78.440 172.187 63.404 224.540 63.404 L 232.592 63.404 C 282.410 63.404 321.186 77.896 347.815 106.609 C 385.586 147.278 392.379 207.693 393.285 237.574 L 456.779 237.574 C 455.783 199.088 446.997 120.558 394.553 63.857 Z',
    label: { x: 228.5, y: 32 },
    // En el arco, las dos líneas suben para caber dentro de la banda
    soldOutY: 18,
  },
  '1': {
    transform: 'translate(242 70)',
    d: 'M 161.232 0 C 208.678 0 245.608 14.170 270.969 42.244 C 306.942 82.008 313.412 141.079 314.275 170.295 L 314.817 343 L 166.073 343 L 166.073 342.783 L 0 342.783 L 0 178.993 L 0.098 170.216 C 0.098 161.183 0.701 149.049 2.513 135.499 C 6.136 109.108 15.539 71.735 40.124 43.661 C 65.572 14.701 103.701 0 153.563 0 L 161.232 0 Z',
    label: { x: 157.5, y: 172 },
  },
  '2': { transform: 'translate(171 244)', d: 'M 0 0 H 64 V 169 H 0 Z', label: { x: 0, y: 0 } },
};

/**
 * Plano general del teatro para elegir zona. Cada zona es un botón con su nombre;
 * las agotadas siguen recibiendo el foco y se anuncian como «butacas agotadas» con `aria-disabled`.
 * La zona de impares (sombreada) no se puede comprar y está oculta a los lectores.
 *
 * @alias ZoneMap, Plano del teatro
 */
export function MapZones({ soldOut = [], onSelect, className }: MapZonesProps) {
  // Un id por plano: con dos en la misma página, la trama no se repite
  const hatchId = `map-zones-hatch-${useId().replace(/[^\w-]/g, '')}`;
  const activate = (zone: ZoneId) => {
    if (!soldOut.includes(zone)) onSelect?.(zone);
  };
  const onKeyDown = (e: KeyboardEvent, zone: ZoneId) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      activate(zone);
    }
  };

  return (
    <div role="group" aria-label="Plano del teatro: elige una zona" className={['map-zones', className].filter(Boolean).join(' ')}>
      <svg viewBox="0 0 628 472" width="628" className="map-zones__svg">
        <defs>
          <pattern id={hatchId} width="8" height="8" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
            <rect className="map-zones__hatch-bg" width="8" height="8" />
            <rect className="map-zones__hatch-line" width="2" height="8" />
          </pattern>
        </defs>

        {(['3', '1', '2'] as ZoneId[]).map((zone) => {
          const shape = SHAPES[zone];
          const disabled = soldOut.includes(zone);
          const labelY = (disabled && shape.soldOutY) || shape.label.y;
          return (
            <g
              key={zone}
              role="button"
              tabIndex={0}
              aria-label={disabled ? `${NAMES[zone]}, butacas agotadas` : NAMES[zone]}
              aria-disabled={disabled || undefined}
              className={['map-zones__zone', disabled && 'map-zones__zone--disabled'].filter(Boolean).join(' ')}
              onClick={() => activate(zone)}
              onKeyDown={(e) => onKeyDown(e, zone)}
            >
              <g transform={shape.transform}>
                <path className="map-zones__focus" d={shape.d} />
                <path className="map-zones__shape" d={shape.d} />
                {zone !== '2' && (
                  <g aria-hidden="true">
                    <text className="map-zones__label" x={shape.label.x} y={labelY}>
                      {NAMES[zone]}
                    </text>
                    {/* El espacio separa las dos líneas para que se lean como dos palabras */}
                    {disabled && ' '}
                    {disabled && (
                      <text className="map-zones__label" x={shape.label.x} y={labelY + LINE}>
                        Butacas agotadas
                      </text>
                    )}
                  </g>
                )}
              </g>
              {zone === '2' && (
                <g aria-hidden="true">
                  <text className="map-zones__label map-zones__label--outside" x="0" y="334.5">
                    {NAMES[zone]}
                  </text>
                  <line className="map-zones__leader" x1="156" y1="334.5" x2="202" y2="334.5" />
                  {disabled && ' '}
                  {disabled && (
                    <text className="map-zones__label map-zones__label--outside" x="0" y={334.5 + LINE}>
                      Butacas agotadas
                    </text>
                  )}
                </g>
              )}
            </g>
          );
        })}

        {/* Palco de impares: siempre no disponible */}
        <rect className="map-zones__odd" x="564" y="244" width="64" height="169" fill={`url(#${hatchId})`} aria-hidden="true" />

        <g role="img" aria-label="Ubicación del escenario" transform="translate(242 420)">
          <rect className="map-zones__stage" x="1" y="1" width="313" height="50" />
          <text className="map-zones__stage-text" x="157.5" y="26" aria-hidden="true">Escenario</text>
        </g>
      </svg>
    </div>
  );
}
