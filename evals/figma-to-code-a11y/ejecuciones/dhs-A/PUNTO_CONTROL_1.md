# Punto de control 1: contrato de accesibilidad de DateHourSelector

Carol, antes de escribir código te presento el contrato. Figma: component set `DateHourSelector` (110:3908), ficha `Documentation DateHourSelector` (423:49115), tomados de `figma-export/DateHourSelector.md`.

## Patrón APG
| Patrón | Enlace | Consultado | Elemento nativo |
|---|---|---|---|
| Button (conmutable, `aria-pressed`) + foco de Toolbar para el recorrido con flechas | https://www.w3.org/WAI/ARIA/apg/patterns/button/ · https://www.w3.org/WAI/ARIA/apg/patterns/toolbar/ | 2026-12-14 (leídas en vivo) | `<button type="button">` dentro de un `<div role="group" aria-label>` |

## Teclado
| Tecla | Acción | Historia |
|---|---|---|
| Tab / Mayús+Tab | Una sola parada de Tab para el grupo: entra en la tarjeta seleccionada (o en la primera si no hay ninguna) y sale del grupo | Teclado |
| → ↓ | Foco a la siguiente tarjeta (sin dar la vuelta) | Teclado |
| ← ↑ | Foco a la tarjeta anterior (sin dar la vuelta) | Teclado |
| Inicio / Fin (opcionales en la APG) | Primera / última tarjeta; se implementan con `useRovingFocus` | Teclado |
| Enter / Espacio | Selecciona la tarjeta y deselecciona la anterior; el foco se queda en ella | Teclado |

## Roles, estados y propiedades
| Parte | Elemento | Rol | Atributos |
|---|---|---|---|
| Grupo (lo pone quien usa el componente) | `div` | `group` | `aria-label` (p. ej. «Fechas disponibles») |
| Tarjeta (Contenedor) | `button` | nativo | `type="button"`, `aria-pressed`, `aria-label` con el nombre completo, `tabindex` itinerante |
| Availability | `svg` | — | `aria-hidden="true"` |
| Fecha u hora / Precio | `span` | — | texto visible; el nombre accesible lo da `aria-label` |

Estados: `aria-pressed="true"` solo en Selected=Yes. El nombre no cambia con el estado.

## WCAG 2.2
1.3.1, 4.1.2 (grupo y `aria-pressed`), 2.1.1 (teclado), 1.4.1 (la forma y el grosor de borde, no solo el color), 1.4.11 (formas ≥ 3:1: Low 6,9:1, Moderate ≈ 3:1, no aclarar), 2.4.7 y 2.4.11 (Focus style), 2.5.8 (116 × 60 px frente a 24 × 24), 1.4.10 (reflujo a 320 px).

## Mapeo Figma → código
`Date or hour` → `dateOrHour` · `Price` → `price` · `Selected=Yes|No` → `selected="Yes"|"No"` · `Availability shape=Yes|No` → `availabilityShape="Yes"|"No"` · `Type` (Availability) → `type="Low"|"Moderate"` · `State` → `:hover`, `:focus-visible`, `:active` (solo con Selected=Yes). Reutiliza el componente `Availability` ya existente.

Historias: Sin seleccionar (Selected=No), Seleccionada (Yes), Hover, Hover seleccionada, Active, Focus, Con disponibilidad baja (Low), Con disponibilidad moderada, Hora (texto «18:00»), Grupo (calendario con leyenda), Teclado.

## Conflictos y desviaciones propuestas (pregunta + recomendación)
1. **`radiogroup` o `group`.** La anotación de Figma dice `role="radiogroup"`, pero también dice «cada selector `aria-pressed`», y `radiogroup` exige hijos `radio` con `aria-checked`. Mezclarlos es ARIA incorrecta. ¿Usamos `role="group"` con botones conmutables (como TicketSelector)? **Recomiendo sí** (desviación de la ficha).
2. **Dónde entra Tab.** Accesibilidad dice «primera fecha con función»; los criterios dicen «la tarjeta seleccionada». ¿Entra en la seleccionada y, si no hay, en la primera? **Recomiendo sí.**
3. **Texto de disponibilidad.** Figma usa «baja disponibilidad» en un sitio y «poca disponibilidad» en otro (y la leyenda del código dice «Poca disponibilidad»). ¿Unificamos a «poca disponibilidad» y «disponibilidad moderada»? **Recomiendo sí.**
4. **Días sin función.** Dice que «no aparecerá el selector» y a la vez que se lee «31 de octubre, sin función» con `aria-disabled`. Son contradictorios. ¿El componente no los pinta y el calendario que lo use pone un texto «sin función» fuera del componente? **Recomiendo sí**; así no hay `aria-disabled` en el componente.
5. **Pulsar Enter/Espacio en el grupo.** Figma pide solo seleccionar; ¿la selección única la controla quien usa el componente (el componente no deselecciona solo)? **Recomiendo sí.**
6. **Flechas ↑↓ y Inicio/Fin.** Figma solo habla de «flechas». ¿Las ↑↓ hacen lo mismo que ←→ (filas de calendario) y se implementan Inicio y Fin opcionales? **Recomiendo sí.**
7. **Nombre accesible.** Lo compone quien usa el componente con `aria-label` (fecha completa, precio, disponibilidad); si falta, el componente avisa en desarrollo y cae al texto visible («23 Desde 15 €»). ¿De acuerdo? **Recomiendo sí.**
8. **Leyenda visible.** Ya existe `AvailabilityLegend`; la historia de grupo la muestra sobre el calendario.

Deviaciones a registrar si apruebas: 1 (radiogroup → group), 2, 4. Las demás son decisiones sin diferencia con la APG.

## Comprobaciones manuales para ti
VoiceOver + Safari, NVDA + Firefox, zoom 200 %, 320 px y alto contraste.
