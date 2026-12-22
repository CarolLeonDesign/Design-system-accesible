import type { A11yContract } from '../../a11y/contract';

/**
 * Contrato de accesibilidad de MapZones. Ver la skill /figma-to-code.
 */
export default {
  component: 'MapZones',
  approval: { approvedBy: 'Carol', date: '2026-12-22' },
  figma: 'https://www.figma.com/design/PRuMLMUFA37ZjOFAmy5YD4/Proyecto---Curso-weAAAre?node-id=116-10649',
  apg: {
    pattern: 'Button',
    url: 'https://www.w3.org/WAI/ARIA/apg/patterns/button/',
    consultedOn: '2026-12-22',
  },
  nativeElement:
    'No hay un elemento nativo para una zona irregular dentro de un SVG: cada zona es un <g role="button" tabindex="0"> que implementa Enter y Espacio.',
  roles: [
    { part: 'Contenedor', element: 'div', role: 'group', attrs: ['aria-label="Plano del teatro: elige una zona"'] },
    { part: 'Zona (_MapZone1, 2 y 3)', element: 'g', role: 'button', attrs: ['aria-label', 'tabindex="0"', 'aria-disabled'], notes: 'El nombre es el de la zona; si está agotada añade «butacas agotadas».' },
    { part: 'Texto de zona y línea guía', element: 'text, line', attrs: ['aria-hidden="true"'], notes: 'El nombre ya está en el botón.' },
    { part: 'Zona de impares (_MapZone4)', element: 'rect', attrs: ['aria-hidden="true"'], notes: 'Nunca disponible: sin foco ni interacción.' },
    { part: 'Escenario (_MapEscenario)', element: 'g', role: 'img', attrs: ['aria-label="Ubicación del escenario"'] },
  ],
  states: [
    { attr: 'aria-disabled', rule: '"true" en la zona agotada: recibe el foco, pero no se puede elegir.' },
  ],
  keyboard: [
    { keys: ['Tab', 'Shift+Tab'], action: 'Recorre las zonas en orden: Entresuelo, Patio de butacas y Palco Entresuelo. Cada una es una parada.', story: 'Teclado' },
    { keys: ['Enter', ' '], action: 'Elige la zona.', story: 'Teclado' },
    { keys: ['Enter', ' '], action: 'En una zona agotada no hace nada.', story: 'TecladoAgotada' },
  ],
  focus: [
    'Tres paradas de Tab, sin flechas.',
    'Al elegir una zona, quien usa el componente mueve el foco a «Volver a zonas»; al volver, a la zona elegida.',
    'El anillo de foco mantiene su grosor aunque el plano se reduzca.',
  ],
  wcag: [
    { id: '1.1.1', name: 'Contenido no textual', level: 'A', how: 'Cada zona y el escenario tienen nombre en texto.' },
    { id: '1.3.1', name: 'Información y relaciones', level: 'A', how: 'Grupo con nombre y un botón por zona.' },
    { id: '1.4.1', name: 'Uso del color', level: 'A', how: 'La zona agotada muestra el texto «Butacas agotadas», además del cambio de color.' },
    { id: '1.4.3', name: 'Contraste (mínimo)', level: 'AA', how: 'Text/Inverse sobre Surface/Accent ≈ 5:1. La zona agotada está inactiva y queda exenta (≈ 2,7:1).' },
    { id: '1.4.10', name: 'Reflujo', level: 'AA', how: 'A 320px el plano se reduce sin desplazamiento horizontal.' },
    { id: '2.1.1', name: 'Teclado', level: 'A', how: 'Tab, Enter y Espacio.' },
    { id: '2.4.7', name: 'Foco visible', level: 'AA', how: 'Anillo de dos tonos que sigue la forma de la zona.' },
    { id: '2.5.3', name: 'Etiqueta en el nombre', level: 'A', how: 'El nombre contiene el texto visible: la zona y, si está agotada, «butacas agotadas».' },
    { id: '2.5.8', name: 'Tamaño del objetivo (mínimo)', level: 'AA', how: 'La zona más pequeña mide 33 × 86px a 320px.' },
    { id: '4.1.2', name: 'Nombre, función y valor', level: 'A', how: 'Botón con nombre y aria-disabled.' },
  ],
  deviations: [
    {
      apg: 'Figma (ficha MapSeats, criterios QA): la zona agotada no se puede alcanzar con el teclado.',
      decision: 'Recibe el foco con aria-disabled="true", como piden las guías de la misma ficha.',
      reason: 'Así se oye por qué no se puede elegir.',
      approvedBy: 'Carol',
      date: '2026-12-22',
    },
  ],
  manualChecks: [
    'VoiceOver + Safari: anuncia el grupo «Plano del teatro: elige una zona» y cada zona como botón.',
    'Zona agotada: «Palco Entresuelo, butacas agotadas, atenuado» y Enter no cambia la vista.',
    'La zona de impares no recibe el foco ni se anuncia.',
    'A 320px y con zoom al 200 %: el plano cabe y los nombres se leen (se reducen a unos 10 u 11px, aceptado).',
    'Alto contraste oscuro: se leen todos los nombres, también el de fuera del palco, y se ve el foco.',
  ],
} satisfies A11yContract;
