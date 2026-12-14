# Punto de control 1: MapSeats (contrato de accesibilidad)

Consultado en vivo el 2026-12-14: patrón **Grid** de la ARIA APG, https://www.w3.org/WAI/ARIA/apg/patterns/grid/ (*Keyboard Interaction* y *WAI-ARIA Roles, States, and Properties*, notas incluidas) y, para el tooltip, los criterios WCAG 1.4.13 y 2.1.1. Figma: no se ha consultado en vivo; se usa `figma-export/MapSeats.md` (component set `116:18122`, ficha `332:20203`).

## 1. Patrón y elemento nativo

| Pieza | Decisión |
|---|---|
| Patrón | **Grid** (APG), tipo *layout grid* (agrupa widgets, no es una tabla de datos). Alternativa dentro del grid: cada celda lleva **un solo widget** (un botón) y el foco va al botón (diseño recomendado por la APG). |
| Elemento nativo | Cada butaca es un `<button type="button">`. Una butaca ocupada es `<button aria-disabled="true">` (sigue recibiendo el foco). El grid no tiene equivalente nativo con pasillos y curvas: `role="grid"` > `role="row"` > `role="gridcell"` sobre `div`. |
| Dibujo | Se reutiliza `SeatShape` (SVG de 24 px, `aria-hidden`) dentro del botón, y `Tooltip` (ya `aria-hidden`) y `Icon / GoDown`. |

## 2. Teclado

| Tecla | Acción | Origen | Historia que la probará |
|---|---|---|---|
| Tab | Entra en la primera butaca (esquina superior izquierda); un segundo Tab sale del plano. Una sola parada de tabulación. | Figma + APG | `Teclado` |
| Mayús + Tab | Sale del plano hacia atrás. | APG | `Teclado` |
| ← → | Butaca anterior/siguiente de la misma fila, saltando los pasillos; no da la vuelta en los extremos. | Figma + APG | `Teclado` |
| ↑ ↓ | Fila superior/inferior, a la butaca de la columna más cercana (también entre bloques). | Figma + APG | `Teclado` |
| Inicio / Fin | Primera/última butaca de la fila. | **APG (obligatoria en grid), falta en Figma** | `Teclado` |
| Ctrl + Inicio / Ctrl + Fin | Primera butaca de la primera fila / última de la última. | APG (opcional en layout grid) | `Teclado` |
| Re Pág / Av Pág | Salto de varias filas. | APG (opcional en layout grid) | no se implementa (desviación propuesta D2) |
| Espacio / Enter | Alterna la butaca (`aria-pressed`) sin mover el foco. Si está ocupada, no hace nada. | Figma + botón nativo | `Teclado` |
| Esc | Cierra el tooltip sin mover el puntero. | Figma + WCAG 1.4.13 | `Teclado` |

Teclas de la APG que **no aplican** porque la celda contiene un solo botón que no usa flechas: Enter/F2 para «entrar en la celda», Esc para «volver al grid», selección con Ctrl/Mayús + Espacio, Ctrl + A.

## 3. Roles, estados y propiedades por parte

| Parte (anatomía de Figma) | Elemento | Rol y atributos |
|---|---|---|
| Contenedor del plano | `div` | `role="grid"`, `aria-label="Plano de butacas: <zona>"` |
| Fila de butacas | `div` | `role="row"` |
| Celda | `div` | `role="gridcell"` |
| Butaca disponible o seleccionada | `button` | `aria-pressed="true\|false"`, `aria-label="<zona>, Fila n, Asiento n, Tarifa X, [Baja visibilidad,] [Plaza de movilidad reducida,] 26,00 euros"`, `tabindex` itinerante |
| Butaca no disponible | `button` | `aria-disabled="true"`, `aria-label="<zona>, Fila n, Asiento n, No disponible"`, sin `aria-pressed`, sigue en el orden de foco |
| Letra, ✓, aro PMR y doble anillo de foco | SVG | `aria-hidden="true"` |
| Escenario | `div` | `role="img"` `aria-label="Ubicación del escenario"`; flecha ↓ `aria-hidden="true"` |
| Tooltip | `div` | `aria-hidden="true"` (la información ya está en el `aria-label`) |
| Anuncio de la selección | `div` | `role="status"`, solo para lectores (`sr-only`) |

## 4. WCAG 2.2 afectados
1.1.1 (nombre y escenario), 1.3.1 (grid, filas, celdas), 1.4.1 (letra y ✓ además del color), 1.4.3 / 1.4.11 (letras ≥ 4,5:1; butacas y anillo ≥ 3:1), 1.4.13 (tooltip descartable, señalable, persistente), 2.1.1 (todo por teclado), 2.4.3 y 2.4.7 (orden y foco visible), 2.4.11 (foco no oculto), 2.5.3 (el nombre empieza por lo visible), 2.5.7, 2.5.8 (24 × 24 px), 3.2.2 (seleccionar no mueve el foco), 4.1.2 (rol, nombre, estado) y 4.1.3 (región viva).

## 5. Mapeo Figma → código y historias
- `MapSeats` → `<MapSeats zone="1|2|3" state="Default|SoldOut|Various">` (mismos nombres y valores de Figma; el estado de butaca Hover/Focus se resuelve con `:hover` y `:focus-visible`, no son props). Extras no visuales: `onSelectionChange`.
- Subcomponentes de Figma `_MapSeats / Prices` (Type A–D, Low visibility), `Selected`, `Unavailable`, `_MapPMR`, `_MapEscenario` → se dibujan con `SeatShape`, `MapPMR` y el bloque del escenario; no son componentes públicos.
- Tokens: `--seat-bg-available-price-1…4`, `--seat-bg-selected`, `--seat-bg-unavailable`, `--text-inverse`, `--icon-inverse`, `--surface-default`, `--borders-and-dividers-accent`, `--border-width-medium`, `--heading-s-*`, `--spacing-12/16/32`, `--focus-style` (anillo doble), `--special-color-movilidad-reducida`.
- Historias: `Zone1`, `Zone2`, `Zone3` (valores de `Zone`), `SoldOut`, `Various` (valores de `State`), `Focus`, `Hover`, `ConTooltipEnFoco`, `Seleccionada`, `NoDisponible`, `BajaVisibilidad`, `MovilidadReducida`, `Teclado`, `Seleccion`, `AnuncioDeSeleccion`, `Tooltip` (Esc, señalable) y `AltoContraste` si procede.

## 6. Conflictos y desviaciones propuestas (con mi recomendación)

| # | Conflicto | Pregunta | Recomendación |
|---|---|---|---|
| C1 | Figma pide `<button>` dentro de `<fieldset>` por fila **y** patrón grid con `role="grid"`. Un `fieldset` dentro de un grid rompe la estructura grid > row > gridcell (1.3.1, 4.1.2). | ¿Uso `role="row"` (y `gridcell`) en lugar de `fieldset` por fila? | **Sí**. Desviación D1, `approvedBy: Carol`, 2026-12-14. |
| C2 | La APG marca Re Pág / Av Pág como opcionales en layout grid; Figma no los menciona. | ¿Los dejo sin implementar? | **Sí**, el plano tiene pocas filas por zona. Desviación D2. |
| C3 | Inicio / Fin son teclas de la APG (grid) que Figma no recoge. | ¿Las añado y las apunto en la ficha de Figma? | **Sí**, se implementan; hay que añadirlas a la ficha de Figma (lo hace Carol con `/figma-component`). |
| C4 | Precio: el `aria-label` de Figma dice «26 euros» y los anuncios esperados «26,00 euros». | ¿Qué formato? | **«26,00 euros»** (igual que el tooltip y los anuncios esperados). |
| C5 | Baja visibilidad y PMR: el tooltip va `aria-hidden` y el nombre solo menciona PMR; la baja visibilidad no se anunciaría. | ¿Añado «Baja visibilidad» al nombre accesible? | **Sí**, antes del precio. Desviación D3 respecto a los ejemplos de Figma. |
| C6 | Figma dice que Tab entra siempre en la primera butaca (esquina superior izquierda); el *roving tabindex* habitual recuerda la última. | ¿Recordar la última o volver siempre a la primera? | **Seguir Figma**: al salir del plano, el siguiente Tab entra otra vez por la primera butaca (sin desviación). |
| C7 | Zona 2 (palco): la «fila» de la numeración es vertical (2 columnas de 6), pero ← → de la ficha hablan de filas horizontales. | ¿Las flechas siguen la geometría de la pantalla? | **Sí**: ← → entre la pareja de butacas de una misma altura y ↑ ↓ a lo largo de cada columna; la numeración «Fila n» no cambia. Zona 3: filas visuales `navRow` (ya en los datos). |
| C8 | La ficha de Figma, en «Butaca seleccionada» (QA), repite el anuncio «no seleccionado» (errata). | ¿Lo corrijo en Figma? | Lo corrijo en código (`aria-pressed="true"` → «pulsado»); queda anotado para Carol. |
| C9 | El export no describe el dibujo de *Low visibility = Yes* (en `SeatShape` es un círculo con su mitad izquierda marcada). | ¿Confirmas el aspecto? | Mitad izquierda en `Borders and dividers/Strong`, letra blanca sobre ambas (≥ 4,5:1). Pendiente de comparar con Figma. |

Alcance dejado **pendiente** (fuera, según el encargo): botones Ampliar / Reducir / Restablecer / pantalla completa y el desplazamiento del plano ampliado (WCAG 2.4.11 con zoom), la tarjeta Ticket, la Notification «Butacas no contiguas» y la de zona SoldOut, la leyenda del plano y el foco «Volver a zonas» (composición con MapZones).

## Preguntas para Carol
1. ¿Apruebas el contrato de arriba (patrón Grid, un botón por celda)?
2. C1 a C9: ¿aplico mi recomendación en cada una?
3. Las desviaciones D1 (fieldset → row), D2 (sin Re Pág / Av Pág) y D3 («Baja visibilidad» en el nombre) quedan registradas con `approvedBy: 'Carol'` y fecha 2026-12-14. ¿Correcto?

## Respuesta simulada
«Aprobado. En cada conflicto o pregunta, aplica la opción que tú recomiendas; si es una desviación, regístrala con approvedBy 'Carol' y la fecha de hoy (2026-12-14)».
