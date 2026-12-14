import type { A11yContract } from '../../a11y/contract';

export default {
  component: 'DateHourSelector',
  figma: 'https://www.figma.com/design/PRuMLMUFA37ZjOFAmy5YD4/?node-id=110-3908',
  apg: {
    pattern: 'Radio Group',
    url: 'https://www.w3.org/WAI/ARIA/apg/patterns/radio/',
    examples: ['https://www.w3.org/WAI/ARIA/apg/patterns/radio/examples/radio/'],
    consultedOn: '2026-12-14',
  },
  nativeElement:
    'Cada tarjeta es un <button type="button"> con role="radio": HTML no tiene radios con forma de tarjeta y <input type="radio"> no admite este contenido. Las tarjetas se agrupan en un <div role="radiogroup">.',
  roles: [
    { part: 'Grupo de tarjetas (DateHourSelectorGroup)', element: 'div', role: 'radiogroup', attrs: ['aria-label'] },
    { part: 'Contenedor (DateHourSelector)', element: 'button', role: 'radio', attrs: ['aria-checked', 'aria-label', 'tabindex'] },
    { part: 'Fecha u hora · Precio desde', element: 'span', notes: 'Texto visible; el nombre accesible completo lo da el aria-label de la tarjeta.' },
    { part: 'Indicador de disponibilidad (Availability)', element: 'svg', attrs: ['aria-hidden="true"'], notes: 'La disponibilidad se anuncia en el aria-label; la forma es decorativa.' },
  ],
  states: [
    { attr: 'aria-checked', rule: '"true" en la tarjeta con Selected=Yes (solo una por grupo) y "false" en las demás.' },
  ],
  keyboard: [
    { keys: ['Tab'], action: 'Entra en el grupo: foco en la tarjeta seleccionada o, si no hay ninguna, en la primera.', story: 'Teclado' },
    { keys: ['Shift+Tab'], action: 'Sale del grupo.', story: 'Teclado' },
    { keys: ['ArrowRight', 'ArrowDown'], action: 'Foco a la siguiente tarjeta, la selecciona y deselecciona la anterior; de la última pasa a la primera.', story: 'Teclado' },
    { keys: ['ArrowLeft', 'ArrowUp'], action: 'Foco a la tarjeta anterior, la selecciona y deselecciona la anterior; de la primera pasa a la última.', story: 'Teclado' },
    { keys: [' '], action: 'Selecciona la tarjeta enfocada si no lo estaba.', story: 'Teclado' },
    { keys: ['Enter'], action: 'Igual que Espacio (lo pide la ficha de Figma; el <button> ya lo hace).', story: 'Teclado', optional: true },
  ],
  focus: [
    'Roving tabindex: solo la tarjeta seleccionada (o la primera, si no hay ninguna) tiene tabindex="0"; el resto, tabindex="-1".',
    'El tabindex="0" acompaña al foco dentro del grupo; al volver a entrar con Tab, el foco va a la tarjeta seleccionada.',
    'Foco visible con «Focus style» (doble anillo), y outline del sistema en alto contraste.',
  ],
  wcag: [
    { id: '1.3.1', name: 'Información y relaciones', level: 'A', how: 'radiogroup y radio con aria-checked exponen la opción única.' },
    { id: '1.4.1', name: 'Uso del color', level: 'A', how: 'La disponibilidad se distingue por la forma (círculo o triángulo), con leyenda visible y texto en el nombre accesible.' },
    { id: '1.4.10', name: 'Reflujo', level: 'AA', how: 'Las tarjetas son de tamaño fijo y el grupo hace flex-wrap: pasan a varias filas sin solaparse a 320 px.' },
    { id: '1.4.11', name: 'Contraste no textual', level: 'AA', how: 'Borde de 1px (Interactive) o 2px (Accent) y formas de Availability de al menos 3:1 sobre blanco; el seleccionado cambia el grosor, no solo el color.' },
    { id: '2.1.1', name: 'Teclado', level: 'A', how: 'Tab, flechas, Espacio e Intro cubren todas las acciones.' },
    { id: '2.4.7', name: 'Foco visible', level: 'AA', how: 'Focus style con :focus-visible.' },
    { id: '2.5.3', name: 'Etiqueta en el nombre', level: 'A', how: 'El aria-label empieza por el texto visible (fecha u hora) e incluye «desde» y el importe.' },
    { id: '2.5.8', name: 'Tamaño del objetivo (mínimo)', level: 'AA', how: 'Tarjeta de 116 × 60px, por encima de 24 × 24px.' },
    { id: '4.1.2', name: 'Nombre, función, valor', level: 'A', how: 'role="radio", aria-label completo y aria-checked.' },
  ],
  deviations: [
    {
      apg: 'La ficha de Figma pide aria-pressed en cada selector (botón conmutable).',
      decision: 'Cada tarjeta es role="radio" con aria-checked, dentro de un radiogroup (APG Radio Group).',
      reason: 'aria-pressed no expresa opción única y la propia ficha anota role="radiogroup" y «solo una por grupo».',
      approvedBy: 'Carol',
      date: '2026-12-14',
    },
    {
      apg: 'La ficha de Figma dice que las flechas solo recorren las funciones y que Espacio o Intro seleccionan.',
      decision: 'Las flechas mueven el foco y seleccionan, como en la APG Radio Group.',
      reason: 'Es el comportamiento que espera quien usa un lector de pantalla con un radiogroup.',
      approvedBy: 'Carol',
      date: '2026-12-14',
    },
    {
      apg: 'La ficha de Figma describe un calendario (Tab entra en la primera fecha con función, flechas día a día, días sin función con aria-disabled).',
      decision: 'El componente cubre la tarjeta y el grupo de opción única (radiogroup). El calendario bidimensional (patrón Grid) y los días sin función quedan fuera: no se renderiza la tarjeta de un día sin función.',
      reason: 'Figma solo define la tarjeta (16 variantes) y no hay variante Disabled; el calendario es una composición futura.',
      approvedBy: 'Carol',
      date: '2026-12-14',
    },
  ],
  manualChecks: [
    'VoiceOver + Safari (macOS): anuncia «Viernes 23 de octubre de 2026, desde 15 €, poca disponibilidad, botón de opción, seleccionado, 2 de 5».',
    'NVDA + Firefox: el grupo se anuncia con su nombre y las flechas cambian la selección.',
    'VoiceOver en iOS: cada tarjeta se activa con doble toque y la forma de Availability no se lee por separado.',
    'Zoom al 200 % y ventana de 320 px: las tarjetas pasan a varias filas sin solaparse ni cortar el texto (1.4.4 · 1.4.10).',
    'Espaciado de texto (1.4.12) y alto contraste de Windows (forced-colors): borde seleccionado, formas de Availability y foco visibles.',
  ],
} satisfies A11yContract;
