import type { A11yContract } from '../../a11y/contract';

/**
 * Contrato de accesibilidad de Notification. Ver la skill /figma-to-code.
 */
export default {
  component: 'Notification',
  approval: { approvedBy: 'Carol', date: '2026-12-22' },
  figma: 'https://www.figma.com/design/PRuMLMUFA37ZjOFAmy5YD4/Proyecto---Curso-weAAAre?node-id=116-22238',
  apg: {
    pattern: 'Alert',
    url: 'https://www.w3.org/WAI/ARIA/apg/patterns/alert/',
    examples: ['https://www.w3.org/WAI/ARIA/apg/patterns/alert/examples/alert/'],
    consultedOn: '2026-12-22',
  },
  nativeElement: 'No hay un elemento nativo para un aviso: un <div> con role="alert" o role="status". El cierre es un <button>.',
  roles: [
    { part: 'Contenedor', element: 'div', attrs: [] },
    { part: 'Icono y mensaje visibles', element: 'div', attrs: ['aria-hidden="true"'], notes: 'Evita que se lea dos veces.' },
    { part: 'Icono de estado', element: 'svg', attrs: ['aria-hidden="true"'], notes: 'El tipo lo dice el prefijo oculto.' },
    { part: 'Mensaje (Type=Error)', element: 'div', role: 'alert', attrs: [], notes: 'Región oculta a la vista con «Error:» y una copia del mensaje; se monta vacía y se rellena a los 100 ms. Interrumpe al lector.' },
    { part: 'Mensaje (Info, Warning, Success)', element: 'div', role: 'status', attrs: [], notes: 'Región oculta a la vista con el prefijo y una copia del mensaje; se monta vacía y se rellena a los 100 ms. Espera a que el lector termine.' },
    { part: 'Botón de cierre (Dismissible=Yes)', element: 'button', attrs: ['type="button"', 'aria-label'], notes: 'Nombre por defecto «Cerrar notificación»; mejor si dice qué se cierra.' },
  ],
  states: [],
  keyboard: [
    { keys: ['Tab', 'Shift+Tab'], action: 'Llega a los botones de cierre en el orden visual. El mensaje no recibe el foco.', story: 'Teclado' },
    { keys: ['Enter', ' '], action: 'En el botón de cierre, cierra la notificación.', story: 'Teclado' },
  ],
  focus: [
    'Al aparecer no mueve el foco.',
    'No desaparece sola.',
    'Al cerrarla, quien usa el componente lleva el foco al elemento anterior o posterior; nunca queda en el <body>.',
  ],
  wcag: [
    { id: '1.1.1', name: 'Contenido no textual', level: 'A', how: 'El icono es decorativo; el tipo está en texto.' },
    { id: '1.3.1', name: 'Información y relaciones', level: 'A', how: 'Prefijo de tipo y mensaje en la misma región.' },
    { id: '1.4.1', name: 'Uso del color', level: 'A', how: 'Cada tipo tiene un icono de forma distinta y un prefijo en texto.' },
    { id: '1.4.3', name: 'Contraste (mínimo)', level: 'AA', how: 'Texto sobre el fondo ≈ 15:1.' },
    { id: '1.4.10', name: 'Reflujo', level: 'AA', how: 'El mensaje pasa a varias líneas sin solaparse.' },
    { id: '1.4.11', name: 'Contraste no textual', level: 'AA', how: 'Iconos sobre el fondo: Error 6,9:1, Info 5,4:1, Success 4,5:1, Warning 3:1. El borde usa los mismos colores.' },
    { id: '2.1.1', name: 'Teclado', level: 'A', how: 'El cierre es un botón nativo.' },
    { id: '2.4.3', name: 'Orden del foco', level: 'A', how: 'Orden visual; el foco no se pierde al cerrar.' },
    { id: '2.4.7', name: 'Foco visible', level: 'AA', how: 'Anillo de Button.' },
    { id: '2.5.8', name: 'Tamaño del objetivo (mínimo)', level: 'AA', how: 'Botón de cierre de 32 × 32px.' },
    { id: '4.1.2', name: 'Nombre, función y valor', level: 'A', how: 'Botón con nombre.' },
    { id: '4.1.3', name: 'Mensajes de estado', level: 'AA', how: 'Regiones alert y status, montadas vacías y rellenadas después para que se anuncien.' },
  ],
  deviations: [],
  manualChecks: [
    'VoiceOver + Safari y NVDA: al mostrar una notificación se oye una sola vez, con su prefijo, y el foco no se mueve.',
    'Error interrumpe la lectura; Info, Warning y Success esperan.',
    'VoiceOver en iPhone: comprobar qué se oye al tocar el mensaje visible.',
    'Zoom al 200 % y 320px con un mensaje largo: no se corta ni se solapa.',
    'Alto contraste: se ven el borde, el icono y el botón de cierre.',
  ],
} satisfies A11yContract;
