# Exportación de Figma: DateHourSelector

Exportado del archivo `PRuMLMUFA37ZjOFAmy5YD4`, página *Foundations & Components*, sección *Componentes + documentación*, el 2026-12-14. Sustituye a la consulta en vivo de Figma (paso 1 de la skill): **no llames a herramientas de Figma**.

- Component set: `DateHourSelector` (node-id `110:3908`), 16 variantes.
- Ficha: `Documentation DateHourSelector` (node-id `423:49115`).
- Subcomponente reutilizado: `Availability` (ya existe en código: `src/components/Availability`).

## Propiedades (`componentPropertyDefinitions`)
| Propiedad | Tipo | Valores / por defecto |
|---|---|---|
| Date or hour | TEXT | "00" |
| Price | TEXT | "00,00" |
| Selected | VARIANT | Yes · No |
| State | VARIANT | Default · Hover · Focus · Active |
| Availability shape | VARIANT | No · Yes |

Variantes: Selected × State × Availability shape (Active solo con Selected=Yes).

Capas de una variante:
```
Selected=Yes, State=Default, Availability shape=No [COMPONENT]
  00 [TEXT]                 ← Date or hour
  Frame 357 [FRAME]
    Desde [TEXT]
    00,00 [TEXT]            ← Price
    € [TEXT]
```

## Texto de la ficha "Documentation DateHourSelector" (por apartado)

### [Doc]
El componente DateHourSelector es una tarjeta seleccionable para elegir el día o la hora de una función, con el precio mínimo y, opcionalmente, un indicador de disponibilidad.
Se usa en la pantalla “Selecciona fecha y hora” agrupado en filas. Incluye el subcomponente Availability, que marca con forma y color las funciones con poca o moderada disponibilidad.

### [Anatomy]
1. Contenedor: Superficie blanca con radio LG; el borde (1px gris / 2px rojo) indica si está seleccionado.
2. Indicador de disponibilidad (Availability): Subcomponente opcional de 10px en la esquina superior izquierda: círculo (poca) o triángulo (moderada).
3. Fecha u hora: Día del mes o franja horaria (Text/S/Bold). Propiedad de texto “Date or hour”.
4. Precio desde: “Desde” + importe mínimo + “€” (Disclaimer/Regular). Propiedad de texto “Price”.
Subcomponente Availability:
• Type = Low: círculo en Status/Error/Dark → poca disponibilidad.
• Type = Moderate: triángulo en Status/Warning/Dark → disponibilidad moderada. Con borde blanco para asegurar el contraste en todos los estados.
La forma, y no solo el color, diferencia los dos niveles.

### [Variantes]
Combina selección (Selected), estado de interacción (State) y la presencia del indicador (Availability shape).
- Selected = No: funciones disponibles. Borde Interactive de 1px.
- Selected = Yes: función elegida. Borde Accent de 2px. Solo una por grupo.
- Availability shape = No: disponibilidad normal.
- Availability shape = Yes: muestra el subcomponente Availability (Low o Moderate). Acompañada de una leyenda visible en la pantalla.
- Fecha u hora — Uso: el mismo componente sirve para el día (“23”) y para la hora (“18:00”).
- Estados de interacción: Default · Hover · Focus · Active (Active: "— No aplica" con Selected = No).
  Hover: borde de 2px (Hover si está seleccionado). Focus: doble anillo. Ver especificaciones de foco. Active: fondo Accent 2, solo con Selected = Yes.

### [Tamaños]
Tarjeta de tamaño fijo (116 × 60px) que se repite en filas con separación constante.
- Tamaño: 116 × 60px.
- Padding: 8px (4px inferior). Spacing 8 · Spacing 4
- Gap fecha – precio: 4px. Spacing 4
- Gap “Desde” – importe – “€”: 4px. Spacing 4
- Radio de borde: 8px. Border radius LG
- Borde: 1px / 2px (seleccionado y hover). Borders and dividers / Interactive · Borders and dividers / Accent
- Indicador Availability: 10 × 10px.
- Tipografía: Text / S / Bold · Disclaimer / Regular

### [Properties and Design Tokens]
| Variante · Estado | Background | Border | Texto / Forma |
|---|---|---|---|
| No · Default | surface / default | borders and dividers / interactive | text / primary |
| No · Hover (2px) | surface / default | borders and dividers / interactive | text / primary |
| Yes · Default | surface / default | borders and dividers / accent | text / primary |
| Yes · Hover | surface / default | interaction / general interaction / hover | text / primary |
| Yes · Active | surface / accent 2 | borders and dividers / accent | text / primary |
| Focus | Efecto foco general (Ver especificaciones foco) | | text / primary |
| Availability · Low | — | — | status / error / dark |
| Availability · Moderate | — | borders and dividers / inverse | status / warning / dark |

Propiedades: Date or hour (Texto, “00”, día del mes u hora) · Price (Texto, “00,00”, precio mínimo de la función) · Selected (Variante, Yes · No, función elegida) · State (Variante, Default · Hover · Focus · Active, estado de interacción; Active solo seleccionado) · Availability shape (Variante, Yes · No) · Type (Availability) (Variante, Low · Moderate).

### [Accessibility Guidelines]
Grupo de opción única (1.3.1 · 4.1.2):
• Los selectores de fecha forman parte de un calendario. Tab entra al calendario (primera fecha con función) y con las flechas va pasando de día.
• Cada selector aria-pressed.
• Tab entra en el grupo y las flechas cambian de función.
Nombre accesible completo:
• “23” no basta: aria-label="Viernes 23 de octubre de 2026, desde 15 €, baja disponibilidad". En horas: “18:00, desde 18 €”.
Disponibilidad sin depender del color (1.4.1 · 1.4.11):
• Círculo = baja, triángulo = media, con leyenda visible y texto oculto en el nombre accesible. La forma lleva aria-hidden="true".
• Contraste de la forma: Low #b60e01 ≈ 6,9:1; Moderate #bb8e17 ≈ 3:1 (en el límite: no lo aclares).
• Los días sin función no aparecerá el selector en el calendario y el lector leerá "31 de octubre, sin función" + aria-disabled
Selección, foco y tamaño (2.4.7 · 2.5.8):
• Se selecciona con tecla Intro o Espacio.
• Seleccionado: borde de 2px en lugar de 1px (cambia grosor, no solo color).
• Doble anillo de foco y área de 116 × 60px, por encima de 24 x 24px.
Anotaciones (chips) del lienzo: `role="radiogroup"` · `aria-label="Viernes 23 de octubre, desde 15 €, poca disponibilidad"` · `aria-hidden="true" · Availability`

### [Do's]
- Leyenda visible: Cuando uses el indicador de disponibilidad, muestra la leyenda con forma y texto encima del calendario.
- Agrupa por mes o por día: Ordena las tarjetas cronológicamente en filas, con un título que dé contexto (mes para fecha y día de la semana para hora).

### [Don'ts]
- No mostrar disponibilidad sin leyenda: Sin explicación, las formas de color no comunican nada y el lector no recibe la información.
- No omitir el precio: El precio “desde” ayuda a comparar funciones antes de seleccionar.

### [Criterios de aceptación]
Estructura y variantes
- Renderizado: Cada tarjeta muestra fecha u hora y precio “Desde”; con Availability shape = Yes aparece la forma correcta (círculo o triángulo).
- Selección única: Solo una tarjeta del grupo tiene Selected = Yes; al elegir otra, la anterior se deselecciona.
Teclado
- Navegación: Tab entra al grupo en la tarjeta seleccionada; las flechas recorren las funciones; Espacio o Intro selecciona.
Lectores de pantalla
- Nombre completo: Se anuncia fecha completa (día de la semana, día y mes) u hora, precio desde, disponibilidad y estado (“seleccionado”).
- Formas ocultas: El subcomponente Availability no se anuncia por separado.
Contraste y reflujo
- Indicadores: Las formas de Availability alcanzan al menos 3:1 sobre blanco.
- Zoom al 200 % y 320 px: Las tarjetas pasan a varias filas sin solaparse y el texto no se corta.
