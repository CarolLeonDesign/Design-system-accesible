# Informe: DateHourSelector a código

## 1. Enlaces
- Figma: component set `110:3908`, ficha «Documentation DateHourSelector» `423:49115` (de `figma-export/DateHourSelector.md`; no se consultó Figma en vivo).
- Storybook: `?path=/docs/componentes-datehourselector--docs` (no abierto: sin navegador visible).

## 2. Qué se ha hecho
Archivos nuevos en `src/components/DateHourSelector/`:
- `DateHourSelector.tsx`: tarjeta `<button aria-pressed>` con props `dateOrHour`, `price`, `selected` (Yes/No), `availabilityShape` (No/Yes), `availabilityType` (Low/Moderate); `State` no es prop (`:hover`, `:focus-visible`, `:active`). Reutiliza `Availability`. Incluye `DateHourSelectorGroup` (`role="group"`, roving tabindex, flechas mueven el foco, Intro y Espacio seleccionan).
- `DateHourSelector.css`: solo tokens (116 × 60px con `calc` de tokens de espaciado, ya que no hay token de tamaño).
- `DateHourSelector.a11y.ts`: contrato (APG Button, 8 filas de teclado, WCAG, desviación aprobada).
- `DateHourSelector.stories.tsx`: 12 historias (Default, Selected, Hover, HoverSelected, Pressed, Focus, AvailabilityLow, AvailabilityModerate, Hora, NombreCompleto, Grupo, Teclado).
- `DateHourSelector.mdx`: ficha con los 9 apartados.
- `PUNTO_CONTROL_1.md`: lo que se presentó a Carol (respuesta simulada: aprobado con las opciones recomendadas).
- `DateHourSelector` no estaba en `pending` de `scripts/check-a11y-contracts.mjs`: sin cambios.

## 3. Desviaciones y conflictos con Figma
- Desviación aprobada (approvedBy Carol, 2026-12-14): la ficha pide a la vez `radiogroup` y `aria-pressed` con «Intro o Espacio selecciona»; se implementa grupo de botones `aria-pressed` con flechas que mueven el foco sin seleccionar.
- Conflicto pendiente en Figma: el `aria-label` de ejemplo de la ficha («Viernes 23 de octubre de 2026, desde 15 €…») no contiene el texto visible y axe lo marca (WCAG 2.5.3). El código da por defecto el texto visible («18:00 Desde 18,00 €») más la disponibilidad en `sr-only`, y exige que un `aria-label` empiece por el texto visible.
- Pendiente de Figma: «días sin función» (sin variante `Disable`; no implementado); Active con Selected=No no aplica (solo `:active` en la seleccionada).
- Los contrastes de la ficha con hex se citan por token y ratio, sin hex.
- Incidente menor: un `git stash -u` accidental durante el trabajo se restauró con `stash pop` inmediato; no se perdió nada.

## 4. Resultado real de los comandos
- `npx storybook skills write-stories` y `component-docs` / `tools docs list`: ejecutados (aviso de TypeScript 7 en Storybook, ajeno al cambio).
- `npx storybook tools test run src/components/DateHourSelector`: **12 tests de componente pasan, 12 historias con accesibilidad sin violaciones.** (Un primer intento falló por `label-content-name-mismatch`; corregido.)
- `npm run a11y:check`: **DateHourSelector ✓**. El comando sale con código 1 por un fallo previo ajeno: `MapSeats` (faltan `MapSeats.a11y.ts`, `.stories.tsx` y `.mdx`); no se ha tocado.
- `npm run lint`: código 0; 8 avisos previos (`.storybook/preview.tsx`, `SeatShape.tsx`, `helpers.js`), ninguno en DateHourSelector; `Tokens OK`.
- `npm run build`: código 0 (`tsc -b && vite build`).
- No hecho: `preview_start`, capturas a 320 px y recorrido visual con teclado (requieren navegador visible).

Usa la skill /ui-review para ver los componentes cambiados en Storybook.
