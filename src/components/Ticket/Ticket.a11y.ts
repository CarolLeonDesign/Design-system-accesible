import type { A11yContract } from '../../a11y/contract';

/**
 * Contrato de accesibilidad de Ticket. Ver la skill /figma-to-code.
 */
export default {
  component: 'Ticket',
  approval: { approvedBy: 'Carol', date: '2026-12-23' },
  figma: 'https://www.figma.com/design/PRuMLMUFA37ZjOFAmy5YD4/Proyecto---Curso-weAAAre?node-id=117-22504',
  apg: {
    pattern: null,
    reason: 'Es el resumen de una entrada dentro de una lista, no un widget. Su único control es el botón de eliminar.',
    related: [{ pattern: 'Button', url: 'https://www.w3.org/WAI/ARIA/apg/patterns/button/' }],
    consultedOn: '2026-12-22',
  },
  nativeElement: '<li> dentro de un <ul> con nombre; el botón de eliminar es un <button type="button">.',
  roles: [
    { part: 'Lista (la pone quien lo usa)', element: 'ul', attrs: ['role="list"', 'aria-label="Entradas seleccionadas"'] },
    { part: 'Contenedor', element: 'li', attrs: [] },
    { part: 'Tipo de precio (SeatsTypes)', element: 'span', role: 'img', attrs: ['aria-label="Tarifa A"'], notes: 'La letra es visible: no depende del color.' },
    { part: 'Zona, ubicación y precio', element: 'p', attrs: [], notes: 'Se leen en este orden: zona, tarifa, fila, asiento, tipo y precio; después, el botón.' },
    { part: 'Separadores', element: 'span', attrs: ['aria-hidden="true"'] },
    { part: 'Botón eliminar', element: 'button', attrs: ['type="button"', 'aria-label="Eliminar entrada: zona, fila, asiento"'] },
  ],
  states: [],
  keyboard: [
    { keys: ['Tab', 'Shift+Tab'], action: 'Recorre los botones de eliminar, uno por entrada, en orden visual.', story: 'Teclado' },
    { keys: ['Enter', ' '], action: 'Elimina la entrada.', story: 'Teclado' },
  ],
  focus: [
    'El ticket no recibe el foco; solo su botón.',
    'Al eliminar, quien usa el componente lleva el foco al botón del ticket siguiente (o del anterior) y, si no quedan, al título de la lista.',
  ],
  wcag: [
    { id: '1.1.1', name: 'Contenido no textual', level: 'A', how: 'El icono de tarifa tiene nombre.' },
    { id: '1.3.1', name: 'Información y relaciones', level: 'A', how: 'Lista con nombre y un elemento por entrada.' },
    { id: '1.3.2', name: 'Secuencia con significado', level: 'A', how: 'El orden del DOM sigue el de lectura de la ficha; a la vista, el icono de tarifa va delante de la zona.' },
    { id: '1.4.1', name: 'Uso del color', level: 'A', how: 'La tarifa lleva su letra.' },
    { id: '1.4.3', name: 'Contraste (mínimo)', level: 'AA', how: 'Text/Primary sobre Surface/Default ≈ 15:1.' },
    { id: '1.4.10', name: 'Reflujo', level: 'AA', how: 'Fila, asiento y tipo pasan a varias líneas.' },
    { id: '2.1.1', name: 'Teclado', level: 'A', how: 'El botón es nativo.' },
    { id: '2.4.3', name: 'Orden del foco', level: 'A', how: 'Quien usa el componente mueve el foco al eliminar, para que no se pierda.' },
    { id: '2.4.7', name: 'Foco visible', level: 'AA', how: 'Anillo de Button.' },
    { id: '2.5.3', name: 'Etiqueta en el nombre', level: 'A', how: 'El botón es solo un icono.' },
    { id: '2.5.8', name: 'Tamaño del objetivo (mínimo)', level: 'AA', how: 'Botón de 40 × 40px.' },
    { id: '4.1.2', name: 'Nombre, función y valor', level: 'A', how: 'El nombre del botón dice qué entrada elimina.' },
    { id: '4.1.3', name: 'Mensajes de estado', level: 'AA', how: 'Quien usa el componente anuncia «Entrada eliminada. Total: …» en una región status.' },
  ],
  deviations: [],
  manualChecks: [
    'VoiceOver + Safari: se anuncia «Entradas seleccionadas, lista, 2 elementos».',
    'Al recorrer un ticket: zona, tarifa, fila, asiento, tipo y precio, y después el botón.',
    'Al eliminar: se oye el total nuevo y el foco va al ticket siguiente.',
    'A 320px y con zoom al 200 %: nada se corta ni se solapa.',
  ],
} satisfies A11yContract;
