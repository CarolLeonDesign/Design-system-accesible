# Estructura de la ficha "Documentation <Nombre>"

Referencia viva: **Documentation TextField**. También siguen este esquema Ticket, TimerAdvice, TicketSelector, DateHourSelector, SmallTab y NavBar. Button, Notification y MapSeats son versiones anteriores: no las copies.

## Contenedor
- Frame `Documentation <Nombre>`: 1237 px de ancho, auto layout vertical sin gap, alto ajustado al contenido, fondo `Surface/Default`.
- 9 hijos directos, siempre en este orden y con estos **nombres de nodo**, que no se traducen (el auditor los comprueba):
  `Doc` · `Anatomy` · `Variantes` · `Tamaños` · `Properties and Design Tokens` · `Accessibility Guidelines` · `Do's` · `Don'ts` · `Criterios de aceptación`.
- Cada apartado ocupa todo el ancho, con padding 40/80/0/80 (el primero 80/80/0/80; el último, 80 abajo) y gap 40 (Variantes, Do's y Don'ts: 56; QA: 24). Todos menos QA acaban en una `Line`.
- Ancho útil: 1077. Las filas son `Row` (horizontal, gap 40) = `Text` (480 px, vertical, gap 12) + `Canvas` (ocupa el resto, radio 2XL, padding 32/40, contenido centrado).

## Formato de `SPEC` por apartado
Cada apartado es un script `scripts/build-section-*.js`. Los textos aceptan `**negrita**`.

### 1. `Doc` — cabecera
```js
doc: {
  description: 'El componente **TextField** permite introducir texto de una sola línea, con etiqueta visible, texto de ayuda opcional y mensajes de error asociados.',
  context: 'En el proceso de compra se usa en la pantalla de resumen para introducir un código promocional.',
}
```
Muestra el nombre en `Heading/XL`, luego la descripción y el contexto. Si la ficha no existe, la crea a la izquierda del set.

### 2. `Anatomy` — Anatomía
```js
anatomy: {
  instance: { props: { Size: 'S', State: 'Default' }, texts: { Label: 'Código' } },
  parts: [
    { node: 'Label', side: 'top', title: 'Etiqueta (Label)', desc: 'Texto visible y permanente que nombra el campo (Disclaimer/Regular).' },
    { node: 'Input', side: 'right', title: 'Campo (Input)', desc: 'Contenedor con borde de 1px y radio LG.' },
    { node: '', side: 'left', title: 'Contenedor', desc: '…' },          // '' = la propia instancia
  ],
  notes: { title: 'Propiedades de texto:', items: ['**Label**, **Placeholder** y **Help text** son propiedades de texto editables.'] },
  height: 334,                                                                // alto del lienzo (opcional)
}
```
Contenido:
- `Canvas anatomía`: lienzo gris sin auto layout, con la instancia centrada.
- Marcadores numerados de 32 px con su `Pointer` de 56 px. `side` dice por dónde sale el marcador; si hay varios en el mismo lado, se desplazan 40 px.
- `Leyenda` con "N. **Título:** descripción" (en la descripción conviene citar el estilo o token).
- `Nota` opcional.

### 3. `Variantes`
```js
variants: {
  title: 'Variantes, tallas y estados',   // 'Variantes y estados' | 'Configuraciones y estados' (componente sin variantes)
  subtitle: 'El componente combina dos tallas, cinco estados y la presencia opcional del texto de ayuda.',
  rows: [ { title: 'Talla S y talla M', lines: ['**S (40px):** formularios compactos.', '**M (48px):** por defecto.'],
            instances: [ { props: { Size: 'S' } }, { props: { Size: 'M' } } ], canvasVariant: 'grey' } ],
  states: {
    columns: [ { label: 'Talla S', props: { Size: 'S' } }, { label: 'Talla M', props: { Size: 'M' } } ],
    rows: [ { label: 'Default', props: { State: 'Default' } }, { label: 'Error', props: { State: 'Error' }, texts: { 'Help text': 'El código no es válido.' } } ],
    legend: ['**Default:** borde Interactive 1px', '**Focus:** doble anillo. Ver especificaciones de foco'],
    colWidth: 340,
  },
}
```
- Una `Row` por cada eje de variación (tallas, con/sin parte opcional, superficie…).
- Bloque `Estados` con `Matriz de estados`: cabecera de columnas, una fila por estado y etiquetas en `Disclaimer/Bold`.
- La leyenda dice qué cambia visualmente en cada estado.
- Para `On dark`, usa una fila con `canvasVariant` y una instancia que se lea sobre fondo oscuro. Si hace falta un lienzo oscuro, pide el token (`Surface/Dark`).

### 4. `Tamaños` — Espaciado y dimensiones
```js
spacing: {
  subtitle: 'El campo tiene 328px de ancho por defecto y puede adaptarse al contenedor (Fill).',
  specs: [ { text: 'Gap etiqueta – campo – ayuda: 4px.', tokens: ['Spacing/4'] },
           { text: 'Radio de borde: 8px.', tokens: ['Border radius/LG'] },
           { text: 'Tipografía:', tokens: ['Disclaimer/Regular', 'Text/S/Regular'] } ],
  examples: [ { props: { Size: 'S' } }, { props: { Size: 'M' } } ],   // redlines: false para quitarlas · zoom: 2 para forzar el aumento
}
```
- A la izquierda, la lista `Spec`: frase + chips `_Docs / Variable Item` con el **nombre exacto del token de Figma**. Si los chips no caben en la línea, bajan a la siguiente (WRAP).
- A la derecha, el lienzo con cada ejemplo y su capa `Redlines` (paddings, gaps, alto y ancho), generada a partir del auto layout de la instancia. Los componentes pequeños (lado menor < 48 px o ancho < 160 px) se dibujan a ×2 para que las cotas se lean; las cifras siguen siendo las reales.

### 5. `Properties and Design Tokens` — Tokens y propiedades
```js
tokens: {
  subtitle: 'Tokens semánticos aplicados por estado.',
  rows: 'auto',          // o filas a mano: [['Default', {token:'Surface/Default'}, {token:'Borders and dividers/Interactive'}, {token:'Text/Secondary'}]]
  byProp: 'State',
  parts: ['Decrease', 'Value'],   // opcional, con 'auto': filas por capa (para partes o instancias con tokens propios)
  columns: ['Estado', 'Background', 'Border', 'Texto / Icono'],
  widths: [160, 293, 331, 293],
  propUsage: { Label: 'Nombre visible del campo.', Size: 'Altura 40px o 48px.' },
}
```
- Tabla de `Cell`: Header, Default (texto) y Type (chip con muestra del token).
- `rows: 'auto'` lee el relleno, el borde y el contenido (texto o icono) de cada variante de `byProp`.
- Si los tokens viven en partes o en instancias (botones, iconos…), añade `parts` con los nombres de capa: sale una fila por parte y combinación de tokens distinta, con la etiqueta "Parte · estado" (el `State` de la propia instancia si lo tiene). Ejemplo: QuantitySelector, con `parts: ['Decrease', 'Value', 'Increase']`.
- Revisa el resultado; las filas a mano siguen siendo posibles.
- Debajo, la tabla "Propiedades del componente en Figma" (Propiedad · Tipo · Valores · Uso), que se genera sola a partir del set. Solo hay que dar `propUsage`.

### 6. `Accessibility Guidelines` — Guías de accesibilidad
```js
a11y: {
  groups: [ { title: 'Etiqueta e instrucciones (1.3.1 · 3.3.2):', items: ['Usa <label for="codigo"> visible asociada al <input>.'] },
            { title: 'Errores (3.3.1 · 3.3.3 · 1.4.1):', items: ['…'] },
            { title: 'Contraste (1.4.3 · 1.4.11):', items: ['…'] },
            { title: 'Foco y tamaño (2.4.7 · 2.5.8):', items: ['…'] } ],
  examples: [ { props: { State: 'Default' } }, { props: { State: 'Error' } } ],
  annotations: ['<label for="codigo">', 'aria-describedby="codigo-ayuda"', 'aria-invalid="true"'],
}
```
- A la izquierda, el `Header` (500 px) con los `Group`: título con los criterios WCAG entre paréntesis y viñetas.
- A la derecha, un lienzo blanco con ejemplos y `Annotations` (chips con HTML/ARIA).
- Usa de 3 a 5 grupos (ver `writing-guide.md`).

### 7. `Do's`
```js
dos: { rows: [ { text: '**Etiqueta siempre visible:** Mantén la etiqueta encima del campo y usa el placeholder solo como ejemplo de formato.',
                 examples: [ { props: {}, texts: { Label: 'Código' } } ] } ] }
```
Cabecera fija: "✅ Do's" + "Guía de recomendaciones para el uso del componente X:". Incluye de 2 a 4 filas.

### 8. `Don'ts`
```js
donts: { rows: [ { text: '**No indicar el error solo con color:** Un borde rojo sin mensaje no explica el problema.',
                   wrong: [ { props: { State: 'Error', 'With help text': 'No' } } ],
                   right: [ { props: { State: 'Error' } } ] } ] }
```
- Cabecera fija: "❌ Don'ts" + "Evita estos errores comunes cuando usas el componente X:".
- El lienzo es blanco, con `Incorrecto` (❌) y `Correcto` (✅).
- Si el ejemplo incorrecto no se puede construir con una variante (p. ej. "sin etiqueta"), créalo después con una llamada propia: duplica una instancia, haz `detachInstance()` solo dentro del ejemplo y mantén los tokens.

### 9. `Criterios de aceptación` — QA
```js
qa: { groups: [ { title: 'Estructura y semántica', items: [ { title: 'Etiqueta asociada', text: 'Al hacer clic en la etiqueta el foco pasa al campo; el lector anuncia "Código, editar texto".' } ] },
                { title: 'Estados y errores', items: [...] }, { title: 'Teclado', items: [...] },
                { title: 'Lectores de pantalla', items: [...] }, { title: 'Reflujo y texto', items: [...] } ] }
```
- El título va en "📋 Criterios de aceptación (QA)" (`Heading/L`).
- Cada `QA group` lleva su título en `Heading/S` y debajo sus `Criterio`, con sangría de 32: "**Título**" y, en la línea siguiente, la comprobación.
