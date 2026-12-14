# Informe: DateHourSelector (de Figma a código)

## Enlaces
- Figma: component set `DateHourSelector` (110:3908), ficha 423:49115 (desde `figma-export/DateHourSelector.md`, sin acceso en vivo a Figma).
- Storybook: `?path=/docs/componentes-datehourselector--docs` (no abierto: sin navegador).
- APG consultada en vivo el 2026-12-14: Button, ejemplo Button y Toolbar.

## Archivos
`src/components/DateHourSelector/` con `DateHourSelector.tsx`, `.css`, `.a11y.ts`, `.stories.tsx`, `.stories.css`, `.mdx`; export en `src/index.ts`. Reutiliza `Availability`, `AvailabilityLegend` y `useRovingFocus`. Punto de control 1 en `PUNTO_CONTROL_1.md`.

## Props (Figma → código)
`Date or hour` → `dateOrHour`; `Price` → `price`; `Selected` → `selected`; `Availability shape` → `availabilityShape`; `Type` → `type`; `State` → pseudoclases. Añadida `label` (nombre accesible completo).

## Matriz de trazabilidad
| Requisito | Implementación | Prueba |
|---|---|---|
| Botón conmutable `aria-pressed` | `DateHourSelector.tsx` (`aria-pressed={isSelected}`) | `SinSeleccionar`, `Seleccionada` |
| Tab: una parada, entra en la seleccionada | `useRovingFocus(count, selected ?? 0)` en la historia de grupo | `Teclado` · «Tab: entra en la tarjeta seleccionada» y «Tab: sale del grupo» |
| → ↓ / ← ↑ mueven el foco, sin dar la vuelta | `useRovingFocus` | `Teclado` · pasos de flechas |
| Inicio / Fin (opcionales) | `useRovingFocus` | `Teclado` · «Inicio» y «Fin» |
| Enter / Espacio seleccionan | `<button>` nativo | `Teclado` · «Enter», «Espacio» |
| Availability sin depender del color, oculta | `Availability` (`aria-hidden`), `availabilityShape` | `DisponibilidadBaja`, `DisponibilidadModerada` |
| Leyenda visible | `AvailabilityLegend` | `Grupo` |
| Nombre completo (4.1.2, 2.5.3) | prop `label` (sr-only) + texto visible `aria-hidden` | `SinSeleccionar`, `Hora`, axe |
| Foco visible (2.4.7) | `:focus-visible` con `--focus-style` + forced-colors | `Focus` |
| Hover / Active / selección por grosor (1.4.1) | `DateHourSelector.css` | `Hover`, `HoverSeleccionada`, `Active` |
| 116 × 60 px (2.5.8) | `width`/`height` con tokens de espaciado | revisión de ficha |

## Desviaciones aprobadas (Carol, 2026-12-14) y conflictos con Figma
1. `radiogroup` (anotación de Figma) → `role="group"` con botones `aria-pressed`.
2. Tab entra en la tarjeta seleccionada (o en la primera), no en «la primera fecha con función».
3. Días sin función: el componente no los pinta ni usa `aria-disabled`; el texto «sin función» lo pone el calendario.
4. Nuevo, surgido al probar: el `aria-label` de Figma («Viernes 23 de octubre de 2026, desde 15 €») no contiene el texto visible y axe falla (`label-content-name-mismatch`, WCAG 2.5.3). Se usa texto sr-only con el importe igual que el visible («desde 15,00 €»). Aplicado con la opción recomendada; pendiente de que Carol actualice el texto de la ficha de Figma.
Unificado también «poca disponibilidad» / «disponibilidad moderada» (la ficha dice a veces «baja»).

## Resultado de los comandos
- `npm run a11y:check`: DateHourSelector ✓. El comando termina con código 1 por `MapSeats` (faltan `.a11y.ts`, historias y mdx), un fallo que ya existía y no es de este cambio; no está en `pending`.
- `npx storybook tools test run src/components/DateHourSelector`: 11 tests pasan, axe sin violaciones (11 historias). Al principio fallaron: axe por 2.5.3 (corregido, ver 4) y el regex de `Teclado` con «Sábado» (corregido).
- `npm run lint`: sin errores (solo avisos previos de oxlint); `Tokens OK`.
- `npm run build`: OK.
- No ejecutado: `preview_start`, captura y revisión a 320 px (sin navegador).

## Pendiente para Carol (manual)
- [ ] VoiceOver + Safari: «Viernes 23 de octubre de 2026, desde 15,00 €, poca disponibilidad, botón de alternar, pulsado».
- [ ] Las formas de Availability no se anuncian por separado; NVDA + Firefox; VoiceOver iOS.
- [ ] Zoom 200 % y 320 px; alto contraste (forced-colors).
- [ ] Actualizar en Figma el texto del `aria-label` (decimales) y la anotación `radiogroup`.
- [ ] Posición exacta del indicador Availability (esquina superior izquierda, desplazamiento `--spacing-4`, estimada) y alineación del contenido (centrado): comprobar contra Figma.

Usa la skill /ui-review para ver los componentes cambiados en Storybook.
