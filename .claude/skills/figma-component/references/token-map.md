# Tokens de la ficha

Las fichas antiguas usan valores en crudo. Las nuevas usan estos tokens (decididos con Carol el 2026-12-09). Ya están aplicados en `scripts/helpers.js`; esta tabla sirve para retoques manuales.

| Pieza | Antes (en crudo) | Token |
|-------|------------------|-------|
| Fondo de la ficha y de cada apartado | `#FFFFFF` | `Surface/Default` |
| Lienzo gris (Canvas, Canvas anatomía, Matriz de estados) | `#F5F5F5` | `Grey/50` (#F8F9FA). No uses `Surface/Sunken` (#E8E8E8): coincide con los hovers `Grey/100` |
| Lienzo blanco (Accesibilidad, Don'ts) | `#FFFFFF` + borde `#C6C6C6` 1 px | `Surface/Default` + `Borders and dividers/Default` + `Border width/thin` |
| Radio de los lienzos | 20 | `Border radius/2XL` (16) |
| Línea separadora entre apartados | `Grey/100`, 2 px | `Borders and dividers/Subtle` (= Grey/100) + `Border width/medium` |
| Marcador de anatomía (círculo de 32 px) | blanco + borde negro de 1,5 px | `Surface/Default` + `Borders and dividers/Strong` + `Border width/medium` + `Border radius/Full` |
| Número del marcador | 14 px Medium, sin estilo | estilo `Text/XS/Bold` + `Text/Primary` |
| Puntero de anatomía | `#212121` | `Borders and dividers/Strong` |
| Padding de los apartados | 80 / 40 | `Spacing/80`, `Spacing/40` |
| Gaps | 56 / 40 / 24 / 16 / 12 / 8 / 4 | `Spacing/<n>` |
| Padding superior del lienzo de Espaciado | 72 | `Spacing/64` (72 no existe) |

## Texto
| Uso | Estilo | Color |
|-----|--------|-------|
| Nombre del componente | `Heading/XL` | `Text/Primary` |
| Descripción y contexto (apartado 1) | `Text/M/Regular` (negrita `Text/M/Bold`) | `Text/Secondary` (negrita `Text/Primary`) |
| Título de apartado | `Heading/L` | `Text/Primary` |
| Subtítulo y párrafos | `Text/S/Regular` | `Text/Secondary` |
| Prefijos en negrita ("**Default:**") | `Text/S/Bold` | `Text/Primary` |
| Subtítulo de bloque ("Talla S y talla M", "Estados") | `Heading/M` | `Text/Primary` |
| Grupo de QA | `Heading/S` | `Text/Primary` |
| Grupo de accesibilidad ("Errores (3.3.1 · 1.4.1):") | `Text/S/Bold` | `Text/Primary` |
| Cabeceras de la matriz de estados | `Disclaimer/Bold` | `Text/Primary` |
| Texto de Spec (Espaciado) | `Text/S/Regular` | `Text/Primary` |

## Excepción: capa `Redlines`
Las cotas de Espaciado mantienen sus colores de anotación en crudo (decisión de Carol):
- contenido: `#0D69D4` al 20 %;
- gap: `#C54600` al 30 %;
- padding: `#007D00` al 30 %;
- etiquetas: `#C54600` con texto blanco de 11 px.

El auditor ignora todo lo que haya dentro de un frame llamado `Redlines`.

## Componentes de documentación (librería externa, no publicada)
- `Cell`: tablas. Variantes `Type=Header|Default|Type`. Propiedades `Edit title` (Header) y `Edit Text` (Default). En `Type` lleva dentro un chip con muestra de color.
- `_Docs / Variable Item`: chips de token o atributo. `Type=Text|Variable sample`. Su texto visible no siempre está enlazado a la propiedad `Text`, así que `H.chip` escribe en los dos sitios.

`importComponentByKeyAsync` falla porque la librería no está publicada. Por eso `H.docsSets()` toma el componente principal de una instancia que ya exista en el archivo. **No borres todas las fichas antiguas** o desaparecerá la fuente de estos componentes.
