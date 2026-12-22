// Plantilla: src/components/<Nombre>/<Nombre>.a11y.ts. Ver references/a11y-contract.md.
// Rellénalo leyendo EN VIVO la página APG del patrón. Solo `import type`.
import type { A11yContract } from '../../a11y/contract';

export default {
  component: '<Nombre>',
  // Tras el «sí» del punto de control 1, y no antes, añade:
  // approval: { approvedBy: 'Carol', date: 'AAAA-MM-DD' },
  figma: 'https://www.figma.com/design/PRuMLMUFA37ZjOFAmy5YD4/?node-id=<id>',
  apg: {
    pattern: '<Patrón>',
    url: 'https://www.w3.org/WAI/ARIA/apg/patterns/<slug>/',
    examples: ['https://www.w3.org/WAI/ARIA/apg/patterns/<slug>/examples/<ejemplo>/'],
    consultedOn: 'AAAA-MM-DD', // fecha en que descargaste estas páginas en esta sesión; nunca sin descargarlas
  },
  nativeElement: '<elemento nativo usado, o por qué no hay>',
  roles: [{ part: '<Parte de la anatomía>', element: '<elemento>', role: '<rol si no es nativo>', attrs: ['<aria-…>'] }],
  states: [{ attr: '<aria-…>', rule: '<cuándo vale qué>' }],
  keyboard: [{ keys: ['Tab'], action: '<qué pasa>', story: 'Teclado' }],
  focus: ['<dónde entra el foco y cómo se mueve>'],
  wcag: [{ id: '2.1.1', name: 'Teclado', level: 'A', how: '<cómo se cumple>' }],
  deviations: [],
  manualChecks: ['VoiceOver + Safari: anuncia «…».'],
} satisfies A11yContract;
