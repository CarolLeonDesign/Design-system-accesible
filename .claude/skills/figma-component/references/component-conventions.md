# Convenciones del component set

Referencia viva: `TextField` (sección *Componentes + documentación*). Si algo de aquí no coincide con Figma, manda Figma: pregunta antes de seguir.

## Nombres
- **Componente**: PascalCase sin espacios (`TextField`, `TicketSelector`, `TimerAdvice`). Para las familias con jerarquía se usa `/` (`Button / Primary`, `Icon / Gift`).
- **Subcomponentes privados** (los que solo se usan dentro de otro): prefijo `_` (`_SmallTabItem`, `_MapZone1`, `_MapSeats / Prices`). No se documentan con ficha propia: aparecen en la ficha del padre.
- **Capas internas** con nombre semántico, que luego se usa en la anatomía (`SPEC.anatomy.parts[].node`) y en `H.addProp`: `Label`, `Input`, `Icon`, `Help text`, `Container`… Nunca "Frame 123".

## Propiedades
| Tipo | Nombre | Valores |
|------|--------|---------|
| Variante | `Size` | `S` · `M` · `L` (solo las tallas que existan) |
| Variante | `State` | vocabulario del sistema (abajo) |
| Variante | `Background` | `On light` · `On dark` (cuando el componente vive sobre superficies oscuras) |
| Variante | `Type` / otra | valor literal legible: `Icon + text`, `Yes` · `No`, `With ticket`… |
| Texto | nombre de la capa | `Label`, `Placeholder`, `Help text`… El valor por defecto es el nombre en inglés |
| Booleano | `With <parte>` o `Show <parte>` | muestra u oculta una parte opcional |
| Instancia | `Icon` | cambio de icono (`Icon / *`) |

- Los booleanos que generan variantes distintas en el diseño se usan como **variante** `Yes`/`No` (p. ej. `With help text`), igual que en TextField.
- Valores en inglés y con mayúscula inicial. Si hay propiedades de texto que conviertan en irrelevante una variante, explícalo en la nota de Anatomía.

### Vocabulario de `State`
`Default`, `Hover`, `Focus`, `Pressed`, `Active`, `Selected`, `Completed`, `Error`, `Disable`.
- Se escribe `Disable` (no "Disabled"), como en el resto del sistema.
- Si hace falta un estado nuevo, **pregunta**. El auditor avisa cuando aparece uno fuera de la lista.
- En código, `State` no es una prop: se resuelve con `:hover`, `:focus-visible`, `:active` y `disabled`.

## Construcción
- Auto layout en todas las variantes; nada posicionado a mano salvo superposiciones decorativas.
- Todo con token:
  - fondo → `Surface/*`, `Button/*`, `Status/*/bg`, `Seat/*`;
  - borde → `Borders and dividers/*` o `Status/*/border`, con grosor `Border width/thin|medium|thick`;
  - texto → estilo de texto (`Text/S/Regular`…) más color `Text/*` o `Status/*/text accent`;
  - icono → `Icon/*`;
  - radio → `Border radius/*` (en TextField, `LG`);
  - padding y gap → `Spacing/*`.
- **Foco**: siempre el estilo de efecto `Focus style` (doble anillo `Interaction/Focus/Ring outer` + `Ring inner`), con `H.focus(node)`.
- **Elevación**: `Elevation/S|M|L` con `H.elevation`.
- **Área táctil**: 32 × 32 px como mínimo en S (24 × 24 es el mínimo de WCAG 2.5.8) y 44 × 44 recomendado en móvil. Si la talla menor no llega, dilo en la ficha.
- **Contraste**: comprueba el texto (≥ 4,5:1) y los bordes o indicadores (≥ 3:1) de cada estado con los valores de las variables. Disable está exento, pero se anota.
- `set.description`: una frase que diga qué es y cuándo se usa (la misma idea que la descripción de la ficha).

## Colocación
- Todo dentro de la sección **Componentes + documentación**, en una columna nueva a la derecha de lo que ya existe (`H.nextColumnX`, con un margen de 400).
- La ficha (1237 px) va en `x` y el set en `x + 1237 + 160`. Los dos arriba, en `y = 400`.
- Las variantes se ordenan en rejilla con `H.combine(..., colProp)`: una columna por valor de `State`, una fila por combinación del resto, con gap y padding de 24.

## Relación con el código (para después)
`Size=L` → `size="L"` · `Background=On dark` → `background="On dark"` · nombre del componente → `<TextField>`. Los tokens se traducen a `--ruta-en-minusculas` (ver `AGENTS.md`).
