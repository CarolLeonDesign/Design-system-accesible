# Exportación de Figma: MapSeats

Exportado del archivo `PRuMLMUFA37ZjOFAmy5YD4`, página *Foundations & Components*, sección *Componentes + documentación*, el 2026-12-14. Sustituye a la consulta en vivo de Figma (paso 1 de la skill): **no llames a herramientas de Figma**.

- Component set: `MapSeats` (node-id `116:18122`), 9 variantes.
- Ficha: `Documentation MapSeats` (node-id `332:20203`).
- Subcomponentes privados: `_MapSeats / Prices`, `_MapSeats / Selected`, `_MapSeats / Unavailable`, `_MapPMR`, `_MapEscenario`, `_MapZone1/2/3/4`.
- Ya existen en código (datos y dibujo, no el componente): `src/components/MapSeats/seatData.ts` (posición, fila, número, tarifa, baja visibilidad, PMR y estado de cada butaca de las 3 zonas, exportados de Figma), `src/components/MapSeats/SeatShape.tsx` (dibujo de una butaca) y `src/components/MapSeats/MapPMR.tsx`. Reutilízalos.

## Propiedades (`componentPropertyDefinitions`)
| Componente | Propiedad | Valores |
|---|---|---|
| MapSeats | Zone | 1 · 2 · 3 |
| MapSeats | State | Default · SoldOut · Various |
| _MapSeats / Prices | Type | A · B · C · D |
| _MapSeats / Prices | Low visibility | No · Yes |
| _MapSeats / Prices | State | Default · Focus |
| _MapSeats / Selected | State | Default · Focus |
| _MapSeats / Unavailable | State | Default · Focus |

Capas: `Zone=1, State=Default` → `seats` → filas `File 14`, `File 19`… → instancias `_MapSeats / Prices` (Circle, Subtract, letra A–D). `_MapSeats / Selected` = círculo + `Icon / Check`. `_MapSeats / Unavailable` = círculo sin contenido.

## Alcance de esta tarea
Implementa **MapSeats**: el plano de una zona con sus butacas (props `zone` y `state` de Figma), selección, tooltip y anuncio de la selección. Quedan **fuera**: MapZones (ya existe), los botones de ampliar/reducir/pantalla completa, la tarjeta Ticket, la Notification de "butacas no contiguas" y la integración con el resumen de compra. Si la ficha pide algo de eso, anótalo como pendiente.

## Texto de la ficha "Documentation MapSeats" (por apartado)

### [Doc]
El componente MapSeats permite a los usuarios visualizar la distribución espacial de la sala del teatro, identificar disponibilidad y tarifas por zona, y seleccionar o deseleccionar localidades de forma interactiva.

### [Anatomy]
- Contenedor del plano: Área estructural que agrupa las filas, pasillos y la referencia espacial de la sala.
- Referencia de escenario: Elemento de orientación visual (Escenario) con borde discontinuo e indicador direccional (flecha en zonas 3) que sitúa al usuario respecto a la vista del espectáculo.
- Subcomponente butaca.
- Indicador de butacas accesible: Para personas con movilidad reducida.
- Relleno semántico: Indica la categoría de tarifa (A, B, C, D), el estado (Seleccionada, No disponible) y la visibilidad (Normal o Baja).
- Indicador de foco: Doble anillo perimetral (Focus ring outer + Focus ring inner) visible al navegar con teclado. Ver especificaciones foco.
- Identificador tipográfico / Icono: Letra de categoría (A, B, C, D), icono “✓” o nada en su interior como refuerzo visual independiente del color.

### [Variantes]
El componente se organiza en dos niveles: el átomo Seat (cada butaca) y el organismo MapSeats (el plano de sala).
Butacas
- Categoría de precio (Prices): Localidad libre lista para ser seleccionada, diferenciada simultáneamente por color y letra (A, B, C, D).
- Seleccionada (Selected): Localidad elegida actualmente por el usuario y añadida al resumen de compra (Ticket).
- No disponible (Unavailable): Localidad ya vendida o bloqueada; no admite interacción.
Zonas del teatro
- Zona 1 - Patio de butacas: Matriz ortogonal dividida en bloques por pasillos centrales y horizontales, con escenario frontal.
- Zona 2 - Palco entresuelo: Bloques verticales en parejas situados a un lado del escenario.
- Zona 3 - Entresuelo: Disposición curva en arco con indicador direccional (↓) hacia el escenario.
Estados de ocupación del mapa
- Default: Todas las localidades disponibles mostrando sus respectivas categorías de tarifa (A, B, C, D).
- SoldOut: Todas las localidades en estado Unavailable (gris neutro) indicando aforo completo de la zona.
- Various: Estado mixto real con localidades disponibles, seleccionadas y ocupadas simultáneamente.

### [Properties and Design Tokens]
| Variante/Estado | Fondo | Contenido (Texto/Icono) | Indicador extra |
|---|---|---|---|
| Disponible — Tarifa A | seats/bg available price 1 | text / inverse | Letra A centrada |
| Disponible — Tarifa B | seats/bg available price 2 | text / inverse | Letra B centrada |
| Disponible — Tarifa C | seats/bg available price 3 | text / inverse | Letra C centrada |
| Disponible — Tarifa D | seats/bg available price 4 | text / inverse | Letra D centrada |
| Seleccionada (Selected) | seats/bg selected | icon / inverse | Icono “✓” |
| No disponible (Unavailable) | seats/bg unavailable | - | |
| Estado focus de todas | (Mantiene su estado) | | Efecto foco general (Ver especificaciones foco) |

Indicador escenario (Talla L): Contenedor surface / default · Borde borders and dividers / accent, border width / medium · Texto text / primary, heading / S.

Estados interactivos (butacas): Default · Visibilidad Normal · Visibilidad Baja · Selected · Unavailable · Focus · Hover · Focus + tooltip
- Default: Muestra el color de tarifa y su letra identificativa (A, B, C, D).
- Selected: Cambia a fondo oscuro con icono “✓” en blanco, diferenciándose claramente de las tarifas disponibles y de las ocupadas.
- Unavailable: Fondo gris medio sin elemento interior para reducir el ruido visual y distinguir al instante las butacas libres de las ocupadas.
- Focus: Doble anillo de alto contraste (Focus ring outer + Focus ring inner) que rodea la circunferencia de la butaca sin desplazar las butacas vecinas. Aparecerá el tooltip informativo con zona, fila, butaca, precio exacto y si tiene alguna característica (Baja visibilidad o PMR). (Ver especificaciones foco)
- Hover: El cursor cambia de flecha a mano + tooltip informativo con zona, fila, butaca, y precio exacto.
- Ejemplo de tooltip: "A · Patio de butacas · Fila 00 · Asiento 00 · 15,00 €" (+ "Baja visibilidad"; en no disponible: "No disponible").

### [Tamaños]
El componente se adapta al ancho del contenedor padre (Fill container) y mantiene una estructura interna constante:
- Diámetro visual de la butaca: 16px.
- Área interactiva e interacción: El tamaño del área interactiva de cada butaca es de 24 x 24px. Además, en la interfaz aparecen los controles de ampliar o reducir el plano.
- Pasillos y bloques: Separación mínima entre bloques de filas para reflejar la estructura física del teatro. Spacing 16 · Spacing 32
- Indicador de escenario: Padding vertical 12px. Spacing 12
- El ancho varía en las diferentes vistas de las zonas del teatro.

### [Accessibility Guidelines]
Independencia del color
- Doble codificación visual: Las categorías de precio nunca dependen exclusivamente del color; cada butaca disponible incorpora la letra de su tarifa (A, B, C, D) en su interior y se acompaña de una leyenda visible del plano.
- Contraste no textual: Todos los colores de tarifa (Purple, Green, Blue, Pink), Selected (Grey/500) y Unavailable, mantienen un contraste ≥ 3:1 respecto al fondo del plano (Surface/Default), y las letras interiores en blanco alcanzan ≥ 4.5:1.

Semántica y lectores de pantalla
- Rol y estado: Cada butaca disponible o seleccionada debe renderizarse como un `<button type="button" aria-pressed="true|false">` dentro de un `<fieldset>` por fila).
- Nombre accesible completo (aria-label): Debe describir ubicación, categoría, precio y estado sin ambigüedad:
  - Ejemplo butaca libre: aria-label="Entresuelo, Fila 2, Asiento 12, Tarifa C, 26 euros" aria-pressed="false"
  - Ejemplo butaca seleccionada: aria-label="Entresuelo, Fila 1, Asiento 12, Tarifa D, 28 euros" aria-pressed="true"
  - Ejemplo butaca no disponible: aria-label="Entresuelo, Fila 1, Asiento 5, No disponible" aria-disabled="true"
- Indicador de escenario: Debe anunciarse como referencia estructural (ej. aria-label="Ubicación del escenario"), evitando que los lectores de pantalla verbalicen la flecha decorativa (↓ con aria-hidden="true").
- Butaca accesible (movilidad reducida): El lector deberá anunciar que esa butaca es de movilidad reducida junto al resto de información y se ocultará el icono (aria-hidden="true") para que el lector no se detenga en él. Ej: aria-label="Entresuelo, Fila 7, Asiento 21, Tarifa D, Plaza de movilidad reducida, 28 euros" aria-pressed="true".
- Anuncios esperados (🔉):
  - Entresuelo, Fila 2, Asiento 12, Tarifa C, 26 euros, no seleccionado, botón de activación o desactivación
  - Entresuelo, Fila 1, Asiento 12, Tarifa D, 28 euros, seleccionado, botón de activación o desactivación
  - Entresuelo, Fila 7, Asiento 21, Tarifa D, Plaza de movilidad reducida, 28,00 euros, no seleccionado, botón de activación o desactivación
  - Entresuelo, Fila 1, Asiento 5, No disponible, botón, atenuado
  - Ubicación escenario

Navegación por teclado
- Patrón grid de ARIA (role="grid", filas y celdas).
- Único punto de entrada y salida: Todo el mapa de butacas (MapSeats) actúa como una única parada en el orden de tabulación de la página. Al pulsar Tab desde el elemento anterior de la interfaz, el foco entra directamente a la primera butaca del plano (comenzando por la esquina superior izquierda). Al volver a pulsar Tab en cualquier momento, el foco abandona el mapa completo y pasa directamente al siguiente control interactivo de la página: botón “+” para ampliar el plano.
- Desplazamiento bidireccional con flechas (↑ ↓ ← →):
  - Flechas izquierda / derecha (← →): Mueven el foco asiento a asiento dentro de la misma fila (saltando automáticamente los pasillos centrales para continuar en el bloque contiguo de esa misma fila).
  - Flechas arriba / abajo (↑ ↓): Cambian de fila manteniendo la posición de columna más cercana (pasando de una fila a la superior o inferior, incluso entre bloques separados por pasillos horizontales).
  - Plano ampliado: al mover el foco con las flechas, el plano se desplaza automáticamente para mantener la butaca enfocada visible y centrada (WCAG 2.4.11). Si el usuario tiene activado prefers-reduced-motion, el desplazamiento es instantáneo, sin animación.
- Selección y deselección: Pulsar Espacio o Enter sobre la butaca enfocada alterna su estado entre disponible y Selected (aria-pressed="true|false"), manteniendo el foco en esa misma butaca para que el usuario pueda seguir desplazándose con las flechas sin perder su posición.
- Tooltip: Cada vez que el foco entre en una butaca aparecerá el tooltip informativo con zona, fila, butaca, precio exacto y si tiene alguna característica (Baja visibilidad o PMR). El tooltip tiene que cumplir: Descartable: Poder cerrarse con Esc sin mover el ratón. Navegable (Hoverable): Poder mover el puntero encima del tooltip sin que desaparezca. Persistente: Mantenerse visible hasta que el usuario quite el ratón/foco o pulse Esc.
- Anuncios del ejemplo del lienzo (🔉): "Entresuelo, Fila 2, Asiento 12, Tarifa C, 26,00 euros no no pulsado" · "Entresuelo, Fila 1, Asiento 12, Tarifa D, 28,00 euros, botón de alternancia, pulsado" · "Entresuelo, Fila 1, Asiento 5, No disponible, botón, atenuado" · "Ubicación escenario"

Otros
- Con puntero (2.5.7): Arrastrar para mover el plano y pellizcar para hacer zoom son atajos opcionales. Los botones Ampliar, Reducir y Restablecer permiten hacer lo mismo con un solo clic, y en la vista restablecida la zona completa es visible y seleccionable.
- Reflujo (1.4.10): El plano es contenido bidimensional y está exento del reflujo a 320px. El resto de la página (resumen, leyenda y botones) sí debe adaptarse.

### [Do & Don'ts]
✅ Do's
- Incluir siempre la letra de tarifa (A, B, C, D) o el icono “✓” o dejarlo vacío para poder diferenciar cada butaca en cuanto a tarifa y estado Seleccionada o No disponible.
- Permitir navegar entre filas y asientos con las flechas del teclado (Roving Tabindex) y salir del mapa con Tab.
- Mostrar un tooltip tanto en :hover como en :focus con fila, número de asiento y precio exacto.
- Dejar que las butacas ocupadas (Unavailable) sean inspeccionables con foco (aria-disabled="true") para que el usuario sepa qué asiento es y por qué no puede elegirlo. 🔉 "Entresuelo, Fila 1, Asiento 5, No disponible, botón, atenuado"
- Vincular la selección con una región viva (role="status") que anuncie "Asiento 8, Fila 5 añadido. Total: 1 entrada".
❌ Don'ts
- Diferenciar las tarifas o el estado Seleccionada únicamente mediante cambios de tono de color.
- Obligar a tabular butaca por butaca de forma secuencial en salas con cientos de localidades.
- Mostrar la información del asiento únicamente al pasar el ratón (hover), ocultándola a usuarios de teclado.
- Eliminar del árbol de accesibilidad las butacas ocupadas provocando saltos confusos en la numeración de la fila (ej. saltar del asiento 4 al 7 sin explicar qué hay en medio).
- Mover el foco automáticamente al carrito cada vez que el usuario selecciona una butaca en el mapa.

Composición y grupos de zonas (contexto, fuera de alcance salvo lo que toque a MapSeats)
- Selector macro de zona (MapZones) → Plano detallado de localidades (MapSeats). Todo pasa en la misma url.
- Transición de foco: Al seleccionar una zona en MapZones, la vista de MapSeats debe encabezarse con un título semántico (<h2>, ej. "Patio de butacas") y recibir el foco de forma controlada en el botón "Volver a zonas", permitiendo que el siguiente Tab entre directamente en la primera butaca del plano. Al pulsar "Volver a zonas", el foco debe regresar a la zona seleccionada previamente.
- Zona agotada (SoldOut): Cuando una zona completa no tiene localidades disponibles, su botón debe incluir aria-disabled="true" y un nombre accesible explícito (ej. aria-label="Palco Entresuelo, butacas agotadas"). Queremos que reciba el foco para que le de a la persona usuaria la información del por qué está desactivado. Habrá que bloquear la interacción con JavaScript. Si el usuario accede a un plano en estado SoldOut (por ejemplo, mediante enlace directo), debe mostrarse una Notification informativa en la parte superior del mapa indicando que la zona está completa ("No hay butacas disponibles en la zona “Patio de butacas”") y manteniendo el botón “Volver a zonas”.
- Zona no disponible permanente: la zona Palco Entresuelo Impares está siempre no disponible, por lo que no aparecerá en el orden de foco, ni tendrá interacción (aria-hidden="true").
- Sincronización con ticket: Cada butaca seleccionada genera una tarjeta Ticket en el resumen. Si la persona selecciona más de una butaca y no están juntas, se dispara una Notification Warning ("Butacas no contiguas") encima del resumen.
- Leyenda del plano (en la pantalla): Disponibles: A 15€ · B 18€ · C 26€ · D 28€ · No disponible · Seleccionada · Baja visibilidad · Movilidad reducida.

### [Criterios de aceptación (QA)]
Estructura, variantes y contraste visual
- Renderizado de zonas y estados del plano: El componente en cualquiera de sus 3 distribuciones (Patio de butacas, Palco entresuelo y Entresuelo) y estados de ocupación (Default, SoldOut, Various), cuando se renderiza en pantalla, debe mostrar la disposición exacta de filas, pasillos y la referencia de Escenario correspondiente.
- Diferenciación por color y forma: Toda butaca libre debe diferenciarse no solo por su color de tarifa, sino también por su letra identificativa centrada en su interior (A, B, C, D), por el icono “✓” o dejando vacío su interior.
- Área interactiva y separación: Cada butaca interactiva debe contar con un área clicable mínima de 24 × 24 px CSS y además contarán con controles de ampliación (+/-) y botón de full secreen.
Navegación por teclado
- Punto único de entrada y salida con Tab: (igual que en Guías de accesibilidad) el foco entra a la primera butaca del plano (esquina superior izquierda); Tab sale al botón “+”.
- Desplazamiento con flechas por todo el plano: (igual que en Guías de accesibilidad).
- Foco: Al navegar con teclado, la butaca activa debe mostrar el doble anillo de foco sin desplazar ni tapar las butacas adyacentes. Cada vez que el foco entre en una butaca aparecerá el tooltip informativo. El tooltip: descartable con Esc, hoverable y persistente.
- Selección y deselección: Pulsar Espacio o Enter sobre una butaca disponible debe seleccionarla (Selected) y volver a pulsarlo debe deseleccionarla, manteniendo el foco en esa misma butaca.
Lectores de pantalla e información contextual
- Nombre accesible de cada butaca: Al enfocar cualquier localidad, el lector de pantalla debe anunciar zona, fila, número de asiento, tarifa/precio y estado. Butaca libre: 🔉 “Entresuelo, Fila 2, Asiento 12, Tarifa C, 26,00 euros, no seleccionado, botón de activación o desactivación" · Butaca seleccionada: 🔉 “Entresuelo, Fila 2, Asiento 12, Tarifa C, 26,00 euros, no seleccionado, botón de activación o desactivación" · Butaca no disponible: 🔉 “Entresuelo, Fila 1, Asiento 5, No disponible, botón, atenuado"
- Tooltip: Al pasar el ratón o enfocar con teclado una butaca, debe mostrarse un tooltip con fila, asiento, zona y precio exacto (oculto al lector de pantalla con aria-hidden="true" ya que esa información ya está en el aria-label para evitar doble lectura).
- Elemento escenario: Debe anunciarse como referencia espacial (ej. "Ubicación del escenario"), ocultando la flecha decorativa (↓) en anfiteatro mediante aria-hidden="true".
- Anuncio dinámico al seleccionar butaca: Al marcar una butaca, una región viva (role="status") debe confirmar el cambio (ej. "Asiento 8, Fila 5 añadido. Total: 1 entrada") sin mover el foco del usuario fuera del mapa.
Integración con MapZones, Ticket y Notification
- Transición desde MapZones: Al elegir una zona disponible, debe cargarse su plano MapSeats y situar el foco inicial en el control "Volver a zonas". Al volver atrás, el foco debe regresar a la zona seleccionada previamente en MapZones.
- Zona agotada: Si una zona está completa, debe mostrarse deshabilitada en MapZones (aria-disabled="true", ej. "Palco Entresuelo, butacas agotadas") y no poder acceder desde el teclado. Si se accede directamente a un mapa en estado SoldOut, debe mostrarse una Notification informativa indicando el aforo completo y manteniendo el enlace “Volver a zonas”.
- Sincronización con resumen con Ticket: Seleccionar o deseleccionar una butaca debe añadir o eliminar instantáneamente su tarjeta en el resumen.
- Validación de butacas no contiguas: Notification Warning ("Butacas no contiguas") encima del resumen, anunciada mediante región viva.
