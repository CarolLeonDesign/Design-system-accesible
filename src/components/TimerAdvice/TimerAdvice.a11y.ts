import type { A11yContract } from '../../a11y/contract';

/** Contrato de accesibilidad de TimerAdvice. Ver la skill /figma-to-code. */
export default {
  component: 'TimerAdvice',
  approval: { approvedBy: 'Carol', date: '2026-12-23' },
  apg: {
    pattern: null,
    reason: 'La APG no tiene patrón de temporizador ni de cuenta atrás. Se usa role="timer" de WAI-ARIA 1.2 y WCAG 2.2.1 y 4.1.3.',
    related: [
      { pattern: 'Button', url: 'https://www.w3.org/WAI/ARIA/apg/patterns/button/' },
      { pattern: 'Alert', url: 'https://www.w3.org/WAI/ARIA/apg/patterns/alert/' },
    ],
    consultedOn: '2026-12-23',
  },
  nativeElement: 'El mensaje es un <p role="timer">; ampliar es un <button type="button"> nativo (componente Button).',
  roles: [
    { part: 'Contenedor', element: 'div', notes: 'Sin rol ni landmark.' },
    { part: 'Icono de temporizador', element: 'svg', attrs: ['aria-hidden="true"'] },
    { part: 'Mensaje y tiempo restante', element: 'p', role: 'timer', notes: 'aria-live implícito "off": no se anuncia cada segundo. Lo visible (mm:ss) va con aria-hidden y el lector lee el tiempo en palabras.' },
    { part: 'Botón ampliar tiempo', element: 'button', attrs: ['type="button"', 'aria-label="Añadir 10 min al tiempo de compra"'] },
    { part: 'Avisos (región viva)', element: 'div', role: 'status', notes: 'Oculta a la vista, presente desde el principio. Quedan 5 minutos, queda 1 minuto y tiempo ampliado.' },
    { part: 'Aviso urgente (región viva)', element: 'div', role: 'alert', notes: 'Oculta a la vista, presente desde el principio. Quedan 20 segundos y tiempo agotado.' },
  ],
  states: [],
  keyboard: [
    { keys: ['Tab'], action: 'Lleva el foco al botón «10 min»; es la única parada.', story: 'Teclado' },
    { keys: ['Shift+Tab'], action: 'Vuelve al elemento anterior.', story: 'Teclado' },
    { keys: ['Enter'], action: 'Amplía 10 minutos. El foco se queda en el botón.', story: 'Teclado' },
    { keys: [' '], action: 'Amplía 10 minutos. El foco se queda en el botón.', story: 'Teclado' },
  ],
  focus: [
    'Ningún aviso mueve el foco.',
    'Al ampliar, el foco se queda en el botón.',
  ],
  wcag: [
    { id: '2.2.1', name: 'Tiempo ajustable', level: 'A', how: 'Se avisa antes de que acabe (5 min, 1 min y 20 s) y se amplía con un botón. Quien usa el componente debe permitirlo al menos 10 veces.' },
    { id: '4.1.3', name: 'Mensajes de estado', level: 'AA', how: 'Los hitos y la ampliación se anuncian sin mover el foco.' },
    { id: '2.5.3', name: 'Etiqueta en el nombre', level: 'A', how: 'El nombre del botón contiene «10 min».' },
    { id: '4.1.2', name: 'Nombre, función y valor', level: 'A', how: 'Botón nativo con nombre.' },
    { id: '2.1.1', name: 'Teclado', level: 'A', how: 'El botón se alcanza con Tab y se activa con Enter o Espacio.' },
    { id: '1.4.3', name: 'Contraste mínimo', level: 'AA', how: 'Status/Info/text sobre Status/Info/bg: 15.3:1.' },
    { id: '1.4.10', name: 'Reajuste del texto', level: 'AA', how: 'A 320 px el mensaje pasa a dos líneas y el botón sigue visible.' },
    { id: '2.5.8', name: 'Tamaño del objetivo (mínimo)', level: 'AA', how: 'Botón de 84 × 32px.' },
  ],
  deviations: [
    {
      apg: 'La ficha de Figma no define qué se anuncia al ampliar el tiempo ni cuando llega a 00:00.',
      decision: 'Al ampliar se anuncia «Tiempo ampliado. Quedan …» (status) y al acabar, «Se ha acabado el tiempo para completar la compra.» (alert). No hay cambio visual.',
      reason: 'Sin estos avisos, quien usa lector de pantalla no sabe si el botón ha funcionado ni que se ha quedado sin tiempo (4.1.3).',
      approvedBy: 'Carol',
      date: '2026-12-23',
    },
  ],
  manualChecks: [
    'VoiceOver + Safari: el lector no anuncia el tiempo cada segundo.',
    'Al quedar 5 minutos y 1 minuto se oye el aviso sin mover el foco; a los 20 segundos interrumpe.',
    'Al pulsar «10 min» se oye que se han añadido 10 minutos y el tiempo que queda.',
    'Al llegar a 00:00 se oye que el tiempo se ha acabado.',
    'Zoom al 200 % y 320 px: sin solapes ni texto cortado.',
  ],
} satisfies A11yContract;
