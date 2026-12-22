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

## Lo propio de este sistema
- `approval: { approvedBy: 'Carol', date: 'AAAA-MM-DD' }`: se añade **solo después** del «sí» del punto de control 1. Sin él `a11y:check` falla.
- `apg.url`, `apg.examples` y `consultedOn`: solo páginas **descargadas en esta sesión** y la fecha de esa descarga (regla 4 de la skill). Sin patrón: `pattern: null` + `reason` (+ `related` si tiene piezas interactivas).
- `roles`: una fila por parte de la **anatomía de Figma**, con el nombre de la parte.
- `keyboard`: incluye siempre `Tab` (por dónde entra y sale el foco). Cada fila apunta con `story` al **nombre exacto del export** de la historia que la prueba (`npm run a11y:check` lo verifica). `optional: true` si la APG dice «optional».
- `wcag`: cómo se cumple cada criterio, con las relaciones de contraste reales de los tokens.
- `deviations`: si el componente sigue una decisión del sistema, copia la desviación de su contrato de referencia (ver `apg-map.md`).
- `manualChecks`: salen de los criterios de aceptación de la ficha; frases **comprobables** (qué hacer → qué se oye o se ve).

## Reglas
- No inventes teclas ni atributos que la página no pida. No omitas ninguno obligatorio.
- Una tecla opcional se implementa, o va a `deviations` con el motivo.
- Si la ficha de Figma dice algo distinto de la APG o de una decisión del sistema, o se contradice a sí misma, es un conflicto: **pregunta**.
- Las teclas se escriben con los nombres de `KeyboardEvent.key` (`ArrowRight`, `Home`, `' '`). La ficha las traduce con `keyLabel`.
- Si un patrón tiene varias variantes (activación automática o manual en Tabs, radio dentro o fuera de un toolbar), dilo en `focus` y elige con Carol.

## Ejemplos vivos
Lee el contrato aprobado más parecido antes de redactar el tuyo (no copies ejemplos de memoria: los contratos cambian):
- `src/components/SmallTab/SmallTab.a11y.ts`: Tabs con activación manual.
- `src/components/DateHourSelector/DateHourSelector.a11y.ts`: botones conmutables con foco de Toolbar y desviaciones de la APG aprobadas.
- `src/components/TicketSelector/TicketSelector.a11y.ts`: botones conmutables, una parada de Tab por tarjeta.
- `src/components/Button/Button.a11y.ts`: elemento nativo, sin desviaciones.
