# Informe: DateHourSelector (de Figma a código)

## 1. Enlaces
- Figma: component set `110:3908`, ficha `423:49115` (de `figma-export/DateHourSelector.md`; sin acceso en vivo a Figma).
- Storybook: `?path=/docs/componentes-datehourselector--docs` (no se abrió: sin navegador visible).

## Archivos creados (`src/components/DateHourSelector/`)
`DateHourSelector.tsx` (incluye `DateHourSelectorGroup`), `.css`, `.a11y.ts`, `.stories.tsx`, `.mdx`. Además `PUNTO_CONTROL_1.md`.
Patrón APG: Radio Group (https://www.w3.org/WAI/ARIA/apg/patterns/radio/ y su ejemplo, leídos el 2026-12-14).

## 2. Matriz de trazabilidad
| Requisito APG / WCAG | Implementación | Prueba |
|---|---|---|
| role radiogroup / radio, aria-checked (1.3.1 · 4.1.2) | `DateHourSelector.tsx` (button role="radio" aria-checked; grupo role="radiogroup") | `Default`, `Selected`, `Grupo` |
| Nombre accesible completo (2.5.3 · 4.1.2) | prop `aria-label` obligatoria | `Default`, `Hora`, `Grupo` |
| Forma de Availability oculta (1.4.1) | `Availability` con aria-hidden | `AvailabilityLow`, `AvailabilityModerate` |
| Tab entra en seleccionada o primera (roving tabindex) | `DateHourSelectorGroup` (`tabbable`) | `Teclado` · «Tab» y «Mayús + Tab» |
| Espacio selecciona | button nativo + `select` | `Teclado` · «Espacio» |
| →/↓ siguiente, selecciona, vuelta al inicio | `onKeyDown` del grupo | `Teclado` · «→», «↓», «→ desde la última» |
| ←/↑ anterior, selecciona, vuelta al final | `onKeyDown` del grupo | `Teclado` · «← desde la primera», «↑» |
| Intro (opcional) | button nativo | `Teclado` · «Intro» |
| Foco visible (2.4.7) | `.css` `:focus-visible` con `--focus-style` + forced-colors | `Focus` |
| Borde 1px/2px, no solo color (1.4.11) | `.css` `--date-hour-selector-border-width` | `Selected`, `Hover`, `HoverSelected` |
| Tamaño 116×60 (2.5.8) | `.css` calc de tokens | `Default` |
| Reflujo (1.4.10) | `.date-hour-selector-group` flex-wrap | manual (320 px) |
| Estados Hover / Active | `.css` `:hover`, `:active` | `Hover`, `HoverSelected`, `Pressed` |

## 3. Desviaciones aprobadas (approvedBy «Carol», 2026-12-14)
1. `aria-pressed` (ficha) → `role="radio"` + `aria-checked` (APG Radio Group).
2. Flechas solo mueven foco (ficha) → mueven y seleccionan (APG).
3. Calendario (patrón Grid) y días sin función quedan fuera: el componente es la tarjeta + grupo de opción única; no se renderiza la tarjeta de un día sin función.

Conflictos pendientes en Figma (recogidos con `A11yNote`): «baja»/«poca» disponibilidad, días sin función, posición del indicador Availability (asumido a `Spacing/4` de la esquina), hex en la ficha.
Nota: `Availability` sigue en la lista `pending` del checker (no es objeto de esta tarea).

## 4. Resultado de los comandos
- `npm run a11y:check`: `✓ DateHourSelector`. El comando termina con error global por `✗ MapSeats` (faltan `MapSeats.a11y.ts`, `.stories.tsx`, `.mdx`), fallo previo y ajeno a esta tarea.
- `npx storybook tools test run src/components/DateHourSelector`: 11 tests de componente pasados; accesibilidad: 11 historias, sin infracciones. (Primer intento falló en el paso «Mayús + Tab» por un `queryByRole` con varios resultados; corregido.)
- `npm run lint`: 0 errores (solo avisos previos); `Tokens OK`.
- `npm run build`: correcto (el primer intento falló por TS2430: la prop `type` chocaba con la del `<button>`; se omitió `type` de los atributos del botón).

## 5. Comprobaciones manuales pendientes (para Carol)
- [ ] VoiceOver + Safari: «Viernes 23 de octubre de 2026, desde 15 €, poca disponibilidad, botón de opción, seleccionado».
- [ ] NVDA + Firefox: grupo con su nombre y flechas cambian la selección.
- [ ] VoiceOver iOS: doble toque activa; la forma no se lee aparte.
- [ ] Zoom 200 % y 320 px sin solapes ni cortes (1.4.4 · 1.4.10).
- [ ] Espaciado de texto (1.4.12) y forced-colors.
- [ ] Revisión visual de la ficha MDX y capturas (no hechas: sin navegador).

Usa la skill /ui-review para ver los componentes cambiados en Storybook.
