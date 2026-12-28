/**
 * Visuales de la documentación de MapSeats (frame «Documentation MapSeats» de Figma).
 * Se montan con los componentes reales; encima solo se dibujan las anotaciones.
 * Son ilustraciones: no se pueden enfocar ni pulsar y cada una tiene su descripción en texto.
 * Los números de posición son coordenadas del plano, como en seatData.ts; los estilos, solo tokens.
 */
import type { ReactNode } from 'react';
import { Button } from '../Button/Button';
import { Icon } from '../Icon/Icon';
import { MapZones } from '../MapZones/MapZones';
import { NavBar } from '../NavBar/NavBar';
import { Notification } from '../Notification/Notification';
import { SeatsTypes } from '../SeatsTypes/SeatsTypes';
import { Ticket } from '../Ticket/Ticket';
import { TimerAdvice } from '../TimerAdvice/TimerAdvice';
import { Tooltip } from '../Tooltip/Tooltip';
import { MapPMR } from './MapPMR';
import { MapSeats, seatLabel } from './MapSeats';
import { SeatFocusRing, SeatShape, seatClassName } from './SeatShape';
import { getSeats, PRICES, ZONES, type MapState, type MapZone, type Rate, type Seat, type SeatStatus } from './seatData';
import './MapSeats.docs.css';

const RATES: Rate[] = ['A', 'B', 'C', 'D'];

/** Marco de una ilustración: se lee como una imagen con su descripción y nada dentro es interactivo. */
function Figure({ label, children, plain = false }: { label: string; children: ReactNode; plain?: boolean }) {
  return (
    <div className={`sb-unstyled ms-doc${plain ? ' ms-doc--plain' : ''}`}>
      <div role="img" aria-label={label} className="ms-doc__content">
        <div inert className="ms-doc__inert">{children}</div>
      </div>
    </div>
  );
}

/* ---------- Butaca suelta ---------- */

type SeatLook = { rate?: Rate; status?: SeatStatus; lowVision?: boolean; focus?: boolean; letter?: boolean };

function DocSeat({ rate = 'A', status = 'available', lowVision = false, focus, letter = true, large }: SeatLook & { large?: boolean }) {
  const seat = { rate, status, lowVision, pmr: false };
  return (
    <svg viewBox="0 0 24 24" className={`ms-doc__seat${large ? ' ms-doc__seat--large' : ''}${letter ? '' : ' ms-doc__seat--no-letter'}`}>
      <g className={seatClassName(seat)}>
        <SeatShape seat={seat} />
      </g>
      {focus && <SeatFocusRing />}
    </svg>
  );
}

/** Cursor de mano para ilustrar el hover. */
function Pointer() {
  return (
    <svg viewBox="0 0 24 24" className="ms-doc__pointer">
      <path d="M9 3.5a1.5 1.5 0 0 1 3 0V10l5.6 1.1a2 2 0 0 1 1.6 2.2l-.7 5.4a3 3 0 0 1-3 2.600h-4.200a3 3 0 0 1-2.400-1.2L5 15.500a1.5 1.5 0 0 1 2.2-2L9 15Z" />
    </svg>
  );
}

function SeatWithTooltip({ look, hover, lowVision, unavailable }: { look: SeatLook; hover?: boolean; lowVision?: boolean; unavailable?: boolean }) {
  return (
    <div className="ms-doc__tip-example">
      <Tooltip
        text="Patio de butacas"
        rowNumber="00"
        seatNumber="00"
        price="15,00"
        rate="A"
        type={lowVision ? 'Low Vision' : 'Normal'}
        available={unavailable ? 'No' : 'Yes'}
      />
      <span className="ms-doc__target">
        <DocSeat {...look} focus={!hover} />
        {hover && <Pointer />}
      </span>
    </div>
  );
}

const Bracket = ({ children }: { children: ReactNode }) => <p className="ms-doc__bracket"><span>{children}</span></p>;

/* ---------- Estados interactivos ---------- */

export function EstadosButaca() {
  const row = (lowVision: boolean, focus = false) =>
    RATES.map((rate) => <DocSeat key={rate} rate={rate} lowVision={lowVision} focus={focus} />);
  const tips = (hover: boolean) => (
    <div className="ms-doc__row ms-doc__row--bottom">
      <SeatWithTooltip hover={hover} look={{}} />
      <SeatWithTooltip hover={hover} look={{ lowVision: true }} lowVision />
      <SeatWithTooltip hover={hover} look={{ status: 'unavailable' }} unavailable />
    </div>
  );
  return (
    <Figure label="Estados de una butaca: Default con las tarifas A a D en visibilidad normal y baja; Selected, oscura con ✓; Unavailable, gris y vacía; Focus, con doble anillo; Hover, con cursor de mano y tooltip; y foco con tooltip.">
      <div className="ms-doc__states">
        <div className="ms-doc__group">
          <div className="ms-doc__seats-grid">{row(false)}{row(true)}</div>
          <Bracket>Default</Bracket>
        </div>
        <div className="ms-doc__group">
          <div className="ms-doc__seats-line"><DocSeat status="selected" /></div>
          <Bracket>Selected</Bracket>
        </div>
        <div className="ms-doc__group">
          <div className="ms-doc__seats-line"><DocSeat status="unavailable" /></div>
          <Bracket>Unavailable</Bracket>
        </div>
        <div className="ms-doc__group">
          <div className="ms-doc__seats-grid ms-doc__seats-grid--focus">
            {row(false, true)}
            <DocSeat status="selected" focus />
            <DocSeat status="unavailable" focus />
            {row(true, true)}
          </div>
          <Bracket>Focus</Bracket>
        </div>
      </div>
      <p className="ms-doc__hint">Primera fila: visibilidad normal. Segunda fila: visibilidad baja.</p>
      {tips(true)}
      <Bracket>Hover</Bracket>
      {tips(false)}
      <Bracket>Focus + tooltip</Bracket>
    </Figure>
  );
}

/* ---------- Independencia del color ---------- */

export function IndependenciaColor() {
  const items: [SeatLook, string][] = [
    [{}, 'letra'],
    [{ status: 'selected' }, 'icono'],
    [{ status: 'unavailable' }, 'sin forma'],
  ];
  return (
    <Figure label="Cada butaca se diferencia por el color y además por la forma: la disponible lleva la letra de la tarifa, la seleccionada el icono ✓ y la no disponible va vacía.">
      <div className="ms-doc__anatomy">
        {items.map(([look, shape]) => (
          <div key={shape} className="ms-doc__anatomy-row">
            <DocSeat {...look} large />
            <div className="ms-doc__anatomy-notes">
              <span className="ms-doc__lead"><span className="ms-doc__note">Elemento diferencial mediante color</span></span>
              <span className="ms-doc__lead"><span className="ms-doc__note">Elemento diferencial mediante forma ({shape})</span></span>
            </div>
          </div>
        ))}
      </div>
    </Figure>
  );
}

/* ---------- Leyenda ---------- */

/** Leyenda visible del plano. Aquí es contenido real, no una ilustración. */
export function Leyenda() {
  return (
    <div className="sb-unstyled ms-doc__legend">
      <p className="ms-doc__legend-title">Disponibles:</p>
      <ul className="ms-doc__legend-prices">
        {RATES.map((r) => (
          <li key={r}><SeatsTypes type={`Price ${r}`} label={`Tarifa ${r}`} /> {PRICES[r]}€</li>
        ))}
      </ul>
      <ul className="ms-doc__legend-types">
        <li><SeatsTypes type="Unavailable" /> No disponible</li>
        <li><SeatsTypes type="Low Vision" /> Baja visibilidad</li>
        <li><SeatsTypes type="Selected" /> Seleccionada</li>
        <li><span className="ms-doc__pmr"><span /><MapPMR /></span> Movilidad reducida</li>
      </ul>
    </div>
  );
}

/* ---------- Plano con anotaciones ---------- */

function findSeat(zone: MapZone, state: MapState, x: number, y: number): Seat {
  return getSeats(zone, state).find((s) => s.x === x && s.y === y)!;
}

/**
 * El plano real con una capa de anotaciones encima. `top`, `bottom` y `side` dejan hueco alrededor;
 * `overlay` y `children` usan las coordenadas del plano.
 */
function AnnotatedMap({
  zone,
  state = 'Various',
  top = 0,
  bottom = 0,
  side = 16,
  overlay,
  children,
}: {
  zone: MapZone;
  state?: MapState;
  top?: number;
  bottom?: number;
  side?: number;
  overlay?: ReactNode;
  children?: ReactNode;
}) {
  const { width, height } = ZONES[zone];
  return (
    <div className="ms-doc__map" style={{ width: width + side * 2, height: height + top + bottom }}>
      <div className="ms-doc__map-origin" style={{ left: side, top, width, height }}>
        <MapSeats zone={zone} state={state} />
        <svg className="ms-doc__overlay" width={width} height={height}>{overlay}</svg>
        {children}
      </div>
    </div>
  );
}

const Ring = ({ x, y }: { x: number; y: number }) => (
  <g transform={`translate(${x} ${y})`}><SeatFocusRing /></g>
);
const Marker = ({ x, y }: { x: number; y: number }) => (
  <rect className="ms-doc__marker" x={x - 2} y={y - 2} width="28" height="28" rx="8" />
);
const Leader = ({ x, y1, y2 }: { x: number; y1: number; y2: number }) => (
  <line className="ms-doc__leader" x1={x} y1={y1} x2={x} y2={y2} />
);

/** Etiqueta centrada en `x`; con `above` crece hacia arriba desde `y`. */
function Note({ x, y, above, wide, children }: { x: number; y: number; above?: boolean; wide?: boolean; children: ReactNode }) {
  return (
    <span className={`ms-doc__note ms-doc__note--floating${above ? ' ms-doc__note--above' : ''}${wide ? ' ms-doc__note--wide' : ''}`} style={{ left: x, top: y }}>
      {children}
    </span>
  );
}

function Keys({ x, y, keys }: { x: number; y: number; keys: string[] }) {
  return (
    <span className="ms-doc__keys ms-doc__keys--floating" style={{ left: x, top: y }}>
      {keys.map((k) => <kbd key={k} className="ms-doc__key">{k}</kbd>)}
    </span>
  );
}

/* ---------- Semántica y lectores de pantalla ---------- */

const spoken = (zone: MapZone, s: Seat) =>
  `🔈 ${seatLabel(ZONES[zone].name, s)}, ${
    s.status === 'unavailable' ? 'botón, atenuado' : `botón de activación, ${s.status === 'selected' ? 'pulsado' : 'no pulsado'}`
  }`;

export function SemanticaEntresuelo() {
  const free = findSeat('3', 'Various', 180, 31);
  const selected = findSeat('3', 'Various', 228, 44);
  const unavailable = findSeat('3', 'Various', 429, 32);
  const { arrow, stage } = ZONES['3'];
  return (
    <Figure label={`Plano del Entresuelo con lo que anuncia el lector de pantalla. Butaca libre: ${spoken('3', free)}. Seleccionada: ${spoken('3', selected)}. No disponible: ${spoken('3', unavailable)}. La flecha lleva aria-hidden y el escenario se anuncia «Ubicación del escenario».`}>
      <AnnotatedMap
        zone="3"
        top={104}
        bottom={56}
        overlay={
          <>
            <Leader x={free.x + 12} y1={-16} y2={free.y} />
            <Leader x={unavailable.x + 12} y1={-16} y2={unavailable.y} />
            <Leader x={selected.x + 12} y1={selected.y + 24} y2={104} />
            <line className="ms-doc__leader" x1={arrow!.x + 48} y1={arrow!.y + 20} x2={arrow!.x + 108} y2={arrow!.y + 20} />
            <Leader x={stage.x + stage.width / 2} y1={stage.y + stage.height} y2={stage.y + stage.height + 24} />
          </>
        }
      >
        <Note x={free.x + 12} y={-16} above wide>{spoken('3', free)}</Note>
        <Note x={unavailable.x + 12} y={-16} above wide>{spoken('3', unavailable)}</Note>
        <Note x={selected.x + 12} y={104} wide>{spoken('3', selected)}</Note>
        <Note x={arrow!.x + 164} y={arrow!.y + 9}>aria-hidden="true"</Note>
        <Note x={stage.x + stage.width / 2} y={stage.y + stage.height + 24}>🔈 Ubicación del escenario</Note>
      </AnnotatedMap>
    </Figure>
  );
}

export function SemanticaPMR() {
  const pmr = findSeat('1', 'Various', 624, 200);
  const { stage } = ZONES['1'];
  return (
    <Figure label={`Plano del Patio de butacas. La butaca de movilidad reducida se anuncia: ${spoken('1', pmr)}. El icono de silla de ruedas lleva aria-hidden.`}>
      <AnnotatedMap
        zone="1"
        top={16}
        bottom={112}
        overlay={
          <>
            <Ring x={pmr.x} y={pmr.y} />
            <Leader x={pmr.x + 12} y1={pmr.y + 24} y2={stage.y + stage.height + 24} />
            <Leader x={pmr.x + 36} y1={pmr.y + 24} y2={pmr.y + 72} />
            <Leader x={stage.x + 240} y1={stage.y + stage.height} y2={stage.y + stage.height + 24} />
          </>
        }
      >
        <Note x={pmr.x + 48} y={pmr.y + 72}>aria-hidden="true"</Note>
        <Note x={stage.x + 240} y={stage.y + stage.height + 24}>🔈 Ubicación del escenario</Note>
        <Note x={pmr.x - 40} y={stage.y + stage.height + 24} wide>{spoken('1', pmr)}</Note>
      </AnnotatedMap>
    </Figure>
  );
}

/* ---------- Navegación por teclado ---------- */

export function TecladoEntrada() {
  return (
    <Figure label="Al pulsar Tab, el foco entra en la primera butaca del plano, la de la esquina superior izquierda.">
      <AnnotatedMap zone="1" top={72} overlay={<><Ring x={40} y={0} /><Marker x={40} y={0} /><Leader x={52} y1={-24} y2={-2} /></>}>
        <Keys x={52} y={-62} keys={['Tab ⇥']} />
      </AnnotatedMap>
    </Figure>
  );
}

export function TecladoFlechas() {
  return (
    <Figure label="Desde una butaca, flecha derecha pasa a la siguiente de la fila, flecha abajo baja a la fila inferior y flecha derecha vuelve a avanzar un asiento.">
      <AnnotatedMap
        zone="1"
        top={72}
        overlay={
          <>
            <Marker x={64} y={0} />
            <Marker x={88} y={0} />
            <Marker x={88} y={24} />
            <Marker x={112} y={24} />
            <Ring x={112} y={24} />
            <Leader x={76} y1={-24} y2={-2} />
            <Leader x={100} y1={-24} y2={-2} />
            <Leader x={100} y1={50} y2={72} />
          </>
        }
      >
        <Keys x={88} y={-62} keys={['→', '↓']} />
        <Keys x={100} y={72} keys={['→']} />
      </AnnotatedMap>
    </Figure>
  );
}

export function TecladoSeleccion() {
  const selected = { rate: 'D' as const, status: 'selected' as const, lowVision: false, pmr: false };
  return (
    <Figure label="Con el foco en una butaca, Enter o Espacio la selecciona y el foco se queda en ella.">
      <AnnotatedMap
        zone="1"
        top={16}
        overlay={
          <>
            <g transform="translate(208 200)" className={seatClassName(selected)}><SeatShape seat={selected} /></g>
            <Ring x={208} y={200} />
            <Marker x={208} y={200} />
            <Leader x={220} y1={174} y2={198} />
          </>
        }
      >
        <Keys x={220} y={136} keys={['↵ Enter', '␣ Espacio']} />
      </AnnotatedMap>
    </Figure>
  );
}

export function TecladoTooltip() {
  const seat = findSeat('1', 'Various', 208, 200);
  const price = PRICES[seat.rate].toLocaleString('es-ES', { minimumFractionDigits: 2 });
  return (
    <Figure label={`Al entrar el foco en una butaca aparece su tooltip: Patio de butacas, Fila ${seat.row}, Asiento ${seat.number}, ${price} euros.`}>
      <AnnotatedMap zone="1" top={16} overlay={<Ring x={seat.x} y={seat.y} />}>
        <span className="ms-doc__floating-tooltip" style={{ left: seat.x + 12, top: seat.y - 8 }}>
          <Tooltip text="Patio de butacas" rowNumber={seat.row} seatNumber={seat.number} price={price} rate={seat.rate} />
        </span>
      </AnnotatedMap>
    </Figure>
  );
}

/* ---------- Controles del plano ---------- */

const zoomControls = (
  <div className="ms-doc__controls">
    <Button variant="Secondary" size="M" type="Icon" icon="Add" aria-label="Ampliar plano" />
    <Button variant="Secondary" size="M" type="Icon" icon="Remove" aria-label="Reducir plano" />
    <span className="ms-doc__controls-reset">
      <Button variant="Secondary" size="M" type="Icon" icon="Reset" aria-label="Restablecer vista" />
    </span>
  </div>
);

export function ControlesPlano() {
  return (
    <Figure label="Controles del plano: botones Ampliar, Reducir y Restablecer.">
      <div className="ms-doc__center">{zoomControls}</div>
    </Figure>
  );
}

/* ---------- Do's y Don'ts ---------- */

/** Ilustración pequeña dentro de un consejo: solo imagen con su descripción. */
function Mini({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div role="img" aria-label={label} className="sb-unstyled ms-doc__mini">
      <div inert className="ms-doc__row">{children}</div>
    </div>
  );
}

const KeyGroup = ({ keys }: { keys: string[] }) => (
  <span className="ms-doc__keys">{keys.map((k) => <kbd key={k} className="ms-doc__key">{k}</kbd>)}</span>
);

const allSeats = (letter: boolean) => (
  <>
    {RATES.map((r) => <DocSeat key={r} rate={r} letter={letter} />)}
    <DocSeat status="selected" letter={letter} />
    <DocSeat status="unavailable" />
  </>
);

export const doExamples = {
  forma: <Mini label="Butacas A, B, C y D con su letra, una seleccionada con ✓ y una no disponible vacía.">{allSeats(true)}</Mini>,
  teclado: (
    <Mini label="Teclas de flecha para moverse entre butacas y Tab para salir del plano.">
      <KeyGroup keys={['←', '→', '↑', '↓']} />
      <KeyGroup keys={['Tab ⇥']} />
    </Mini>
  ),
  tooltip: (
    <Mini label="El tooltip aparece igual al pasar el ratón y al enfocar con teclado.">
      <SeatWithTooltip hover look={{}} />
      <SeatWithTooltip look={{}} />
    </Mini>
  ),
  noDisponible: (
    <Mini label="Una butaca no disponible recibe el foco y se anuncia: Entresuelo, Fila 1, Asiento 5, No disponible, botón, atenuado.">
      <div className="ms-doc__stack">
        <span className="ms-doc__note ms-doc__note--narrow">🔈 Entresuelo, Fila 1, Asiento 5, No disponible, botón, atenuado</span>
        <DocSeat status="unavailable" focus />
      </div>
    </Mini>
  ),
  anuncio: (
    <Mini label="Al seleccionar se anuncia: Asiento 8, Fila 5 añadido. Total: 1 entrada.">
      <div className="ms-doc__stack">
        <span className="ms-doc__note ms-doc__note--narrow">🔈 Asiento 8, Fila 5 añadido. Total: 1 entrada</span>
        <DocSeat status="selected" />
      </div>
    </Mini>
  ),
};

export const dontExamples = {
  soloColor: <Mini label="Mal: círculos que solo se distinguen por el color, sin letra ni icono.">{allSeats(false)}</Mini>,
  tabular: (
    <Mini label="Mal: recorrer las butacas una a una con Tab y Mayúsculas más Tab.">
      <KeyGroup keys={['Tab ⇥']} />
      <KeyGroup keys={['Tab ⇥', '⇧']} />
    </Mini>
  ),
  soloHover: (
    <Mini label="Mal: el tooltip solo aparece al pasar el ratón.">
      <SeatWithTooltip hover look={{}} />
    </Mini>
  ),
  saltos: (
    <Mini label="Mal: con la flecha derecha el foco salta de una butaca libre a otra, ignorando las tres ocupadas que hay en medio.">
      <div className="ms-doc__stack ms-doc__stack--start">
        <KeyGroup keys={['→']} />
        <span className="ms-doc__seats-line">
          <span className="ms-doc__skip-from"><DocSeat rate="B" /></span>
          <DocSeat status="unavailable" />
          <DocSeat status="unavailable" />
          <DocSeat status="unavailable" />
          <DocSeat rate="B" focus />
        </span>
      </div>
    </Mini>
  ),
  focoCarrito: (
    <Mini label="Mal: al seleccionar una butaca, el foco salta al botón del carrito de la barra de navegación.">
      <div className="ms-doc__navbar"><NavBar homeHref="#" giftCardHref="#" cartHref="#" withTickets="Yes" ticketCount={1} /></div>
    </Mini>
  ),
};

/* ---------- Composición y grupos de zonas ---------- */

/** Vista de una zona: «Volver a zonas», título, plano y controles. */
function ZoneView({
  zone,
  state = 'Default',
  title = ZONES[zone].name,
  focus,
  notice,
}: {
  zone: MapZone;
  state?: MapState;
  title?: string;
  focus?: boolean;
  notice?: ReactNode;
}) {
  const first = getSeats(zone, state).sort((a, b) => a.y - b.y || a.x - b.x)[0];
  return (
    <div className="ms-doc__view">
      {notice}
      <span className={focus ? 'ms-doc__force-focus' : undefined}>
        <Button variant="Secondary" size="M" type="Icon + text" icon="Back">Volver a zonas</Button>
      </span>
      <p className="ms-doc__view-title">{title}</p>
      <div className="ms-doc__view-map">
        <AnnotatedMap zone={zone} state={state} overlay={focus && <Ring x={first.x} y={first.y} />} />
        {zoomControls}
      </div>
    </div>
  );
}

function ZonesView({ soldOut, focusPatio, notes }: { soldOut?: ('1' | '2' | '3')[]; focusPatio?: boolean; notes?: ReactNode }) {
  return (
    <div className="ms-doc__view">
      <p className="ms-doc__view-title">Selecciona una zona</p>
      <div className={`ms-doc__zones${focusPatio ? ' ms-doc__zones--focus-patio' : ''}`}>
        <MapZones soldOut={soldOut} />
        {notes}
      </div>
    </div>
  );
}

export function PasoMapZones() {
  return (
    <Figure label="Paso 1: plano general del teatro con Entresuelo, Patio de butacas, Palco Entresuelo, una zona no disponible con trama rayada y el escenario.">
      <div className="ms-doc__center"><MapZones /></div>
    </Figure>
  );
}

export function PasoMapSeats() {
  return (
    <Figure label="Paso 2: vista del Palco Entresuelo con el botón «Volver a zonas», el título de la zona, su plano de butacas y los controles de ampliación.">
      <ZoneView zone="2" />
    </Figure>
  );
}

export function TransicionFoco() {
  return (
    <>
      <Figure label="Antes: en «Selecciona una zona», el Patio de butacas tiene el foco." plain>
        <ZonesView focusPatio />
      </Figure>
      <Figure label="Después: se abre el plano del Patio de butacas con el foco en «Volver a zonas»; el siguiente Tab entra en la primera butaca." plain>
        <ZoneView zone="1" focus />
      </Figure>
    </>
  );
}

export function ZonaAgotadaEnMapZones() {
  return (
    <Figure label="Plano de zonas con el Palco Entresuelo agotado, en gris. Lleva aria-disabled y se anuncia «Palco Entresuelo, butacas agotadas»." plain>
      <ZonesView
        soldOut={['2']}
        notes={
          <div className="ms-doc__zones-notes">
            <span className="ms-doc__note">aria-disabled="true"</span>
            <span className="ms-doc__note">🔈 Palco Entresuelo, butacas agotadas</span>
          </div>
        }
      />
    </Figure>
  );
}

export function ZonaAgotadaAccesoDirecto() {
  return (
    <Figure label="Acceso directo a una zona agotada: una Notification informativa encima, el botón «Volver a zonas» y el plano con todas las butacas no disponibles." plain>
      <ZoneView
        zone="1"
        state="SoldOut"
        notice={<Notification type="Info">No hay butacas disponibles en la zona “Patio de butacas”</Notification>}
      />
    </Figure>
  );
}

export function ZonaNoDisponible() {
  return (
    <Figure label="La zona rayada de la derecha, Palco Entresuelo Impares, no recibe el foco ni tiene interacción." plain>
      <ZonesView
        notes={
          <div className="ms-doc__zones-notes ms-doc__zones-notes--end">
            <span className="ms-doc__note">Zona rayada: sin foco ni interacción</span>
          </div>
        }
      />
    </Figure>
  );
}

/* ---------- Sincronización con Ticket y Notification ---------- */

type Entry = { row: number; seat: number; pmr?: boolean };

function OrderPanel({ entries, total, warning, annotated }: { entries: Entry[]; total: string; warning?: boolean; annotated?: boolean }) {
  const section = (note: string, className: string, children: ReactNode) => (
    <div className="ms-doc__panel-section">
      <div className={className}>{children}</div>
      {annotated && <span className="ms-doc__panel-note"><span className="ms-doc__note">{note}</span></span>}
    </div>
  );
  return (
    <div className="ms-doc__panel">
      {section('Leyenda plano', 'ms-doc__panel-block', <Leyenda />)}
      {section(
        'Aviso contador tiempo',
        'ms-doc__panel-block ms-doc__panel-block--tight',
        <>
          <TimerAdvice timeLeft={594} />
          {warning && <Notification type="Warning" dismissible="Yes" onDismiss={() => {}}>Butacas no contiguas</Notification>}
        </>,
      )}
      {section(
        'Tickets entradas seleccionadas en plano',
        'ms-doc__panel-block ms-doc__panel-block--tight',
        <>
          <ul className="ms-doc__tickets" role="list" aria-label="Entradas seleccionadas">
            {entries.map((e) => (
              <Ticket
                key={e.seat}
                zone="Patio de butacas"
                rate="D"
                row={e.row}
                seat={e.seat}
                seatType={e.pmr ? 'Movilidad reducida' : 'Estándar'}
                price={28}
                onDelete={() => {}}
              />
            ))}
          </ul>
          <p className="ms-doc__fees"><span>Gastos de gestión</span><span>3,80 €</span></p>
        </>,
      )}
      {section(
        'Resumen compra y precio · Acción continuar',
        'ms-doc__panel-block ms-doc__panel-block--total',
        <>
          <p className="ms-doc__total"><span className="ms-doc__count"><Icon name="Ticket" /> {entries.length} Entradas</span><strong>{total}</strong></p>
          <Button className="ms-doc__pay">Continuar con el pago</Button>
        </>,
      )}
    </div>
  );
}

export function ResumenConEntradas() {
  return (
    <Figure label="Panel de resumen con cuatro partes: leyenda del plano, aviso con el contador de tiempo, un Ticket por cada butaca seleccionada (Patio de butacas, fila 10, asientos 1 y 3) y el total con el botón «Continuar con el pago».">
      <OrderPanel annotated total="59,80 €" entries={[{ row: 10, seat: 1 }, { row: 10, seat: 3 }]} />
    </Figure>
  );
}

export function ResumenNoContiguas() {
  return (
    <Figure label="Con butacas que no están juntas aparece una Notification de aviso «Butacas no contiguas» encima de los tickets.">
      <OrderPanel warning total="87,80 €" entries={[{ row: 10, seat: 21, pmr: true }, { row: 10, seat: 1 }, { row: 10, seat: 3 }]} />
    </Figure>
  );
}
