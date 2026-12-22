import type { A11yContract } from '../../a11y/contract';

/** Contrato de accesibilidad de SmallTab. Ver la skill /figma-to-code. */
export default {
  component: 'SmallTab',
  approval: { approvedBy: 'Carol', date: '2026-12-09' },
  apg: {
    pattern: 'Tabs',
    url: 'https://www.w3.org/WAI/ARIA/apg/patterns/tabs/',
    examples: ['https://www.w3.org/WAI/ARIA/apg/patterns/tabs/examples/tabs-manual/'],
    consultedOn: '2026-12-10',
  },
  nativeElement: 'HTML no tiene pestañas nativas: cada pestaña es un <button type="button"> con role="tab", así ya es enfocable y responde a Enter y Espacio.',
  roles: [
    { part: 'Contenedor (SmallTab)', element: 'div', role: 'tablist', attrs: ['aria-label'], notes: 'Sin etiqueta visible: el nombre llega por la prop aria-label («Información de la compra»).' },
    { part: 'Pestaña (_SmallTabItem)', element: 'button', role: 'tab', attrs: ['aria-selected', 'aria-controls', 'tabindex'] },
    { part: 'Panel', element: 'div', role: 'tabpanel', attrs: ['aria-labelledby', 'tabindex="0"', 'hidden'] },
    { part: 'Icono', element: 'svg', attrs: ['aria-hidden="true"'], notes: 'Decorativo: la etiqueta ya nombra la pestaña.' },
  ],
  states: [
    { attr: 'aria-selected', rule: '"true" en la pestaña activa y "false" en las demás.' },
    { attr: 'tabindex', rule: 'Roving tabindex: 0 en la pestaña activa y -1 en las demás. Mientras se recorre la lista con las flechas, el 0 sigue al foco.' },
    { attr: 'hidden', rule: 'Solo el panel de la pestaña activa está visible.' },
  ],
  keyboard: [
    { keys: ['Tab'], action: 'Al entrar en la lista, el foco va a la pestaña activa. Desde la pestaña, Tab lleva al panel.', story: 'Teclado' },
    { keys: ['ArrowRight'], action: 'Mueve el foco a la pestaña siguiente sin activarla. Desde la última vuelve a la primera.', story: 'Teclado' },
    { keys: ['ArrowLeft'], action: 'Mueve el foco a la pestaña anterior sin activarla. Desde la primera va a la última.', story: 'Teclado' },
    { keys: ['Home'], action: 'Mueve el foco a la primera pestaña sin activarla.', story: 'Teclado', optional: true },
    { keys: ['End'], action: 'Mueve el foco a la última pestaña sin activarla.', story: 'Teclado', optional: true },
    { keys: ['Enter', ' '], action: 'Activa la pestaña enfocada y muestra su panel.', story: 'Teclado' },
    { keys: ['ArrowUp', 'ArrowDown'], action: 'No hacen nada: la lista es horizontal y mantienen el scroll del navegador.', story: 'Teclado' },
  ],
  focus: [
    'Roving tabindex: solo una pestaña está en el orden de tabulación; al entrar en la lista es la activa.',
    'Activación manual, como indica Figma: mover el foco no cambia el panel; se activa con Enter o Espacio.',
    'El panel lleva tabindex="0" porque su primer contenido no es enfocable, y muestra el «Focus style».',
  ],
  wcag: [
    { id: '1.3.1', name: 'Información y relaciones', level: 'A', how: 'tablist, tab y tabpanel relacionados con aria-controls y aria-labelledby.' },
    { id: '2.1.1', name: 'Teclado', level: 'A', how: 'Tab, flechas, Inicio, Fin, Enter y Espacio cubren todo el patrón.' },
    { id: '2.4.3', name: 'Orden del foco', level: 'A', how: 'Pestaña activa → panel → resto de la página.' },
    { id: '2.4.7', name: 'Foco visible', level: 'AA', how: '«Focus style» en la pestaña y en el panel; outline del sistema en alto contraste.' },
    { id: '4.1.2', name: 'Nombre, función y valor', level: 'A', how: 'Cada pestaña se nombra con su etiqueta y expone aria-selected.' },
    { id: '1.4.1', name: 'Uso del color', level: 'A', how: 'La pestaña activa se distingue también por el peso Bold y la sombra Elevation/S.' },
  ],
  deviations: [],
  manualChecks: [
    'VoiceOver + Safari: al entrar anuncia «Precios, pestaña, seleccionada, 1 de 2» y el nombre del grupo.',
    'NVDA + Firefox: con las flechas anuncia cada pestaña; con Enter o Espacio la anuncia seleccionada y el panel cambia sin recargar.',
    'Zoom al 200 % y 320 px: las etiquetas no se cortan (pasan a dos líneas si no caben).',
    'Alto contraste de Windows: la pestaña activa y el foco siguen siendo visibles.',
  ],
} satisfies A11yContract;
