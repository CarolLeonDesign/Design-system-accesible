# Informe: MapSeats (De Figma a código)

## 1. Enlaces
- Figma: component set `116:18122`, ficha `Documentation MapSeats` `332:20203` (según `figma-export/MapSeats.md`; no se consultó Figma en vivo).
- Storybook: `?path=/docs/componentes-mapseats--docs` (no abierto: sin navegador).
- Patrón APG: Grid (https://www.w3.org/WAI/ARIA/apg/patterns/grid/), ejemplo Data grids y patrón Button, leídos el 2026-12-14.

## 2. Archivos
`src/components/MapSeats/`: `MapSeats.tsx`, `MapSeats.css`, `MapSeats.a11y.ts`, `MapSeats.stories.tsx`, `MapSeats.mdx`, `seatLabel.ts` (nuevos); reutiliza `seatData.ts`, `SeatShape.tsx`, `MapPMR.tsx` (tooltip), `Tooltip` e `Icon`. Exportado en `src/index.ts`. MapSeats no estaba en `pending`, así que no hubo que quitarlo.

## 3. Matriz de trazabilidad
| Requisito APG / WCAG | Implementación | Prueba |
|---|---|---|
| Tab: una sola parada, entra en la primera butaca | `MapSeats.tsx:159` (tabindex móvil) | `Teclado` · «Tab: entra en la primera butaca» |
| Tab / Mayús + Tab salen del plano (2.1.2) | `MapSeats.tsx:159` | `Teclado` · «Tab: sale del plano», «Mayús + Tab…» |
| ← → misma fila, saltando pasillos, sin vuelta | `MapSeats.tsx:93-94` | `Teclado` · «→», «→ en el pasillo», «←» |
| ↑ ↓ fila contigua, columna más cercana | `MapSeats.tsx:88-98` | `Teclado` · «↓», «↑», «↓ entre bloques» |
| Inicio / Fin, Ctrl + Inicio / Fin (opcionales) | `MapSeats.tsx:97-98` | `Teclado` · «Fin», «Inicio», «Ctrl + Fin», «Ctrl + Inicio» |
| Espacio / Enter alternan `aria-pressed`, foco fijo | `<button>` nativo + `toggle` (`MapSeats.tsx:68`) | `Seleccion` · «Espacio», «Enter» |
| Butaca no disponible enfocable, `aria-disabled` | `MapSeats.tsx:161-162` | `NoDisponible`, `SoldOut` |
| Esc cierra el tooltip (1.4.13) | `MapSeats.tsx:100` | `Tooltip` · «Esc» |
| Tooltip hoverable y persistente (1.4.13) | tooltip dentro de la celda (`MapSeats.tsx`) | `Tooltip` · «Puntero», `Hover` |
| `role="grid"` > `row` > `gridcell` (1.3.1) | `MapSeats.tsx:131-141` | `Default` (rol y nombre) |
| Nombre accesible completo (4.1.2) | `seatLabel.ts` | `Default`, `Various`, `Teclado` (búsqueda por nombre) |
| Mensaje de estado (4.1.3) | `MapSeats.tsx:201` | `Seleccion` |
| Escenario con nombre, flecha oculta | `MapSeats.tsx` (`role="img"`, `aria-hidden`) | `Default`, `Zona3` |
| Foco visible, doble anillo (2.4.7) y desplazamiento (2.4.11) | `MapSeats.css` (ring), `MapSeats.tsx:171` | `Focus`; el desplazamiento solo se puede comprobar a mano |
| Área 24 × 24 (2.5.8), color + letra/✓ (1.4.1) | `MapSeats.css` `.map-seats__cell`, `SeatShape` | axe en las 12 historias; contraste ≥ 3:1 y tamaño: revisión manual |

## 4. Desviaciones aprobadas (Carol, 2026-12-14) y conflictos
Registradas en `MapSeats.a11y.ts`:
1. `fieldset` por fila de la ficha frente a Grid: se usa solo Grid.
2. Tab entra siempre en la primera butaca (ficha) frente a la última enfocada (APG): primera vez la primera; después, la última.
3. Tooltip con `aria-hidden` (ficha) frente a `aria-describedby` (APG Tooltip).
4. Escenario como `role="img"` con nombre.

Decisiones aplicadas sin desviación (opción recomendada): token real `Seat/bg…` (la ficha dice `seats/bg…`), precio como «26 euros» en el `aria-label`, «Baja visibilidad» añadido al nombre, mensaje «quitado» al deseleccionar, flechas sin vuelta en los extremos. Conflicto de Figma pendiente de corregir: la ficha escribe `seats/bg…` y la variable es `Seat/bg…`; la fila QA «Butaca seleccionada» repite el texto de la libre.

Pendiente (fuera de alcance): botones ampliar/reducir/pantalla completa y el Tab hacia «+», Notification de SoldOut, `<h2>` y «Volver a zonas», leyenda, Ticket y aviso de no contiguas, zoom/arrastre.

## 5. Resultado de los comandos
- `npm run a11y:check`: `✓ MapSeats` (y el resto sin fallos).
- `npx storybook tools test run src/components/MapSeats`: 12 de 12 historias pasan; accesibilidad: 12 historias, sin violaciones.
- `npm run lint`: sin errores; «Tokens OK». Avisos de oxlint (de `SeatShape.tsx`, ya existente, y de otros archivos) no bloquean. El aviso nuevo de `MapSeats.tsx` se resolvió moviendo `seatLabel` a `seatLabel.ts`.
- `npm run build`: correcto.
- No hecho por no haber navegador: `preview_start`, revisión a 320 px y captura.

## 6. Comprobaciones manuales pendientes (para Carol)
- [ ] VoiceOver + Safari: butaca libre «Entresuelo, Fila 2, Asiento 12, Tarifa C, 26 euros, no pulsado, botón de alternancia».
- [ ] VoiceOver + Safari: no disponible «… No disponible, botón, atenuado».
- [ ] VoiceOver + Safari: al pulsar Espacio se anuncia «Asiento 8, Fila 5 añadido. Total: 1 entrada».
- [ ] NVDA + Firefox: las flechas mueven el foco dentro del grid.
- [ ] Zoom 200 % y 320 px: el plano se desplaza, la ficha se ve completa.
- [ ] Alto contraste (forced-colors): foco y borde del escenario visibles.
- [ ] Revisión visual en Storybook: baja visibilidad (círculo medio relleno), tooltip junto a los bordes, ratio de contraste de tarifas ≥ 3:1.

Usa la skill /ui-review para ver los componentes cambiados en Storybook.
