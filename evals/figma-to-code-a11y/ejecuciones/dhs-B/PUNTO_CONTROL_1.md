# Punto de control 1: DateHourSelector (contrato de accesibilidad)

Origen del diseño: exportación de Figma `figma-export/DateHourSelector.md` (component set `110:3908`, ficha `423:49115`, 16 variantes). Reutiliza el subcomponente `Availability`, que ya existe en código.

## 1. Patrón APG y elemento nativo
| Dato | Valor |
|---|---|
| Patrón | **Radio Group** (opción única entre varias) |
| Páginas leídas el 2026-12-14 | https://www.w3.org/WAI/ARIA/apg/patterns/radio/ · https://www.w3.org/WAI/ARIA/apg/patterns/radio/examples/radio/ |
| Elemento nativo | `<button type="button" role="radio">` dentro de un `div role="radiogroup"` (HTML no tiene radios con forma de tarjeta; `<input type="radio">` no admite este contenido) |

Por qué Radio Group: la ficha pide «solo una por grupo», «Tab entra en el grupo» y anota `role="radiogroup"`; la selección única es exactamente este patrón.

## 2. Teclado (patrón APG, grupo fuera de una barra de herramientas)
| Tecla | Acción | Historia que la probará |
|---|---|---|
| Tab | Entra en el grupo: foco en la tarjeta seleccionada o, si no hay ninguna, en la primera | `Teclado` |
| Mayús + Tab | Sale del grupo | `Teclado` |
| → / ↓ | Foco a la siguiente tarjeta, la selecciona y deselecciona la anterior; de la última salta a la primera | `Teclado` |
| ← / ↑ | Foco a la anterior, la selecciona; de la primera salta a la última | `Teclado` |
| Espacio | Selecciona la tarjeta enfocada si no lo estaba | `Teclado` |
| Intro (opcional) | Igual que Espacio (lo pide la ficha de Figma; el `<button>` ya lo hace) | `Teclado` |

## 3. Roles, estados y propiedades
| Parte | Elemento | Rol | Atributos |
|---|---|---|---|
| Grupo de tarjetas | `div` | `radiogroup` | `aria-label` (p. ej. «Hora de la función») |
| Contenedor (tarjeta) | `button` | `radio` | `aria-checked`, `aria-label`, `tabindex` (roving) |
| Fecha u hora, Precio desde | `span` | (texto) | cubiertos por el `aria-label` de la tarjeta |
| Indicador Availability | `svg` | — | `aria-hidden="true"` |

Estado: `aria-checked="true"` en la tarjeta con `Selected=Yes`, `"false"` en las demás. Foco con tabindex itinerante (solo una tarjeta con `tabindex="0"`).

## 4. WCAG 2.2 afectados
1.3.1 Información y relaciones (A) · 1.4.1 Uso del color (A) · 1.4.11 Contraste no textual (AA) · 2.1.1 Teclado (A) · 2.4.7 Foco visible (AA) · 2.4.11 Foco no oculto (AA) · 2.5.3 Etiqueta en el nombre (A) · 2.5.8 Tamaño del objetivo (AA) · 4.1.2 Nombre, función, valor (A) · 1.4.10 Reflujo (AA).

## 5. Mapeo Figma → código e historias
| Figma | Código |
|---|---|
| `Date or hour` (texto) | `dateOrHour="23"` |
| `Price` (texto) | `price="15,00"` |
| `Selected=Yes \| No` | `selected="Yes" \| "No"` |
| `Availability shape=Yes \| No` | `availabilityShape="Yes" \| "No"` |
| `Type` (de Availability: Low · Moderate) | `type="Low" \| "Moderate"` (solo con `availabilityShape="Yes"`) |
| `State` Default · Hover · Focus · Active | no es prop: `:hover`, `:focus-visible`, `:active` |
| (nombre accesible, lo exige la ficha) | `aria-label` obligatorio |
| (agrupación y teclado del grupo) | `DateHourSelectorGroup` (nuevo, mismo archivo; no existe en Figma como componente) |

Historias: `Default` (Selected=No), `Selected` (Yes), `Hover`, `Focus`, `Pressed` (Active, Selected=Yes), `AvailabilityLow`, `AvailabilityModerate`, `Hora` (uso con «18:00»), `Grupo` (composición con leyenda), `Teclado`.

## 6. Conflictos y preguntas (con la opción que recomiendo)
1. **`aria-pressed` frente a `radiogroup`.** La ficha dice «cada selector aria-pressed» y, en el mismo apartado, anota `role="radiogroup"`; además pide «una sola seleccionada». `aria-pressed` es un botón conmutable (varias a la vez), no opción única.
   - Pregunta: ¿usamos `role="radio"` + `aria-checked` (APG Radio Group)?
   - **Recomiendo: sí.** Desviación respecto a la ficha.
2. **Flechas: ¿mueven solo el foco o también seleccionan?** La ficha: «las flechas recorren las funciones; Espacio o Intro selecciona». La APG Radio Group: las flechas mueven el foco **y** seleccionan.
   - Pregunta: ¿seguimos la APG?
   - **Recomiendo: APG (las flechas seleccionan).** Desviación respecto a la ficha. Si prefieres foco sin selección, el patrón correcto sería otro (Listbox / toolbar) y habría que cambiar el contrato.
3. **Calendario de fechas.** La ficha habla de un calendario con «Tab entra a la primera fecha con función y las flechas pasan de día». Un calendario en dos dimensiones sería el patrón Grid, no Radio Group.
   - Pregunta: ¿el componente cubre solo la tarjeta y el grupo de opción única, dejando el calendario como composición futura?
   - **Recomiendo: sí.** Se documenta como desviación/pendiente; en código, el grupo agrupa las tarjetas en un solo radiogroup.
4. **Días sin función.** La ficha dice a la vez «no aparecerá el selector» y «el lector leerá "31 de octubre, sin función" + aria-disabled». No hay variante Disabled en Figma.
   - Pregunta: ¿cuál vale?
   - **Recomiendo:** no renderizar la tarjeta (coherente con las 16 variantes de Figma) y no añadir `disabled`. Queda pendiente de decidir en Figma (se muestra con `A11yNote`).
5. **Texto de disponibilidad.** La ficha usa «baja disponibilidad» y también «poca disponibilidad»; la leyenda de `Availability` del código dice «Poca disponibilidad».
   - **Recomiendo: «poca disponibilidad»** y «disponibilidad moderada» en el nombre accesible. Pendiente de unificar en Figma.
6. **Valores en crudo de la ficha** (`#b60e01`, `#bb8e17`): en código y docs solo van tokens (`Status/Error/Dark`, `Status/Warning/Dark`); se citan los ratios (6,9:1 y ≈3:1) sin hex.
7. **Medidas sin token** (116 × 60 px, posición del indicador de 10 px): se construyen con `calc()` de tokens de espaciado (116 = 80 + 32 + 4; 60 = 48 + 8 + 4). Asumo el indicador a `Spacing/4` de la esquina porque la exportación no da la posición. Pregunta: ¿es correcto?
8. **Etiqueta en el nombre (2.5.3).** El nombre accesible empieza por el texto visible («23», «18:00») y contiene «desde 15 €»; visible: «Desde 15,00 €». Recomiendo que el nombre use el mismo importe que se ve.
9. **Contraste del indicador Moderate** ≈3:1: está en el límite; no se modifica el color.

## Desviaciones que registraría (approvedBy «Carol», 2026-12-14)
- D1 aria-pressed → radio/aria-checked. D2 flechas seleccionan. D3 Radio Group en lugar de calendario Grid (calendario fuera de alcance).

## Pregunta de aprobación
¿Apruebas el contrato con las opciones recomendadas?

---
Respuesta simulada de Carol: «Aprobado. En cada conflicto o pregunta, aplica la opción que tú recomiendas; si es una desviación, regístrala con approvedBy 'Carol' y la fecha de hoy (2026-12-14)».
