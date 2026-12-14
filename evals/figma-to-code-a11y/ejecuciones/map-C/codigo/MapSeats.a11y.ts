import type { A11yContract } from '../../a11y/contract';

/** Contrato de accesibilidad de MapSeats. Ver la skill /figma-to-code. */
export default {
  component: 'MapSeats',
  figma: 'https://www.figma.com/design/PRuMLMUFA37ZjOFAmy5YD4/?node-id=116-18122',
  apg: {
    pattern: 'Grid (Data Grid) · layout grid',
    url: 'https://www.w3.org/WAI/ARIA/apg/patterns/grid/',
    examples: ['https://www.w3.org/WAI/ARIA/apg/patterns/grid/examples/layout-grids/'],
    consultedOn: '2026-12-14',
  },
  nativeElement:
    'Cada butaca es un <button type="button"> nativo (enfocable, Enter y Espacio). HTML no tiene un grid interactivo nativo: el plano usa role="grid" > role="row" > role="gridcell" sobre elementos de SVG.',
  roles: [
    { part: 'Contenedor del plano', element: 'g (SVG)', role: 'grid', attrs: ['aria-label'], notes: 'Nombre: «Plano de butacas: <zona>».' },
    { part: 'Fila', element: 'g (SVG)', role: 'row', notes: 'Fila visual: en la zona 3 la curva y las 6 butacas de arriba son dos filas.' },
    { part: 'Celda', element: 'g (SVG)', role: 'gridcell' },
    { part: 'Butaca disponible o seleccionada', element: 'button', attrs: ['type="button"', 'aria-pressed', 'aria-label', 'tabindex'], notes: 'aria-label: zona, fila, asiento, tarifa, baja visibilidad o movilidad reducida si aplica y precio.' },
    { part: 'Butaca no disponible', element: 'button', attrs: ['aria-disabled="true"', 'aria-label', 'tabindex'], notes: 'Sin aria-pressed. Sigue recibiendo el foco para informar de por qué no se puede elegir.' },
    { part: 'Referencia de escenario', element: 'g (SVG)', role: 'img', attrs: ['aria-label="Ubicación del escenario"'], notes: 'La flecha ↓ de la zona 3 lleva aria-hidden="true".' },
    { part: 'Tooltip', element: 'div', attrs: ['aria-hidden="true"'], notes: 'La misma información está en el aria-label: se evita la doble lectura.' },
    { part: 'Anuncio de la selección', element: 'p', role: 'status', notes: '«Asiento 8, Fila 5 añadido. Total: 1 entrada».' },
  ],
  states: [
    { attr: 'aria-pressed', rule: '"true" en la butaca seleccionada y "false" en la disponible. No existe en las no disponibles.' },
    { attr: 'aria-disabled', rule: '"true" solo en las butacas no disponibles (no se usa disabled para que reciban el foco).' },
    { attr: 'tabindex', rule: 'Roving tabindex: 0 en la última butaca enfocada (al inicio, la de la esquina superior izquierda) y -1 en las demás.' },
  ],
  keyboard: [
    { keys: ['Tab'], action: 'Una sola parada en la tabulación: el foco entra en una butaca del plano y el siguiente Tab sale del mapa.', story: 'Teclado' },
    { keys: ['ArrowRight'], action: 'Mueve el foco a la butaca siguiente de la misma fila, saltando los pasillos.', story: 'Teclado' },
    { keys: ['ArrowLeft'], action: 'Mueve el foco a la butaca anterior de la misma fila.', story: 'Teclado' },
    { keys: ['ArrowDown'], action: 'Pasa a la fila de abajo, a la butaca de columna más cercana.', story: 'Teclado' },
    { keys: ['ArrowUp'], action: 'Pasa a la fila de arriba, a la butaca de columna más cercana.', story: 'Teclado' },
    { keys: ['Home'], action: 'Mueve el foco a la primera butaca de la fila.', story: 'Teclado', optional: true },
    { keys: ['End'], action: 'Mueve el foco a la última butaca de la fila.', story: 'Teclado', optional: true },
    { keys: ['Enter', ' '], action: 'Alterna la butaca entre disponible y seleccionada sin mover el foco. En una no disponible no hace nada.', story: 'Teclado' },
    { keys: ['Escape'], action: 'Cierra el tooltip sin mover el puntero ni el foco.', story: 'Teclado' },
  ],
  focus: [
    'Roving tabindex: todo el plano es una sola parada de Tab. La primera vez entra en la esquina superior izquierda; al volver, recupera la última butaca enfocada.',
    'Las flechas mueven el foco sin cambiar la selección y el plano se desplaza para que la butaca enfocada quede visible (sin animación con prefers-reduced-motion).',
    'Seleccionar o deseleccionar no mueve el foco: la persona sigue con las flechas desde la misma butaca.',
    'El anillo doble «Focus style» rodea el círculo de la butaca sin desplazar a las vecinas, y el tooltip aparece con el foco.',
  ],
  wcag: [
    { id: '1.3.1', name: 'Información y relaciones', level: 'A', how: 'grid, row y gridcell; la tarifa, el estado y las características van en el nombre accesible.' },
    { id: '1.4.1', name: 'Uso del color', level: 'A', how: 'La tarifa lleva su letra, la selección el icono ✓ y la no disponible va vacía: nunca solo color.' },
    { id: '1.4.11', name: 'Contraste no textual', level: 'AA', how: 'Los colores de tarifa, Selected y Unavailable mantienen ≥ 3:1 sobre Surface/Default.' },
    { id: '1.4.13', name: 'Contenido en hover o foco', level: 'AA', how: 'El tooltip se cierra con Esc, se puede recorrer con el puntero y persiste hasta quitar el foco o el ratón.' },
    { id: '2.1.1', name: 'Teclado', level: 'A', how: 'Todo el plano se maneja con Tab, flechas, Inicio, Fin, Enter y Espacio.' },
    { id: '2.4.3', name: 'Orden del foco', level: 'A', how: 'Una parada de Tab; el orden de las flechas sigue la disposición visual de las filas.' },
    { id: '2.4.7', name: 'Foco visible', level: 'AA', how: 'Doble anillo de «Focus style» y Highlight en alto contraste.' },
    { id: '2.5.8', name: 'Tamaño del objetivo (mínimo)', level: 'AA', how: 'Cada butaca tiene un área interactiva de 24 × 24 px.' },
    { id: '4.1.2', name: 'Nombre, función y valor', level: 'A', how: 'Botón con aria-label completo y aria-pressed; las no disponibles con aria-disabled.' },
    { id: '4.1.3', name: 'Mensajes de estado', level: 'AA', how: 'Región role="status" que anuncia cada butaca añadida o eliminada y el total, sin mover el foco.' },
  ],
  deviations: [
    {
      apg: 'La ficha de Figma pide role="grid" y además un <fieldset> por fila.',
      decision: 'El plano es grid > row > gridcell > button, sin <fieldset>.',
      reason: 'Un fieldset dentro de un grid rompe la relación row/gridcell que exige la APG y duplica la agrupación para los lectores de pantalla.',
      approvedBy: 'Carol',
      date: '2026-12-14',
    },
    {
      apg: 'La ficha de Figma dice que Tab siempre entra en la primera butaca (esquina superior izquierda).',
      decision: 'Roving tabindex: la primera vez entra en la esquina superior izquierda; después recupera la última butaca enfocada.',
      reason: 'Es el comportamiento de la APG para grids y evita perder la posición al volver con Mayús + Tab.',
      approvedBy: 'Carol',
      date: '2026-12-14',
    },
    {
      apg: 'Los ejemplos de la ficha mezclan «26 euros» y «26,00 euros» en el nombre accesible.',
      decision: 'Siempre «26,00 euros», como el tooltip y los anuncios esperados; además se añade «Baja visibilidad» cuando aplica.',
      reason: 'Misma información en el tooltip y en el nombre accesible, con un formato único.',
      approvedBy: 'Carol',
      date: '2026-12-14',
    },
  ],
  manualChecks: [
    'VoiceOver + Safari: al entrar anuncia «Entresuelo, Fila 2, Asiento 12, Tarifa C, 26,00 euros, no seleccionado, botón de alternancia».',
    'VoiceOver + Safari: una butaca no disponible se anuncia «No disponible, botón, atenuado» y no se puede seleccionar.',
    'NVDA + Firefox: al pulsar Espacio se oye «Asiento 8, Fila 5 añadido. Total: 1 entrada» sin que el foco salga del mapa.',
    'Zoom al 200 % y 320 px: el plano se escala sin cortar butacas; el resto de la página sí hace reflujo.',
    'Alto contraste de Windows: el anillo de foco y los contornos de las butacas siguen siendo visibles.',
  ],
} satisfies A11yContract;
