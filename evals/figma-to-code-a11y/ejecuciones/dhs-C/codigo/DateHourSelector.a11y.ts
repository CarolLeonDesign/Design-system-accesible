import type { A11yContract } from '../../a11y/contract';

/** Contrato de accesibilidad de DateHourSelector. Ver la skill /figma-to-code. */
export default {
  component: 'DateHourSelector',
  figma: 'https://www.figma.com/design/PRuMLMUFA37ZjOFAmy5YD4/?node-id=110-3908',
  apg: {
    pattern: 'Button',
    url: 'https://www.w3.org/WAI/ARIA/apg/patterns/button/',
    examples: ['https://www.w3.org/WAI/ARIA/apg/patterns/button/examples/button/'],
    consultedOn: '2026-12-14',
  },
  nativeElement: '<button type="button"> nativo con aria-pressed (botón conmutable) dentro de un contenedor role="group". Ya es enfocable y responde a Intro y Espacio.',
  roles: [
    { part: 'Grupo de tarjetas', element: 'div', role: 'group', attrs: ['aria-label'], notes: 'El nombre da contexto: «Hora de la función del viernes 23 de octubre».' },
    { part: 'Contenedor (DateHourSelector)', element: 'button', attrs: ['type="button"', 'aria-pressed', 'aria-label', 'tabindex'], notes: 'Nombre por defecto: su texto visible («18:00 Desde 18,00 €») más la disponibilidad en texto oculto (sr-only); con aria-label se sustituye por la fecha completa.' },
    { part: 'Fecha u hora y Precio desde', element: 'span', notes: 'Su texto visible es el nombre accesible del botón.' },
    { part: 'Disponibilidad en texto', element: 'span', attrs: ['class="sr-only"'], notes: 'Solo con Availability shape=Yes: «poca disponibilidad» o «disponibilidad moderada», oculto a la vista.' },
    { part: 'Indicador de disponibilidad (Availability)', element: 'svg', attrs: ['aria-hidden="true"'], notes: 'Decorativa: la disponibilidad se lee en el texto oculto («poca disponibilidad») y se explica en la leyenda visible.' },
  ],
  states: [
    { attr: 'aria-pressed', rule: '"true" solo en la tarjeta seleccionada (Selected=Yes) y "false" en las demás. El texto no cambia con el estado.' },
    { attr: 'tabindex', rule: 'Roving tabindex en el grupo: 0 en la tarjeta seleccionada (o la primera si no hay) y -1 en las demás. Mientras se recorre con las flechas, el 0 sigue al foco.' },
  ],
  keyboard: [
    { keys: ['Tab'], action: 'Entra en el grupo por la tarjeta seleccionada (o la primera si ninguna lo está). Una sola parada de Tab para todo el grupo.', story: 'Teclado' },
    { keys: ['Shift+Tab'], action: 'Sale del grupo hacia atrás; al volver a entrar, el foco vuelve a la tarjeta seleccionada.', story: 'Teclado' },
    { keys: ['ArrowRight', 'ArrowDown'], action: 'Mueve el foco a la tarjeta siguiente sin seleccionarla. Desde la última vuelve a la primera.', story: 'Teclado' },
    { keys: ['ArrowLeft', 'ArrowUp'], action: 'Mueve el foco a la tarjeta anterior sin seleccionarla. Desde la primera va a la última.', story: 'Teclado' },
    { keys: ['Home'], action: 'Mueve el foco a la primera tarjeta.', story: 'Teclado', optional: true },
    { keys: ['End'], action: 'Mueve el foco a la última tarjeta.', story: 'Teclado', optional: true },
    { keys: ['Enter'], action: 'Selecciona la tarjeta enfocada y deselecciona la anterior.', story: 'Teclado' },
    { keys: [' '], action: 'Selecciona la tarjeta enfocada y deselecciona la anterior.', story: 'Teclado' },
  ],
  focus: [
    'Roving tabindex: solo una tarjeta está en el orden de tabulación; al entrar en el grupo es la seleccionada.',
    'Las flechas mueven el foco sin seleccionar; la selección es siempre una acción explícita (Intro o Espacio).',
    'El foco muestra el «Focus style» (doble anillo), distinto del borde de selección de 2px.',
  ],
  wcag: [
    { id: '1.3.1', name: 'Información y relaciones', level: 'A', how: 'Las tarjetas se agrupan en un role="group" con nombre y la selección se expone con aria-pressed.' },
    { id: '1.4.1', name: 'Uso del color', level: 'A', how: 'La disponibilidad se distingue por la forma (círculo o triángulo), con leyenda visible y texto en el nombre accesible; la selección cambia también el grosor del borde.' },
    { id: '1.4.11', name: 'Contraste no textual', level: 'AA', how: 'Las formas de Availability alcanzan al menos 3:1 sobre blanco (Moderate con borde blanco, en el límite).' },
    { id: '2.1.1', name: 'Teclado', level: 'A', how: 'Tab, flechas, Inicio, Fin, Intro y Espacio cubren todo el grupo.' },
    { id: '2.4.7', name: 'Foco visible', level: 'AA', how: '«Focus style» en la tarjeta; outline del sistema en alto contraste.' },
    { id: '2.5.8', name: 'Tamaño del objetivo (mínimo)', level: 'AA', how: 'La tarjeta mide 116 × 60px, por encima de 24 × 24px.' },
    { id: '4.1.2', name: 'Nombre, función y valor', level: 'A', how: 'Nombre completo con fecha u hora, precio desde y disponibilidad; el estado es aria-pressed.' },
  ],
  deviations: [
    {
      apg: 'La ficha de Figma pide a la vez un radiogroup (APG Radio Group: las flechas seleccionan) y aria-pressed con «Espacio o Intro selecciona».',
      decision: 'Grupo role="group" de botones con aria-pressed y roving tabindex: las flechas mueven el foco sin seleccionar; Intro y Espacio seleccionan.',
      reason: 'Es coherente con TicketSelector, con aria-pressed de la ficha y con «Espacio o Intro selecciona»; la selección explícita evita cambiar de función sin querer al recorrer el grupo.',
      approvedBy: 'Carol',
      date: '2026-12-14',
    },
  ],
  manualChecks: [
    'VoiceOver + Safari: al entrar en el grupo anuncia «18:00 Desde 18,00 €, botón de activación» (o la fecha completa si se pasa aria-label) y el nombre del grupo.',
    'NVDA + Firefox: con las flechas anuncia cada tarjeta; con Intro o Espacio la anuncia como pulsada. La forma de Availability no se anuncia por separado.',
    'Zoom al 200 % y 320 px: las tarjetas pasan a varias filas sin solaparse y el texto no se corta.',
    'Alto contraste de Windows: el borde de la tarjeta seleccionada, el foco y las formas de disponibilidad siguen siendo visibles.',
  ],
} satisfies A11yContract;
