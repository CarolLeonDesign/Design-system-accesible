# Punto de control 1: contrato de accesibilidad de MapSeats

Carol, antes de escribir el componente necesito tu «sí» a este contrato. Fuente de Figma: `figma-export/MapSeats.md` (component set `116:18122`, ficha `332:20203`). Fuente APG: leída en vivo el 2026-12-14.

## 1. Patrón, enlace y elemento nativo
| Qué | Valor |
|---|---|
| Patrón principal | Grid (layout grid): https://www.w3.org/WAI/ARIA/apg/patterns/grid/ |
| Ejemplo | Data grids: https://www.w3.org/WAI/ARIA/apg/patterns/grid/examples/data-grids/ (solo para el tabindex móvil y las teclas) |
| Patrón de cada butaca | Button (botón conmutable, `aria-pressed`): https://www.w3.org/WAI/ARIA/apg/patterns/button/ |
| Elemento nativo | `<button type="button">` dentro de cada `gridcell`. El grid no tiene elemento nativo. |

## 2. Teclado (tecla · acción · historia que la probará)
| Tecla | Acción | Historia |
|---|---|---|
| Tab | Entra en el plano (una sola parada): la primera butaca la primera vez, y la última con foco al volver. Tab de nuevo sale del plano. | Teclado |
| Mayús + Tab | Sale del plano hacia atrás. | Teclado |
| ← → | Butaca anterior / siguiente de la misma fila visual, saltando pasillos. No da la vuelta en los extremos. | Teclado |
| ↑ ↓ | Fila visual superior / inferior, a la butaca de columna más cercana (también entre bloques). | Teclado |
| Inicio / Fin | Primera / última butaca de la fila (opcional en layout grid). | Teclado |
| Ctrl + Inicio / Ctrl + Fin | Primera butaca de la primera fila / última de la última (opcional). | Teclado |
| Espacio / Enter | Alterna disponible ↔ Selected (`aria-pressed`) y mantiene el foco. En una butaca no disponible no hace nada. | Teclado, Seleccion |
| Esc | Cierra el tooltip sin mover el puntero (1.4.13). | Tooltip |

## 3. Roles, estados y propiedades por parte
| Parte | Elemento | Rol | Atributos |
|---|---|---|---|
| Contenedor del plano | div | `grid` | `aria-label` («Plano de Patio de butacas») |
| Fila visual | div | `row` | — |
| Celda | div | `gridcell` | — |
| Butaca libre / seleccionada | button | (nativo) | `aria-label` completo, `aria-pressed="true\|false"`, `tabindex` móvil |
| Butaca no disponible | button | (nativo) | `aria-label` con «No disponible», `aria-disabled="true"`, sigue siendo enfocable |
| Escenario | div | `img` | `aria-label="Ubicación del escenario"`; flecha ↓ con `aria-hidden` |
| Dibujo de la butaca, letra, ✓, icono PMR | svg | — | `aria-hidden="true"` |
| Tooltip | div | — | `aria-hidden="true"` (la información ya está en el `aria-label`) |
| Anuncio de selección | div | `status` | texto «Asiento 8, Fila 5 añadido. Total: 1 entrada» |

Estados: `aria-pressed` (true si Selected), `aria-disabled` (true si Unavailable). Estado Figma `State=SoldOut` = todas las butacas no disponibles y aun así enfocables.

## 4. WCAG 2.2 afectados
1.1.1, 1.3.1, 1.4.1 (letra y ✓ además del color), 1.4.11 (contraste no textual ≥ 3:1), 1.4.13 (tooltip descartable, hoverable y persistente), 2.1.1, 2.1.2 (Tab sale), 2.4.3, 2.4.7 y 2.4.11 (foco visible y no tapado; el plano se desplaza al enfocar), 2.5.8 (butaca de 24 × 24 px), 4.1.2, 4.1.3 (región de estado).

## 5. Mapeo Figma → código
| Figma | Código |
|---|---|
| `MapSeats` | `<MapSeats>` |
| `Zone=1 \| 2 \| 3` | `zone="1" \| "2" \| "3"` |
| `State=Default \| SoldOut \| Various` | `state="Default" \| "SoldOut" \| "Various"` |
| `_MapSeats / Prices`, `Selected`, `Unavailable` | dibujo con `SeatShape` (ya existe) dentro de cada botón |
| `_MapPMR` | `MapPMR` (ya existe) en la leyenda/tooltip; el contorno PMR va en `SeatShape` |
| `State` de cada butaca (Default/Focus) | no es prop: `:focus-visible` |
| Tokens | `--seat-bg-available-price-1…4`, `--seat-bg-selected`, `--seat-bg-unavailable`, `--text-inverse`, `--icon-inverse`, `--focus-style`, `--surface-default`, `--borders-and-dividers-accent`, `--border-width-medium`, `--heading-s-*`, `--spacing-12/16/32` |

Historias: `Default`, `SoldOut`, `Various`, `Zona1`, `Zona2`, `Zona3` (una por valor de `zone`; `state` queda cubierto por las tres primeras), `Focus`, `Hover`, `Seleccion`, `Tooltip`, `Teclado`. Sin `On dark`: Figma no lo define.

## 6. Conflictos y desviaciones propuestas (cada una con pregunta)
1. **`<fieldset>` por fila frente a `role="grid"`.** La ficha dice las dos cosas. Un `fieldset` por fila no encaja con el grid de la APG. Propongo **grid** (filas `row`, celdas `gridcell`) y **no** usar `fieldset`. ¿Lo apruebo como desviación de la ficha?
2. **Tab entra siempre en la primera butaca (Figma) o en la última enfocada (tabindex móvil habitual).** Propongo: la primera vez entra en la primera butaca (esquina superior izquierda, como pide la ficha) y al volver al plano, en la última con foco. ¿Aceptas esa mezcla como desviación?
3. **Nombre de los tokens.** La ficha escribe `seats/bg available price 1`, pero la variable de Figma es `Seat/bg available price 1` (en código `--seat-bg-available-price-1`, ya usada por SeatsTypes). Propongo usar la variable real y tratar el texto de la ficha como errata. ¿De acuerdo?
4. **Precio en el nombre accesible.** El `aria-label` dice «26 euros» y los anuncios «26,00 euros». Propongo el formato del `aria-label` (normativo): «Entresuelo, Fila 2, Asiento 12, Tarifa C, 26 euros». ¿De acuerdo?
5. **Baja visibilidad en el nombre accesible.** La ficha lo pone en el tooltip, pero no en el `aria-label`. Propongo añadir «Baja visibilidad» antes del precio, para que no solo lo sepa quien ve el tooltip. ¿Lo añado?
6. **Mensaje al deseleccionar.** Solo se define el de añadir. Propongo «Asiento 8, Fila 5 quitado. Total: 0 entradas». ¿De acuerdo? (singular «1 entrada»).
7. **Tooltip `aria-hidden` y no en `aria-describedby`.** Es la decisión de la ficha (evita doble lectura); la APG Tooltip recomienda `aria-describedby`. Propongo respetar la ficha y registrarlo como desviación. ¿Aprobado?
8. **Flechas sin dar la vuelta.** La APG no hace wrap en los extremos; la ficha solo habla de saltar pasillos. Propongo sin wrap.
9. **Escenario como `role="img"` con nombre.** La ficha pide `aria-label="Ubicación del escenario"` pero un `div` sin rol no admite nombre; propongo `role="img"`.
10. **Anuncios de la ficha incoherentes** (la fila «Butaca seleccionada» de QA repite el texto de la libre). Uso los de «Accesibilidad».

## 7. Fuera de alcance (anotado como pendiente)
Botones Ampliar/Reducir/Pantalla completa y por tanto el «Tab sale al botón +» (el plano solo deja salir del grid al siguiente elemento de la página), Notification de zona agotada, título `<h2>` y «Volver a zonas», MapZones, tarjeta Ticket y aviso de butacas no contiguas, leyenda del plano, zoom/arrastre. El desplazamiento al enfocar se implementa con `scrollIntoView` (instantáneo con `prefers-reduced-motion`).

**Preguntas para ti:** ¿apruebas el contrato y las desviaciones 1, 2, 7 y 9? ¿Y las decisiones 3 a 6, 8 y 10?
