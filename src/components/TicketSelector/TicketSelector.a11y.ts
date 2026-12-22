import type { A11yContract } from '../../a11y/contract';

/** Contrato de accesibilidad de TicketSelector. Ver la skill /figma-to-code. */
export default {
  component: 'TicketSelector',
  approval: { approvedBy: 'Carol', date: '2026-12-09' },
  apg: {
    pattern: 'Button',
    url: 'https://www.w3.org/WAI/ARIA/apg/patterns/button/',
    examples: ['https://www.w3.org/WAI/ARIA/apg/patterns/button/examples/button/'],
    consultedOn: '2026-12-09',
  },
  nativeElement: '<button type="button"> nativo con aria-pressed (botón conmutable), dentro de un <li> de una lista <ul>.',
  roles: [
    { part: 'Lista de zonas', element: 'ul', attrs: ['aria-label="Zonas entradas"'], notes: 'La pone quien usa el componente: el lector anuncia «lista, 3 elementos».' },
    { part: 'Tarjeta (TicketSelector)', element: 'button', attrs: ['type="button"', 'aria-pressed', 'aria-disabled'] },
    { part: 'Rango de precios', element: 'span', attrs: ['aria-hidden="true"'], notes: 'El visible «18,00 € - 28,00 €» se oculta y se lee «de 18,00 € a 28,00 €».' },
  ],
  states: [
    { attr: 'aria-pressed', rule: '"true" solo en la zona seleccionada (Selected=Yes) y "false" en las demás. El texto no cambia con el estado.' },
    { attr: 'aria-disabled', rule: '"true" en una zona agotada (State=Disable). Sigue recibiendo el foco para que se sepa por qué no está disponible, pero no se selecciona.' },
  ],
  keyboard: [
    { keys: ['Tab', 'Shift+Tab'], action: 'Cada zona es una parada de Tab, también las agotadas.', story: 'Teclado' },
    { keys: ['Enter'], action: 'Selecciona la zona y deselecciona la anterior. En una zona agotada no hace nada.', story: 'Teclado' },
    { keys: [' '], action: 'Selecciona la zona y deselecciona la anterior. En una zona agotada no hace nada.', story: 'Teclado' },
    { keys: ['ArrowDown', 'ArrowUp'], action: 'No hacen nada: la lista no se recorre con flechas.', story: 'Teclado' },
  ],
  focus: [
    'Todas las tarjetas están en el orden de tabulación (sin roving tabindex).',
    'Si al seleccionar la zona cambia el mapa, quien usa el componente lleva el foco al inicio del nuevo contenido (APG Button: cambio de contexto).',
  ],
  wcag: [
    { id: '4.1.2', name: 'Nombre, función y valor', level: 'A', how: 'Botón con aria-pressed y aria-disabled.' },
    { id: '1.3.1', name: 'Información y relaciones', level: 'A', how: 'Las zonas son una lista con nombre: se anuncia la posición («1 de 3»).' },
    { id: '2.1.1', name: 'Teclado', level: 'A', how: 'Tab, Enter y Espacio, nativos.' },
    { id: '1.4.1', name: 'Uso del color', level: 'A', how: 'La selección cambia el grosor del borde y el agotado se dice con texto («Entradas agotadas»).' },
    { id: '1.4.3', name: 'Contraste (mínimo)', level: 'AA', how: 'Disponibilidad en Status/Info/text accent: 5,1:1.' },
    { id: '1.4.11', name: 'Contraste sin texto', level: 'AA', how: 'Borde Accent de la selección: 4,9:1.' },
  ],
  deviations: [
    {
      apg: 'La APG recomienda el patrón Radio Group (radiogroup, radio, aria-checked y flechas) para elegir una sola opción.',
      decision: 'Botones conmutables con aria-pressed en una lista, cada uno con su parada de Tab.',
      reason: 'Decisión de diseño del sistema: el mismo modelo que DateHourSelector.',
      approvedBy: 'Carol',
      date: '2026-12-09',
    },
  ],
  manualChecks: [
    'VoiceOver + Safari: anuncia «Patio de butacas de 18,00 € a 28,00 €, 24 entradas disponibles, botón de alternar, no pulsado, 1 de 3».',
    'Zona agotada: se anuncia «atenuado» o «no disponible» y Enter/Espacio no la seleccionan.',
    'Zoom al 200 %: el rango de precios y la disponibilidad no se cortan.',
  ],
} satisfies A11yContract;
