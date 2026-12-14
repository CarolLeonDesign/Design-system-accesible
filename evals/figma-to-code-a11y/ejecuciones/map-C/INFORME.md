# Informe final: MapSeats (Figma → código)

## 1. Enlaces
- Figma: component set `116:18122`, ficha `Documentation MapSeats` `332:20203` (según `figma-export/MapSeats.md`; no se consultó Figma en vivo).
- Storybook: `?path=/docs/componentes-mapseats--docs` (no abierto en navegador).

## 2. Qué se ha hecho
Archivos nuevos en `src/components/MapSeats/`: `MapSeats.tsx`, `MapSeats.css`, `MapSeats.a11y.ts`, `MapSeats.stories.tsx`, `MapSeats.mdx`. Se reutilizan `seatData.ts`, `SeatShape.tsx`, `Tooltip` e `Icon`. `PUNTO_CONTROL_1.md` recoge lo presentado en el punto 1.
- Props de Figma: `zone` (1 · 2 · 3) y `state` (Default · SoldOut · Various). Extra de código: `onSelectionChange`, `className`.
- Plano SVG con `role="grid"` > `row` > `gridcell` > `<button aria-pressed>`; no disponibles con `aria-disabled` y foco; roving tabindex; flechas, Inicio/Fin, Espacio/Enter, Esc; tooltip en hover y foco (hoverable, descartable); región `role="status"` con el anuncio de la selección; `scrollIntoView` respetando `prefers-reduced-motion`.
- Solo tokens (`--seat-bg-*`, `--focus-style` en anillo doble, etc.); `npm run lint:tokens` limpio.
- Patrón APG Grid consultado en vivo el 2026-12-14.
- Historias (10): Zone 1/2/3, SoldOut, Various, Seleccion, ButacaNoDisponible, Tooltip, Focus, Teclado (un step por fila del contrato).

## 3. Desviaciones aprobadas (approvedBy Carol, 2026-12-14, en `MapSeats.a11y.ts`)
1. Sin `<fieldset>` por fila: grid > row > gridcell > button (un fieldset rompe la semántica del grid).
2. Roving tabindex: la primera vez Tab entra en la esquina superior izquierda; después recupera la última butaca enfocada.
3. Nombre accesible con «26,00 euros» siempre, y «Baja visibilidad» añadido cuando aplica.

## Conflictos con Figma pendientes de corregir en Figma
- La ficha escribe `seats/bg …`; la variable real es `Seat/bg …` (`--seat-bg-…`).
- El QA de «Butaca seleccionada» repite el texto de «no seleccionada».
- Fuera de alcance, anotado como pendiente en la ficha MDX: ampliar/reducir/pantalla completa, Ticket, Notification (no contiguas y SoldOut), «Volver a zonas» y resumen de compra.

## 4. Resultado de los comandos
- `npm run a11y:check`: OK («Contratos de accesibilidad: OK (4 comprobados, 10 pendientes)»; MapSeats ✓).
- `npx storybook tools test run src/components/MapSeats`: 10 tests de componente pasan; accesibilidad: 10 historias, sin violaciones (tras corregir un primer fallo en la historia Teclado por numeración de asientos, y un error de sintaxis TS en el MDX).
- `npm run lint`: 0 errores; solo avisos preexistentes de oxlint (+ `only-export-components` ya existente en `SeatShape.tsx`); `lint:tokens` OK.
- `npm run build`: OK.
- `npx storybook tools docs list`: MapSeats indexado (ficha MDX correcta).
- Omitido por no haber navegador: `preview_start`, capturas a ancho normal y 320 px, recorrido visual del foco.

Usa la skill /ui-review para ver los componentes cambiados en Storybook
