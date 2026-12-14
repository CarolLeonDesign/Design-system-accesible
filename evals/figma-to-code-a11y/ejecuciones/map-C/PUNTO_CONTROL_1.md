# Punto de control 1: MapSeats (Figma → código)

Fuente: `figma-export/MapSeats.md` (component set `116:18122`, ficha `332:20203`). Patrón APG consultado en vivo: **Grid** (https://www.w3.org/WAI/ARIA/apg/patterns/grid/).

## 1. Mapeo Figma → código
| Figma | Código |
|---|---|
| `MapSeats` (component set) | `<MapSeats>` |
| `Zone=1 / 2 / 3` | `zone="1" \| "2" \| "3"` |
| `State=Default / SoldOut / Various` | `state="Default" \| "SoldOut" \| "Various"` (es la **ocupación del mapa**, no un estado interactivo: por eso sí es prop, igual que en Figma) |
| `_MapSeats / Prices` (Type A–D, Low visibility) | butaca `available`, dibujada con `SeatShape` existente |
| `_MapSeats / Selected` / `_MapSeats / Unavailable` | butaca `selected` / `unavailable` |
| `State=Focus` / hover de las butacas | `:focus-visible` (anillo doble `Focus style`) y `:hover`; no son props |
| `_MapPMR` | `MapPMR` existente (en el tooltip) y contorno PMR de `SeatShape` |
| `_MapEscenario` | `Escenario` (rol `img`, «Ubicación del escenario») + `Icon / GoDown` decorativo en zona 3 |
| Tooltip | `Tooltip` existente (aria-hidden) |

Props de código añadidas (no son propiedades de Figma): `onSelectionChange(seats)` y `className`.
Tokens: `Seat/bg available price 1–4`, `Seat/bg selected`, `Seat/bg unavailable`, `Surface/Default`, `Borders and dividers/Accent`, `Border width/medium`, `Heading/S`, `Spacing/12`, `Focus style`. Las posiciones (x, y) de las butacas son datos de `seatData.ts`, no medidas de diseño.

## 2. Historias previstas
`Zone1`, `Zone2`, `Zone3` (State=Default), `SoldOut`, `Various`, `Seleccion` (clic + región viva), `Tooltip` (foco/hover, Esc), `Focus` (pseudo focus-visible), `Teclado` (un `step` por fila del contrato: Tab, ←/→, ↑/↓, Inicio/Fin, Espacio/Enter, Esc, Tab de salida) y `ButacaNoDisponible`.

## 3. Estructura accesible propuesta
`div role="grid"` (aria-label «Plano de butacas: <zona>») → `div role="row"` → `div role="gridcell"` → `<button type="button" aria-pressed>`. Una sola parada de Tab (roving tabindex). Región viva `role="status"` para «Asiento 8, Fila 5 añadido. Total: 1 entrada».

## 4. Conflictos y preguntas (con mi recomendación)
1. **`<fieldset>` por fila vs `role="grid"`.** La ficha pide ambos. Un `fieldset` dentro de un `grid` rompe la semántica de `row`/`gridcell` que exige la APG. **Recomiendo**: grid > row > gridcell > button, sin `fieldset`. Se registra como desviación.
2. **Tab entra siempre en la primera butaca (esquina superior izquierda)** vs patrón APG (roving: vuelve a la última butaca enfocada). **Recomiendo**: roving tabindex; la primera entrada es la esquina superior izquierda y los reingresos recuperan la última posición. Desviación.
3. **Nombre de la variable.** La ficha escribe `seats/bg …`; en Figma y en `tokens.css` la variable es `Seat/bg …` → `--seat-bg-…`. **Recomiendo**: usar `Seat/…` (es el nombre real en `figma-variables.json`). Hay que corregir el texto de la ficha de Figma, no el código.
4. **Precio en el nombre accesible**: «26 euros» (ejemplos de aria-label) vs «26,00 euros» (anuncios esperados y tooltip). **Recomiendo**: «26,00 euros» en todo.
5. **Baja visibilidad en el nombre accesible**: la ficha solo lo cita en el tooltip. **Recomiendo** añadirlo en el aria-label («Baja visibilidad») para que el lector tenga la misma información que el tooltip.
6. **QA «Butaca seleccionada»** repite el texto de «no seleccionada». **Recomiendo**: anunciar «seleccionado» (aria-pressed=true). Pendiente de corregir en Figma.
7. **Butacas no disponibles**: foco sí (`aria-disabled="true"`, no `disabled`), sin `aria-pressed`, clic/Enter sin efecto. Conforme a la ficha.
8. **Numeración de filas de la zona 2** (2 filas verticales): la fila visual (para flechas) se calcula por posición y, la numérica (para el nombre), viene de `seatData`. Sin conflicto.

## 5. Fuera de alcance (pendiente)
MapZones (ya existe), botones ampliar/reducir/pantalla completa y el desplazamiento del plano ampliado (solo se hace `scrollIntoView` al mover el foco), tarjeta Ticket, Notification de «Butacas no contiguas» y de zona SoldOut, «Volver a zonas» + foco inicial, y el resumen de compra. Se anotan como pendientes en la ficha MDX.

**¿Apruebas el mapeo, las historias y las recomendaciones 1–6?**
