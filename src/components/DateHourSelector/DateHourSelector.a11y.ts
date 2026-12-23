import type { A11yContract } from '../../a11y/contract';

/** Contrato de accesibilidad de DateHourSelector. Ver la skill /figma-to-code. */
export default {
  component: 'DateHourSelector',
  approval: { approvedBy: 'Carol', date: '2026-12-09' },
  apg: {
    pattern: 'Button',
    url: 'https://www.w3.org/WAI/ARIA/apg/patterns/button/',
    examples: ['https://www.w3.org/WAI/ARIA/apg/patterns/button/examples/button/'],
    consultedOn: '2026-12-09',
  },
  nativeElement: '<button type="button"> nativo con aria-pressed (botón conmutable). Ya es enfocable y se activa con Enter y Espacio.',
  roles: [
    { part: 'Grupo (calendario)', element: 'div', role: 'group', attrs: ['aria-labelledby'], notes: 'Lo pone quien usa el componente; apunta al título del mes («Octubre 2026»).' },
    { part: 'Tarjeta (DateHourSelector)', element: 'button', attrs: ['type="button"', 'aria-pressed'] },
    { part: 'Fecha u hora completa', element: 'span', attrs: ['class="sr-only"'], notes: 'Va después del texto visible: el nombre empieza por lo que se ve (2.5.3) y añade la fecha completa y la disponibilidad.' },
    { part: 'Availability', element: 'svg', attrs: ['aria-hidden="true"'], notes: 'La disponibilidad ya está en el nombre en texto.' },
    { part: 'Leyenda de disponibilidad (AvailabilityLegend)', element: 'ul', attrs: ['role="list"', 'aria-label="Leyenda de disponibilidad"'], notes: 'Visible siempre que haya indicadores, encima del calendario. Cada elemento lleva la forma (aria-hidden) y su texto.' },
  ],
  states: [
    { attr: 'aria-pressed', rule: '"true" solo en la tarjeta seleccionada del grupo (Selected=Yes) y "false" en las demás. El texto no cambia con el estado.' },
  ],
  keyboard: [
    { keys: ['Tab'], action: 'Entra en el calendario por la tarjeta seleccionada (o por la última que tuvo el foco). Desde ella, Tab sale del calendario: el grupo es una sola parada.', story: 'Teclado' },
    { keys: ['Shift+Tab'], action: 'Vuelve al calendario, a la última tarjeta que tuvo el foco.', story: 'Teclado' },
    { keys: ['ArrowRight', 'ArrowDown'], action: 'Mueve el foco a la función siguiente, sin seleccionarla. En la última se queda.', story: 'Teclado' },
    { keys: ['ArrowLeft', 'ArrowUp'], action: 'Mueve el foco a la función anterior, sin seleccionarla. En la primera se queda.', story: 'Teclado' },
    { keys: ['Home'], action: 'Mueve el foco a la primera función.', story: 'Teclado' },
    { keys: ['End'], action: 'Mueve el foco a la última función.', story: 'Teclado' },
    { keys: [' '], action: 'Selecciona la tarjeta con foco (aria-pressed="true") y deselecciona la anterior.', story: 'Teclado' },
    { keys: ['Enter'], action: 'Selecciona la tarjeta con foco (aria-pressed="true") y deselecciona la anterior.', story: 'Teclado' },
  ],
  focus: [
    'Roving tabindex con useRovingFocus (src/a11y/useRovingFocus.ts): solo una tarjeta del calendario tiene tabindex="0".',
    'Las flechas mueven el foco sin seleccionar; seleccionar es siempre Enter o Espacio. El foco no da la vuelta en los extremos.',
    'Al seleccionar, el foco se queda en la tarjeta.',
  ],
  wcag: [
    { id: '1.3.1', name: 'Información y relaciones', level: 'A', how: 'La leyenda es una lista con nombre que une cada forma con su significado.' },
    { id: '4.1.2', name: 'Nombre, función y valor', level: 'A', how: 'Botón con aria-pressed: se anuncia «botón de alternar, pulsado / no pulsado».' },
    { id: '2.5.3', name: 'Etiqueta en el nombre', level: 'A', how: 'El nombre empieza por el texto visible («23 Desde 15,00 €») y añade la fecha completa.' },
    { id: '2.1.1', name: 'Teclado', level: 'A', how: 'Tab entra y sale del calendario; flechas, Inicio y Fin lo recorren; Enter y Espacio seleccionan.' },
    { id: '2.4.3', name: 'Orden del foco', level: 'A', how: 'El calendario es una sola parada de Tab y las flechas siguen el orden de las fechas.' },
    { id: '1.4.1', name: 'Uso del color', level: 'A', how: 'La selección cambia también el grosor del borde (1px → 2px); la disponibilidad usa forma y texto, explicados en la leyenda visible.' },
    { id: '1.4.11', name: 'Contraste sin texto', level: 'AA', how: 'Formas de Availability ≥ 3:1. Moderate se mide contra su borde blanco (≈ 3:1, en el límite), así que no depende del fondo de la tarjeta, tampoco del rosa de Active.' },
    { id: '2.5.8', name: 'Tamaño del objetivo (mínimo)', level: 'AA', how: 'Área de 116 × 60px.' },
  ],
  deviations: [
    {
      apg: 'La APG recomienda el patrón Radio Group (radiogroup, radio, aria-checked) para elegir una sola opción, donde las flechas mueven y seleccionan a la vez.',
      decision: 'Botones conmutables con aria-pressed en un role="group". Las flechas solo mueven el foco y Enter o Espacio seleccionan.',
      reason: 'Decisión de diseño del sistema, igual que en TicketSelector. Las flechas son obligatorias porque así lo define la ficha de Figma: «Tab entra al calendario en la fecha seleccionada y con las flechas va pasando de día».',
      approvedBy: 'Carol',
      date: '2026-12-09',
    },
    {
      apg: 'En la APG, solo el patrón Toolbar recorre botones con flechas (con role="toolbar").',
      decision: 'Se usa el modelo de foco de Toolbar (roving tabindex, flechas, Inicio y Fin) pero el contenedor sigue siendo role="group" con el nombre del mes.',
      reason: 'Un calendario de funciones no es una barra de herramientas: role="toolbar" anunciaría algo que no es.',
      approvedBy: 'Carol',
      date: '2026-12-09',
    },
  ],
  manualChecks: [
    'Con lector de pantalla, comprobar que se descubre que las flechas recorren el calendario (si no, añadir una instrucción con aria-describedby, como en MapSeats).',
    'VoiceOver + Safari: anuncia «23 Desde 15,00 €, viernes 23 de octubre de 2026, poca disponibilidad, botón de alternar, no pulsado».',
    'VoiceOver + Safari: antes del calendario se oye «Leyenda de disponibilidad, lista, 2 elementos» con «Poca disponibilidad» y «Disponibilidad moderada», sin anunciar las formas.',
    'Al pulsar Espacio el lector anuncia «pulsado» y la tarjeta anterior pasa a «no pulsado».',
    'Zoom al 200 % y 320 px: las tarjetas pasan a varias filas sin solaparse.',
  ],
} satisfies A11yContract;
