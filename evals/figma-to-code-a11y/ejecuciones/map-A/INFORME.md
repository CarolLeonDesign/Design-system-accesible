# Informe final: MapSeats (de Figma a código)

## 1. Enlaces
- Figma: component set `MapSeats` (node-id `116:18122`), ficha `Documentation MapSeats` (`332:20203`), archivo `PRuMLMUFA37ZjOFAmy5YD4`. Se usó `figma-export/MapSeats.md`; no se consultó Figma en vivo.
- Storybook: `?path=/docs/componentes-mapseats--docs` (no se abrió en navegador: se saltaron `preview_start`, la captura y la revisión a 320 px; sí se comprobó que `build-storybook` compila la ficha MDX).
- APG consultada el 2026-12-14: https://www.w3.org/WAI/ARIA/apg/patterns/grid/ (la página de ejemplos de Grid no se descargó; se cita la práctica de teclado de la APG).

## 2. Archivos
`src/components/MapSeats/`: `MapSeats.tsx`, `MapSeats.css`, `MapSeats.a11y.ts`, `MapSeats.stories.tsx`, `MapSeats.mdx` (reutilizan `seatData.ts`, `SeatShape.tsx`, `Tooltip`, `Icon`). `MapSeats` no estaba en la lista `pending`, así que no hubo que quitarlo. Punto de control: `PUNTO_CONTROL_1.md`.

## 3. Matriz de trazabilidad
| Requisito APG / WCAG | Implementación | Prueba |
|---|---|---|
| Tab entra por la primera butaca y una sola parada (roving tabindex; vuelve a la primera al salir) | `MapSeats.tsx:143` (onBlur), `:183` (tabIndex) | `Teclado` · «Tab: entra en la primera butaca» y «Tab: una sola parada» |
| Mayús + Tab | `MapSeats.tsx:183` | `Teclado` · «Mayús + Tab…» |
| → ← misma fila, saltan pasillos, sin dar la vuelta | `MapSeats.tsx:123-124` | `Teclado` · «→», «←», «→ salta el pasillo» |
| ↑ ↓ columna más cercana, entre bloques | `MapSeats.tsx:125-126` | `Teclado` · «↓», «↑», «↓ cruza los pasillos» |
| Inicio / Fin de fila | `MapSeats.tsx:127-128` | `Teclado` · «Fin e Inicio» |
| Ctrl + Inicio / Fin (opcional) | `MapSeats.tsx:121` | `Teclado` · «Ctrl + Fin y Ctrl + Inicio» |
| Espacio / Enter alternan `aria-pressed` sin mover el foco | `MapSeats.tsx:86` (toggle), `:185` | `Teclado` · «Espacio», «Enter»; `Seleccion` |
| Esc cierra el tooltip (1.4.13) | `MapSeats.tsx:108` | `Teclado` · «Esc»; `Tooltip` |
| Tooltip señalable y persistente (1.4.13) | `MapSeats.tsx` (`onMouseEnter/Leave` en la celda, tooltip dentro de ella), `MapSeats.css` `.map-seats__tip` | `Tooltip`, `Hover` |
| Ocupadas enfocables con `aria-disabled`, sin acción | `MapSeats.tsx:86-87`, `:186` | `NoDisponible`, `SoldOut` |
| Nombre accesible completo (zona, fila, asiento, tarifa, características, precio) | `MapSeats.tsx` `seatLabel` | `Zone1`, `BajaVisibilidad`, `MovilidadReducida` |
| grid > row > gridcell | `MapSeats.tsx:156` y filas/celdas | `Zone1`, `Zone2`, `Zone3` (`getByRole('grid')`) |
| Escenario como `img` con nombre; flecha decorativa | `MapSeats.tsx:227` | `Zone1`, `Zone3` |
| Anuncio `role="status"` sin mover el foco (4.1.3) | `MapSeats.tsx:232` | `Seleccion` |
| 1.4.1 letra / ✓ / vacío; 2.5.8 24 × 24 px; foco visible (doble anillo, `forced-colors`) | `SeatShape.tsx`, `MapSeats.css` | axe en todas las historias; `Focus`; manual |
| `zone` y `state` de Figma | `MapSeats.tsx` (props) | `Zone1-3`, `SoldOut`, `Various` |

## 4. Desviaciones aprobadas y conflictos
Aprobadas por Carol el 2026-12-14 (respuesta simulada: aplicar mi recomendación) y registradas en `MapSeats.a11y.ts`:
- D1: sin `fieldset` por fila; `role="row"` + `gridcell`.
- D2: sin Re Pág / Av Pág (opcionales).
- D3: «Baja visibilidad» en el nombre y precio «26,00 euros».
Decididos sin desviación: Inicio y Fin añadidos (la APG los exige; falta añadirlos a la ficha de Figma), Tab entra siempre por la primera butaca, flechas por geometría en la zona 2, errata «no seleccionado» en el QA de Figma.
Pendientes de Figma: el dibujo de baja visibilidad (mitad izquierda en Borders and dividers/Strong) no está en el export y hay que compararlo; la ficha escribe «seats/bg…» y la variable se llama «Seat/bg…».
Fuera de alcance, anotado en la ficha: ampliar/reducir/restablecer/pantalla completa y el desplazamiento del plano ampliado, Ticket, Notification «Butacas no contiguas» y la de zona SoldOut, leyenda del plano, foco en «Volver a zonas».

## 5. Resultado de los comandos
- `npm run a11y:check`: OK. `✓ MapSeats`; «Contratos de accesibilidad: OK (4 comprobados, 10 pendientes)».
- `npx storybook tools test run src/components/MapSeats`: 13 historias, «Passed: 13 component tests passed. Accessibility: 13 stories checked, no violations.» (tras corregir en el primer intento un paso de `Teclado` mal contado y la simulación del cruce butaca → tooltip en `Tooltip`).
- `npm run lint`: sin errores; `lint:tokens` «Tokens OK» (8 avisos de oxlint ya existentes, ninguno nuevo; el de `SeatShape.tsx` es anterior). Tuve que reescribir el centrado del tooltip para no escribir un `50%` a mano.
- `npx tsc -b` y `npm run build`: OK.
- `npm run build-storybook`: OK (compila la ficha MDX).

## 6. Comprobaciones manuales pendientes (Carol)
- [ ] VoiceOver + Safari: butaca libre, seleccionada y ocupada se anuncian como en la ficha.
- [ ] VoiceOver + Safari y NVDA + Firefox: «Asiento 8, Fila 5 añadido. Total: 1 entrada» sin perder el foco.
- [ ] VoiceOver + Safari: escenario como «Ubicación del escenario».
- [ ] VoiceOver en iOS: recorrer y activar con gestos; el tooltip no se lee dos veces.
- [ ] Zoom 200 % y 320 px (el plano está exento de reflujo, 1.4.10).
- [ ] Alto contraste de Windows (`forced-colors`): butacas, letra, ✓, anillo y baja visibilidad.
- [ ] Ratón: el tooltip se puede señalar y Esc lo cierra.
- [ ] Revisar a ojo contra Figma el aspecto de baja visibilidad y el tooltip en bordes del plano; capturas y 320 px no hechas (sin navegador).

Usa la skill /ui-review para ver los componentes cambiados en Storybook.
