# Verificación e informe

## Automática (todo en verde, o no está hecho)
```sh
npm run a11y:check                              # contrato, historias de teclado y ficha
npx storybook tools test run src/components/<Nombre>   # play + axe (a11y.test = 'error')
npm run lint
npm run build
```
`npm run a11y:check` falla si:
- falta `<Nombre>.a11y.ts`, `<Nombre>.stories.tsx` o `<Nombre>.mdx`;
- `apg.url` no es una página de `w3.org/WAI/ARIA/apg/` (o `pattern: null` sin `reason`);
- una fila de `keyboard` apunta a una historia que no existe o que no tiene `play`;
- una desviación no tiene `approvedBy` y `date`;
- la ficha MDX no usa `<A11yContractDoc>`.

## En Storybook
- `preview_start` y abre la ficha (`?path=/docs/componentes-<nombre>--docs`).
- Revisa a ancho normal y a 320 px (`resize_window`). Captura como prueba.
- Recorre el componente con el teclado en el navegador: el anillo `Focus style` se ve en cada parada.

## Manual (para Carol)
Lo que los tests no pueden garantizar. Entrégalo como lista de casillas a partir de `manualChecks`:
- VoiceOver + Safari (macOS) y, si se puede, NVDA + Firefox: rol, nombre, estado y cambios anunciados.
- VoiceOver en iOS: el componente funciona con gestos.
- Zoom del navegador al 200 % y ventana de 320 px: sin pérdida de contenido (1.4.4 · 1.4.10).
- Espaciado de texto (1.4.12) y alto contraste de Windows / `forced-colors` (foco y bordes visibles).

## Informe final
1. Enlaces: nodo de Figma y ficha en Storybook.
2. **Matriz de trazabilidad**: una fila por requisito del contrato.
   | Requisito APG / WCAG | Implementación (archivo:línea) | Prueba (historia / step) |
   |---|---|---|
   | → siguiente pestaña | `SmallTab.tsx:48` | `Teclado` · «→: siguiente pestaña» |
3. Desviaciones aprobadas y conflictos con Figma pendientes.
4. Resultado de los comandos (con la salida si algo falla).
5. Comprobaciones manuales pendientes.
6. «Usa la skill /ui-review para ver los componentes cambiados en Storybook».
