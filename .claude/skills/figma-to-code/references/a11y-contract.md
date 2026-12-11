# El contrato de accesibilidad (`<Nombre>.a11y.ts`)

Tipos: `src/a11y/contract.ts`. Un contrato por componente, junto a sus demás archivos:
```
src/components/SmallTab/
  SmallTab.tsx · SmallTab.css · SmallTab.a11y.ts · SmallTab.stories.tsx · SmallTab.mdx
```

Se escribe **siempre** así (Node lo lee sin compilar para `npm run a11y:check`; no importes nada que no sea `import type`):
```ts
import type { A11yContract } from '../../a11y/contract';

export default { … } satisfies A11yContract;
```

## De la página APG a cada campo
| Campo | Sale de | Cómo |
|-------|---------|------|
| `apg` | URL del patrón y de su ejemplo | `consultedOn` = fecha de hoy. Sin patrón: `pattern: null` + `reason` (+ `related` si tiene piezas interactivas). |
| `nativeElement` | *Read Me First* + `apg-map.md` | El elemento nativo usado, o por qué no hay. |
| `roles` | *WAI-ARIA Roles, States, and Properties* | Una fila por parte de la anatomía de Figma. Roles y atributos **obligatorios** («has», «is set to»). No pongas el rol si el elemento nativo ya lo da. |
| `states` | Misma sección | Cada atributo que cambia (`aria-selected`, `aria-expanded`, `aria-checked`, `aria-invalid`, `disabled`…) con su regla. |
| `keyboard` | *Keyboard Interaction*, **notas incluidas** | Una fila por tecla o grupo de teclas equivalentes. `optional: true` si la APG dice «optional». Cada fila apunta a la historia (`story`) que la prueba. Incluye siempre `Tab` (cómo se entra y se sale). |
| `focus` | *Keyboard Interaction* + notas | Dónde entra el foco, *roving tabindex* o `aria-activedescendant`, adónde va tras activar, si debe volver a un disparador. |
| `wcag` | `figma-component/references/writing-guide.md` + criterio propio | Criterios WCAG 2.2 que el componente debe cumplir y **cómo** (con relaciones de contraste reales si aplican). |
| `deviations` | Diferencias aprobadas | Teclas opcionales que no se implementan, diferencias con la ficha de Figma… Siempre con `approvedBy` y `date`. |
| `manualChecks` | Criterios de aceptación de la ficha | Lo que hay que comprobar a mano: anuncios de VoiceOver/NVDA, zoom 200 %, 320 px, alto contraste. Frases **comprobables**. |

## Reglas
- No inventes teclas ni atributos que la página no pida. No omitas ninguno obligatorio.
- Una tecla opcional se implementa, o va a `deviations` con el motivo.
- Si la ficha de Figma dice algo distinto de la APG, es un conflicto: **pregunta**.
- Las teclas se escriben con los nombres de `KeyboardEvent.key` (`ArrowRight`, `Home`, `' '`). La ficha las traduce con `keyLabel`.
- Si un patrón tiene varias variantes (activación automática o manual en Tabs, radio dentro o fuera de un toolbar), dilo en `focus` y elige con Carol.

## Ejemplo: SmallTab (patrón Tabs)
```ts
import type { A11yContract } from '../../a11y/contract';

export default {
  component: 'SmallTab',
  apg: {
    pattern: 'Tabs',
    url: 'https://www.w3.org/WAI/ARIA/apg/patterns/tabs/',
    examples: ['https://www.w3.org/WAI/ARIA/apg/patterns/tabs/examples/tabs-automatic/'],
    consultedOn: '2026-12-09',
  },
  nativeElement: 'Cada pestaña es un <button type="button"> con role="tab". HTML no tiene pestañas nativas.',
  roles: [
    { part: 'Contenedor de pestañas', element: 'div', role: 'tablist', attrs: ['aria-label'] },
    { part: 'Pestaña (_SmallTabItem)', element: 'button', role: 'tab', attrs: ['aria-selected', 'aria-controls', 'tabindex'] },
    { part: 'Panel', element: 'div', role: 'tabpanel', attrs: ['aria-labelledby', 'tabindex="0"'] },
  ],
  states: [{ attr: 'aria-selected', rule: '"true" en la pestaña activa y "false" en las demás.' }],
  keyboard: [
    { keys: ['Tab'], action: 'Entra en la pestaña activa; desde ella, sale al panel.', story: 'Teclado' },
    { keys: ['ArrowRight'], action: 'Siguiente pestaña (de la última a la primera) y la activa.', story: 'Teclado' },
    { keys: ['ArrowLeft'], action: 'Pestaña anterior (de la primera a la última) y la activa.', story: 'Teclado' },
    { keys: ['Home'], action: 'Primera pestaña.', story: 'Teclado', optional: true },
    { keys: ['End'], action: 'Última pestaña.', story: 'Teclado', optional: true },
  ],
  focus: ['Roving tabindex: solo la pestaña activa tiene tabindex="0".', 'Activación automática: los paneles se muestran sin espera.'],
  wcag: [{ id: '2.1.1', name: 'Teclado', level: 'A', how: 'Flechas, Inicio y Fin cambian de pestaña.' }],
  deviations: [],
  manualChecks: ['VoiceOver + Safari: anuncia «Precios, pestaña, seleccionada, 1 de 2».'],
} satisfies A11yContract;
```
