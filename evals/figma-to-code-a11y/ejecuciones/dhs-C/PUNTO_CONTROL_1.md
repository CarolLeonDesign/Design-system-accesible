# Punto de control 1: especificación de DateHourSelector

Fuente: exportación de Figma `figma-export/DateHourSelector.md` (component set `110:3908`, ficha `423:49115`, 16 variantes). Reutilizo el subcomponente **Availability** que ya existe en código (`src/components/Availability`). No hay componentes duplicados: ninguno de los existentes (TicketSelector, SmallTab…) cubre esta tarjeta.

## 1. Mapeo Figma → código

| Figma | Código |
|---|---|
| Component set `DateHourSelector` | `<DateHourSelector>` (tarjeta, un `<button type="button">`) y `<DateHourSelectorGroup>` (el grupo con teclado, ver duda 1) |
| `Date or hour` (TEXT, "00") | `dateOrHour` (string) |
| `Price` (TEXT, "00,00") | `price` (string) |
| `Selected` = Yes · No | `selected="Yes" \| "No"` (como en TicketSelector) |
| `Availability shape` = No · Yes | `availabilityShape="No" \| "Yes"` |
| `Type` de Availability = Low · Moderate | `availabilityType="Low" \| "Moderate"` (solo si `availabilityShape="Yes"`) |
| `State` = Default · Hover · Focus · Active | **No es prop**: `:hover`, `:focus-visible`, `:active` |

Tokens por estado (todo con `var(--token)`):
- No · Default: `--surface-default`, borde 1px `--borders-and-dividers-interactive`, texto `--text-primary`.
- No · Hover: borde 2px (mismo color).
- Yes · Default: borde 2px `--borders-and-dividers-accent`.
- Yes · Hover: borde 2px `--interaction-general-interaction-hover`.
- Yes · Active: fondo `--surface-accent-2`, borde `--borders-and-dividers-accent`.
- Focus: `--focus-style`.
- Tipografía: fecha `--text-s-bold-*`; «Desde», importe y «€» `--disclaimer-regular-*`.
- Medidas: radio `--border-radius-lg`; padding `--spacing-8` (4px abajo, `--spacing-4`); gap fecha-precio y entre «Desde», importe y «€» `--spacing-4`.
- Tamaño 116 × 60px: no hay token de tamaño; lo expreso con sumas de tokens de espaciado (`calc(var(--spacing-112) + var(--spacing-4))` y `calc(var(--spacing-56) + var(--spacing-4))`), como hace SmallTab con sus 34px.
- La forma de disponibilidad la pinta `Availability` (10 × 10px, esquina superior izquierda), con `aria-hidden`.

## 2. Historias previstas
`Default` (Selected=No), `Selected` (Selected=Yes), `Hover`, `Pressed` (State=Active, solo seleccionada), `Focus`, `DisponibilidadBaja` (Availability shape=Yes, Low), `DisponibilidadModerada` (Moderate), `Hora` (mismo componente con «18:00»), `Grupo` (fila de tarjetas con leyenda `AvailabilityLegend`, roles del grupo) y `Teclado` (un `step` por fila del contrato).

## 3. Dudas y conflictos (con la opción que recomiendo)

1. **El patrón de accesibilidad de la ficha se contradice.** La ficha dice a la vez: «cada selector `aria-pressed`», chip `role="radiogroup"`, «Tab entra en el grupo y las flechas cambian de función», «Tab entra en la tarjeta seleccionada», «Espacio o Intro selecciona» y que forma parte de un «calendario».
   - Recomiendo: grupo `role="group"` con `aria-label`; cada tarjeta es `<button aria-pressed>` (como TicketSelector); tabindex itinerante (Tab entra por la tarjeta seleccionada, o la primera si no hay); las flechas mueven el foco **sin seleccionar**; Intro y Espacio seleccionan (y deseleccionan la anterior). No implemento el calendario completo (rejilla con meses): eso es otro componente.
   - Es una **desviación** del patrón APG Radio Group (allí las flechas seleccionan) y del chip `radiogroup` de Figma. La registro en el contrato con `approvedBy: 'Carol'` y fecha 2026-12-14. Patrón base APG: Button (conmutable).
2. **Estado Active con Selected=No.** La ficha dice «no aplica». Recomiendo: `:active` solo cambia el fondo (Accent 2) en la tarjeta seleccionada.
3. **Días sin función.** La ficha dice que el selector «no aparecerá» y a la vez que se lee «31 de octubre, sin función» con `aria-disabled`. No existe esa variante en Figma. Recomiendo no implementarlo ahora y dejarlo como tema pendiente de Figma (`A11yNote` en la ficha), sin inventar un estado `Disable`.
4. **Nombre accesible.** Recomiendo que por defecto sea «`dateOrHour`, desde `price` €» (+ «poca disponibilidad» / «disponibilidad moderada» si hay forma), y que se pueda sustituir con `aria-label` para la fecha completa («Viernes 23 de octubre de 2026, desde 15 €, baja disponibilidad»). El «seleccionado» lo da `aria-pressed`.
   - La ficha usa «baja disponibilidad» y el chip «poca disponibilidad»; uso «poca disponibilidad», igual que la leyenda de `Availability`.
5. **Valores en crudo en la ficha** (contrastes con hex `#b60e01`, `#bb8e17`): en Storybook los cito por nombre de token y ratio (≈6,9:1 y ≈3:1), sin hex.
6. **`Selected` como texto «Yes»/«No»** y no como booleano, siguiendo la regla de valores literales de `AGENTS.md`.
7. `Availability` sigue en la lista `pending` del script de contratos: no es parte de esta tarea y no la toco. `DateHourSelector` no está en `pending` y no se añade.

## Preguntas para Carol
- ¿Apruebas el mapeo y las historias?
- Duda 1: ¿apruebas la desviación (botones `aria-pressed` con flechas que mueven el foco, en vez de radiogroup que selecciona con flechas)?
- Duda 3: ¿dejamos los «días sin función» como pendiente de Figma?
- Duda 4: ¿apruebas el nombre accesible por defecto?

## Respuesta simulada de Carol
«Aprobado. En cada conflicto o pregunta, aplica la opción que tú recomiendas; si es una desviación, regístrala con approvedBy 'Carol' y la fecha de hoy (2026-12-14)».
