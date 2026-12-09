# Del componente al patrón APG

Índice de patrones: https://www.w3.org/WAI/ARIA/apg/patterns/ · *Read Me First*: https://www.w3.org/WAI/ARIA/apg/practices/read-me-first/

Esta tabla sirve para **elegir** el patrón. El contenido (teclas, roles, estados) se toma **siempre de la página en vivo**: la APG cambia y algunos patrones están en revisión (p. ej. Tooltip está marcado como *work in progress*).

## Principios de *Read Me First*
- **No ARIA is better than bad ARIA.** Una ARIA incorrecta engaña a quien usa tecnologías de apoyo. Primero HTML nativo.
- **Un rol es una promesa.** `role="button"` no da teclado ni foco: hay que programar todo lo que el patrón exige.
- **ARIA puede ocultar o reforzar semántica.** Cuidado con anular la semántica nativa sin querer (p. ej. un `role` en una `<table>` o en un `<ul>` que deja de ser lista).
- **Los ejemplos de la APG no son código de producción.** No llevan arreglos para fallos de navegadores o lectores; hay que probar con tecnologías de apoyo reales antes de publicar.
- **Móvil y táctil**: la APG no garantiza soporte táctil y algunas propiedades ARIA no funcionan en navegadores móviles. Prueba también con VoiceOver en iOS / TalkBack.

## Utilidades del sistema
- `src/a11y/useRovingFocus.ts`: foco itinerante para grupos que se recorren con flechas (una sola parada de Tab, flechas, Inicio y Fin, sin dar la vuelta). Úsalo en vez de reescribirlo en cada componente o historia.

## Primero, ¿hay HTML nativo?
| Necesidad | Usa | No uses |
|-----------|-----|---------|
| Acción en la misma pantalla | `<button type="button">` | `div role="button"` |
| Navegar a otra URL | `<a href>` | `button` con `onClick` que navega |
| Opción única en un formulario | `<fieldset>` + `<legend>` + `<input type="radio">` | `radiogroup` hecho a mano, salvo que el diseño lo impida |
| Casilla | `<input type="checkbox">` | `role="checkbox"` |
| Mostrar/ocultar | `<button aria-expanded>` o `<details><summary>` | — |
| Ventana modal | `<dialog>` con `showModal()` | `div role="dialog"` sin trampa de foco |
| Campo de texto | `<label>` + `<input>` | placeholder como etiqueta |
| Lista desplegable sencilla | `<select>` | combobox propio sin necesidad |

Si el nativo no cubre el diseño de Figma, anótalo en `nativeElement` y explica por qué.

## Patrones APG
| Patrón | URL (`https://www.w3.org/WAI/ARIA/apg/patterns/` +) | Se usa para |
|--------|------|-------------|
| Accordion | `accordion/` | Secciones que se pliegan y despliegan |
| Alert | `alert/` | Mensaje importante sin mover el foco |
| Alert and Message Dialogs | `alertdialog/` | Confirmaciones que interrumpen |
| Breadcrumb | `breadcrumb/` | Migas de pan |
| Button | `button/` | Botones, botones conmutables (`aria-pressed`) |
| Carousel | `carousel/` | Carruseles |
| Checkbox | `checkbox/` | Casillas (incluida la mixta) |
| Combobox | `combobox/` | Campo con lista de sugerencias |
| Dialog (Modal) | `dialog-modal/` | Modales |
| Disclosure | `disclosure/` | Mostrar/ocultar un bloque, menús de navegación desplegables |
| Feed | `feed/` | Listas con scroll infinito |
| Grid | `grid/` | Rejillas interactivas (p. ej. mapa de butacas) |
| Landmarks | `landmarks/` | Regiones de la página (`header`, `nav`, `main`…) |
| Link | `link/` | Enlaces |
| Listbox | `listbox/` | Lista de opciones seleccionables |
| Menu and Menubar | `menubar/` | Menús de aplicación (no navegación web) |
| Menu Button | `menu-button/` | Botón que abre un menú |
| Meter | `meter/` | Valor dentro de un rango conocido |
| Radio Group | `radio/` | Opción única entre varias |
| Slider / Slider (Multi-Thumb) | `slider/` · `slider-multithumb/` | Deslizadores |
| Spinbutton | `spinbutton/` | Contador numérico con − / + |
| Switch | `switch/` | Interruptor on/off |
| Table | `table/` | Tablas de datos estáticas |
| Tabs | `tabs/` | Pestañas |
| Toolbar | `toolbar/` | Barras de herramientas |
| Tooltip | `tooltip/` | Descripción emergente (en revisión en la APG) |
| Tree View / Treegrid | `treeview/` · `treegrid/` | Árboles |
| Window Splitter | `windowsplitter/` | Divisores redimensionables |

## Sin patrón APG
Algunos componentes no son widgets (tarjetas, avisos de tiempo, iconos, leyendas). Entonces `apg.pattern` es `null`, `apg.reason` explica por qué y el contrato se apoya en WCAG y en los patrones de las piezas interactivas que contenga (un Ticket con un botón «Eliminar» sigue el patrón *Button* para ese botón). Regiones vivas: `role="status"` (educado) o `role="alert"` (urgente), criterio 4.1.3.

## Componentes de Teatro Lara (punto de partida, a confirmar en la web)
| Componente | Patrón probable | Notas |
|-----------|-----------------|-------|
| Button | Button (nativo `<button>`) | Enlace `<a>` si navega; `aria-pressed` solo si es conmutable |
| SmallTab | Tabs | Activación automática; panel con `tabindex="0"` si no tiene contenido enfocable |
| TicketSelector | Button (`aria-pressed`) | Decidido: botones conmutables en una lista, una parada de Tab por zona |
| DateHourSelector | Button (`aria-pressed`) + foco de Toolbar | Decidido: botones conmutables en `role="group"`; el calendario se recorre con flechas, Inicio y Fin (`useRovingFocus`) |
| Notification | Alert | `role="alert"` para errores, `role="status"` para el resto; no roba el foco |
| Tooltip | Tooltip | Escape lo cierra; el disparador lo referencia con `aria-describedby` |
| NavBar | Landmarks + Disclosure | `header`, `nav` con nombre, `aria-current="page"` |
| MapSeats · MapZones | Grid, o alternativa en lista | Teclado completo (2.1.1) y alternativa textual (1.1.1) |
| TimerAdvice | Sin patrón | WCAG 2.2.1 (tiempo ajustable), `role="timer"`/`status`, anuncios solo en hitos |
| TextField | Sin patrón (nativo) | `<label>`, `aria-describedby`, `aria-invalid`, `autocomplete` |
| Ticket · Availability · SeatsTypes | Sin patrón | Estructura (listas, encabezados) + Button para las acciones |
| Icon | Sin patrón | Decorativo `aria-hidden="true"` o informativo `role="img"` + nombre |
