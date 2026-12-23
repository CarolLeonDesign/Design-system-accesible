import type { A11yContract } from '../../a11y/contract';

/** Contrato de accesibilidad de SeatsTypes. Ver la skill /figma-to-code. */
export default {
  component: 'SeatsTypes',
  approval: { approvedBy: 'Carol', date: '2026-12-23' },
  apg: {
    pattern: null,
    reason: 'No es interactivo y la APG no tiene patrón para iconos ni leyendas: es contenido no textual (WCAG 1.1.1).',
    consultedOn: '2026-12-23',
  },
  nativeElement: '<span>. Con label es una imagen (role="img"); sin label es decorativo.',
  roles: [
    { part: 'Círculo con label', element: 'span', role: 'img', attrs: ['aria-label="Tarifa A"'], notes: 'Cuando el icono es lo único que dice la tarifa o el estado, como en Ticket. El nombre dice la función, no el color.' },
    { part: 'Círculo sin label', element: 'span', attrs: ['aria-hidden="true"'], notes: 'Cuando el texto de al lado ya lo dice, como en la leyenda del plano.' },
    { part: 'Letra (Price A–D) e icono ✓ (Selected)', element: 'span, svg', notes: 'Van dentro: no se anuncian aparte.' },
  ],
  states: [],
  keyboard: [],
  focus: ['No recibe el foco.'],
  wcag: [
    { id: '1.1.1', name: 'Contenido no textual', level: 'A', how: 'Con label tiene nombre; sin label se ignora.' },
    { id: '1.4.1', name: 'Uso del color', level: 'A', how: 'El color no es la única señal: las tarifas llevan letra, Selected lleva ✓, Low Vision va relleno a medias y Unavailable es el único círculo liso, sin letra ni marca.' },
    { id: '1.4.3', name: 'Contraste mínimo', level: 'AA', how: 'Letra blanca sobre el círculo: A 5,96:1 · B 4,98:1 · C 4,91:1 · D 4,55:1.' },
    { id: '1.4.11', name: 'Contraste sin texto', level: 'AA', how: 'Círculo sobre blanco: entre 4,54:1 y 15,3:1.' },
  ],
  deviations: [],
  manualChecks: [
    'Con lector de pantalla: en la leyenda se oye solo el texto; en una entrada, «Tarifa A, imagen».',
    'En escala de grises, los siete tipos se distinguen.',
    'Alto contraste de Windows: se ven el círculo, la letra y el ✓. Los colores se mantienen (forced-color-adjust: none) para no perder la mitad rellena de Low Vision.',
  ],
} satisfies A11yContract;
