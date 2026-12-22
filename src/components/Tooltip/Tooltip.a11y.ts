import type { A11yContract } from '../../a11y/contract';

/** Contrato de accesibilidad de Tooltip. Ver la skill /figma-to-code. */
export default {
  component: 'Tooltip',
  approval: { approvedBy: 'Carol', date: '2026-12-22' },
  figma: 'https://www.figma.com/design/PRuMLMUFA37ZjOFAmy5YD4/?node-id=356-57909',
  apg: {
    pattern: null,
    reason:
      'Es una tarjeta visual que repite el nombre accesible de la butaca: va oculta a los lectores y no tiene disparador ni teclado propios. Quien la muestra decide cuándo aparece y cómo se cierra.',
    related: [{ pattern: 'Tooltip', url: 'https://www.w3.org/WAI/ARIA/apg/patterns/tooltip/' }],
    consultedOn: '2026-12-22',
  },
  nativeElement: '<div> sin rol: es solo presentación.',
  roles: [
    { part: 'Contenedor', element: 'div', attrs: ['aria-hidden="true"'] },
    { part: 'Iconos (SeatsTypes, _MapPMR)', element: 'svg, span', notes: 'Decorativos: el texto de al lado o el nombre de la butaca ya lo dicen.' },
  ],
  states: [],
  keyboard: [],
  focus: ['No recibe el foco ni contiene elementos enfocables.'],
  wcag: [
    { id: '1.3.1', name: 'Información y relaciones', level: 'A', how: 'Todo lo que muestra está en el nombre accesible del elemento que lo abre.' },
    { id: '1.4.1', name: 'Uso del color', level: 'A', how: 'No disponible, baja visibilidad y movilidad reducida van también en texto.' },
    { id: '1.4.3', name: 'Contraste mínimo', level: 'AA', how: 'Text/Primary (#252525) sobre Surface/Default (15,3:1) y sobre Surface/Sunken (12,5:1).' },
    { id: '1.4.13', name: 'Contenido en hover o foco', level: 'AA', how: 'Lo cumple quien lo muestra (MapSeats): se cierra con Escape, se puede recorrer con el ratón y persiste.' },
  ],
  deviations: [
    {
      apg: 'Patrón Tooltip de la APG (en desarrollo): role="tooltip" y aria-describedby en el disparador.',
      decision: 'aria-hidden="true", sin rol y sin referencia desde el disparador.',
      reason: 'Lo pide Figma: la información ya está en el nombre de la butaca y se leería dos veces.',
      approvedBy: 'Carol',
      date: '2026-12-22',
    },
  ],
  manualChecks: [
    'VoiceOver + Safari y NVDA + Firefox: en el plano, cada butaca se anuncia una sola vez; el tooltip no se lee.',
    'En el plano: Esc cierra el tooltip, el puntero puede pasar por encima sin que desaparezca y sigue visible hasta quitar el ratón o el foco.',
    'Con alto contraste de Windows, el borde, el texto y los iconos se distinguen.',
    'Zoom al 200 % y 320 px: el tooltip no se corta ni tapa la butaca con foco.',
  ],
} satisfies A11yContract;
