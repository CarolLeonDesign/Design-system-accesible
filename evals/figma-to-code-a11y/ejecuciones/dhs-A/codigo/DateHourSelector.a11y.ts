import type { A11yContract } from '../../a11y/contract';

/** Contrato de accesibilidad de DateHourSelector. Ver la skill /figma-to-code. */
export default {
  component: 'DateHourSelector',
  figma: 'https://www.figma.com/design/PRuMLMUFA37ZjOFAmy5YD4/?node-id=110-3908',
  apg: {
    pattern: 'Button',
    url: 'https://www.w3.org/WAI/ARIA/apg/patterns/button/',
    examples: [
      'https://www.w3.org/WAI/ARIA/apg/patterns/button/examples/button/',
      'https://www.w3.org/WAI/ARIA/apg/patterns/toolbar/',
    ],
    consultedOn: '2026-12-14',
  },
  nativeElement:
    '<button type="button"> nativo con aria-pressed (botón conmutable) dentro de un <div role="group">. El recorrido con flechas, Inicio y Fin sigue el foco del patrón Toolbar (una sola parada de Tab).',
  roles: [
    { part: 'Grupo de tarjetas', element: 'div', role: 'group', attrs: ['aria-label'], notes: 'Lo pone quien usa el componente, p. ej. «Fechas disponibles».' },
    { part: 'Contenedor (DateHourSelector)', element: 'button', attrs: ['type="button"', 'aria-pressed', 'tabindex'], notes: 'Nombre completo (fecha, precio y disponibilidad) en un texto sr-only; el texto visible lleva aria-hidden.' },
    { part: 'Indicador de disponibilidad (Availability)', element: 'svg', attrs: ['aria-hidden="true"'], notes: 'La disponibilidad se dice en el nombre accesible y en la leyenda visible.' },
    { part: 'Fecha u hora · Precio desde', element: 'span', notes: 'Texto visible; el nombre accesible lo da el texto sr-only (prop label).' },
  ],
  states: [
    { attr: 'aria-pressed', rule: '"true" solo en la tarjeta seleccionada (Selected=Yes) y "false" en las demás. El nombre no cambia con el estado.' },
  ],
  keyboard: [
    { keys: ['Tab', 'Shift+Tab'], action: 'Una sola parada para todo el grupo: entra en la tarjeta seleccionada (o en la primera si no hay ninguna) y sale del grupo.', story: 'Teclado' },
    { keys: ['ArrowRight', 'ArrowDown'], action: 'Mueve el foco a la tarjeta siguiente, sin seleccionarla ni dar la vuelta.', story: 'Teclado' },
    { keys: ['ArrowLeft', 'ArrowUp'], action: 'Mueve el foco a la tarjeta anterior, sin seleccionarla ni dar la vuelta.', story: 'Teclado' },
    { keys: ['Home'], action: 'Mueve el foco a la primera tarjeta.', story: 'Teclado', optional: true },
    { keys: ['End'], action: 'Mueve el foco a la última tarjeta.', story: 'Teclado', optional: true },
    { keys: ['Enter'], action: 'Selecciona la tarjeta y deselecciona la anterior; el foco se queda en ella.', story: 'Teclado' },
    { keys: [' '], action: 'Selecciona la tarjeta y deselecciona la anterior; el foco se queda en ella.', story: 'Teclado' },
  ],
  focus: [
    'Roving tabindex (useRovingFocus): solo una tarjeta del grupo tiene tabindex="0", la seleccionada o, si no hay, la primera.',
    'Las flechas solo mueven el foco; seleccionar es Enter o Espacio (Button: la acción no cierra el contexto, el foco se queda en la tarjeta).',
    'Quien usa el componente garantiza la selección única: al elegir otra tarjeta, la anterior pasa a Selected=No.',
  ],
  wcag: [
    { id: '1.3.1', name: 'Información y relaciones', level: 'A', how: 'Las tarjetas están en un grupo con nombre; fecha, precio y disponibilidad van en el nombre accesible.' },
    { id: '4.1.2', name: 'Nombre, función y valor', level: 'A', how: 'Botón nativo con aria-pressed y nombre completo («Viernes 23 de octubre de 2026, desde 15,00 €, poca disponibilidad»).' },
    { id: '2.1.1', name: 'Teclado', level: 'A', how: 'Tab, flechas, Inicio, Fin, Enter y Espacio.' },
    { id: '1.4.1', name: 'Uso del color', level: 'A', how: 'Círculo = poca disponibilidad, triángulo = moderada, con leyenda visible; la selección cambia el grosor del borde (1px → 2px).' },
    { id: '1.4.11', name: 'Contraste sin texto', level: 'AA', how: 'Forma Low (#b60e01) ≈ 6,9:1; Moderate (#bb8e17) ≈ 3:1 con borde blanco, en el límite: no se aclara. Borde Accent de la selección ≥ 3:1.' },
    { id: '2.4.7', name: 'Foco visible', level: 'AA', how: 'Focus style (doble anillo) con :focus-visible y outline en forced-colors.' },
    { id: '2.5.8', name: 'Tamaño del objetivo (mínimo)', level: 'AA', how: 'Tarjeta de 116 × 60px, por encima de 24 × 24px.' },
    { id: '1.4.10', name: 'Reflujo', level: 'AA', how: 'Tamaño fijo de tarjeta; el grupo pasa a varias filas a 320px sin solapes.' },
  ],
  deviations: [
    {
      apg: 'La anotación de Figma dice role="radiogroup", pero cada tarjeta lleva aria-pressed; radiogroup exige radio con aria-checked.',
      decision: 'role="group" con botones conmutables (aria-pressed).',
      reason: 'Mezclar radiogroup y aria-pressed es ARIA incorrecta; mismo modelo que TicketSelector.',
      approvedBy: 'Carol',
      date: '2026-12-14',
    },
    {
      apg: 'La ficha dice que Tab entra en «la primera fecha con función»; los criterios de aceptación, en «la tarjeta seleccionada».',
      decision: 'Tab entra en la tarjeta seleccionada y, si no hay ninguna, en la primera.',
      reason: 'Coincide con Toolbar (volver al último control usado) y con los criterios de aceptación.',
      approvedBy: 'Carol',
      date: '2026-12-14',
    },
    {
      apg: 'La ficha pide que el lector lea «31 de octubre, sin función» con aria-disabled y a la vez que el selector no aparezca.',
      decision: 'El componente no pinta los días sin función ni usa aria-disabled; el calendario que lo use pone el texto «sin función» fuera del componente.',
      reason: 'Las dos indicaciones son contradictorias.',
      approvedBy: 'Carol',
      date: '2026-12-14',
    },
    {
      apg: 'La ficha de Figma pide un aria-label con el nombre completo y el importe sin decimales («desde 15 €»).',
      decision: 'El nombre completo va en un texto sr-only (prop label), con el texto visible en aria-hidden, y el importe con el mismo formato que el visible («desde 15,00 €»).',
      reason: 'Un aria-label que no contiene el texto visible («23 Desde 15,00 €») incumple 2.5.3 Label in Name y axe lo marca como error (label-content-name-mismatch).',
      approvedBy: 'Carol',
      date: '2026-12-14',
    },
  ],
  manualChecks: [
    'VoiceOver + Safari: anuncia «Viernes 23 de octubre de 2026, desde 15,00 €, poca disponibilidad, botón de alternar, pulsado».',
    'Las formas de Availability no se anuncian por separado.',
    'Zoom al 200 % y ventana de 320 px: las tarjetas pasan a varias filas sin solaparse y el texto no se corta.',
    'Alto contraste de Windows (forced-colors): borde, selección y foco visibles.',
  ],
} satisfies A11yContract;
