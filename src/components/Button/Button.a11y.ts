import type { A11yContract } from '../../a11y/contract';

/** Contrato de accesibilidad de Button. Ver la skill /figma-to-code. */
export default {
  component: 'Button',
  approval: { approvedBy: 'Carol', date: '2026-12-09' },
  apg: {
    pattern: 'Button',
    url: 'https://www.w3.org/WAI/ARIA/apg/patterns/button/',
    examples: ['https://www.w3.org/WAI/ARIA/apg/patterns/button/examples/button/'],
    consultedOn: '2026-12-09',
  },
  nativeElement: '<button type="button"> nativo: ya tiene el rol button, entra en el orden de tabulación y se activa con Enter y Espacio. Con href se pinta un <a href> con el mismo aspecto: rol link y solo Enter.',
  roles: [
    { part: 'Contenedor', element: 'button', attrs: ['type="button"'], notes: 'Rol nativo; no lleva role="button".' },
    { part: 'Texto etiqueta', element: 'span', notes: 'Es el nombre accesible del botón.' },
    { part: 'Icono', element: 'svg', attrs: ['aria-hidden="true"'], notes: 'Decorativo; lo pone el componente Icon.' },
    { part: 'Solo icono (Type=Icon)', element: 'button', attrs: ['aria-label'], notes: 'Sin texto visible el nombre llega por aria-label; en desarrollo se avisa si falta.' },
    { part: 'Con href', element: 'a', attrs: ['href'], notes: 'Para navegar a otra URL: rol link nativo.' },
  ],
  states: [
    { attr: 'disabled', rule: 'State=Disable: atributo nativo disabled. El botón no se activa ni recibe el foco.' },
    { attr: 'aria-describedby', rule: 'Opcional: apunta al texto que describe la acción, si existe.' },
  ],
  keyboard: [
    { keys: ['Tab'], action: 'El botón recibe el foco y muestra el «Focus style».', story: 'Teclado' },
    { keys: ['Enter'], action: 'Activa el botón.', story: 'Teclado' },
    { keys: [' '], action: 'Activa el botón.', story: 'Teclado' },
  ],
  focus: [
    'Si la acción no cambia de contexto (p. ej. «Aplicar»), el foco se queda en el botón.',
    'Si abre un diálogo, el foco entra en él; al cerrarlo vuelve al botón que lo abrió (responsabilidad de quien usa el botón).',
    'Si lleva a un nuevo paso del flujo de compra, el foco va al inicio del nuevo contenido.',
  ],
  wcag: [
    { id: '4.1.2', name: 'Nombre, función y valor', level: 'A', how: '<button> nativo con el texto como nombre, o aria-label en Type=Icon.' },
    { id: '2.1.1', name: 'Teclado', level: 'A', how: 'Tab, Enter y Espacio, nativos.' },
    { id: '2.4.7', name: 'Foco visible', level: 'AA', how: '«Focus style» con :focus-visible y outline del sistema en alto contraste.' },
    { id: '2.5.3', name: 'Etiqueta en el nombre', level: 'A', how: 'El nombre accesible es el texto visible.' },
    { id: '2.5.8', name: 'Tamaño del objetivo (mínimo)', level: 'AA', how: 'Talla S de 32px de alto: supera los 24 × 24px.' },
    { id: '1.4.3', name: 'Contraste (mínimo)', level: 'AA', how: 'Texto ≥ 4,5:1 en todas las variantes y superficies (comprobado por axe en las historias).' },
    { id: '1.4.11', name: 'Contraste sin texto', level: 'AA', how: 'Borde de Secondary y anillo de foco ≥ 3:1.' },
  ],
  deviations: [],
  manualChecks: [
    'VoiceOver + Safari: anuncia «Seleccionar butacas, botón».',
    'Botón solo icono: anuncia su aria-label («Ampliar mapa de butacas, botón»), no el nombre del icono.',
    'Disable: el lector lo anuncia como «atenuado» o «no disponible» y Tab lo salta.',
    'Zoom al 200 %: el texto no se corta ni se solapa con el icono.',
  ],
} satisfies A11yContract;
