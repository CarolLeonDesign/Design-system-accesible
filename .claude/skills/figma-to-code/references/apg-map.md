# Decisiones del sistema y patrones APG

## 1. Decisiones del sistema (mandan sobre la APG)
Antes de elegir un patrón, mira esta tabla y el `.a11y.ts` de los componentes parecidos. Una decisión **Decidido** ya la aprobó Carol: se sigue aunque la APG proponga otra cosa (la diferencia ya está en `deviations` de ese contrato, cópiala). **No la reabras ni la cambies por tu cuenta**: si crees que no encaja, pregúntalo en el punto de control 1.

| Componente | Estado | Patrón y decisión | Contrato de referencia |
|-----------|--------|-------------------|------------------------|
| Button | Decidido | Button nativo `<button type="button">`, sin `role`; `<a href>` si navega; solo icono con `aria-label` | `Button.a11y.ts` |
| SmallTab | Decidido | Tabs con **activación manual** (como indica Figma): las flechas mueven el foco sin activar y dan la vuelta; Enter o Espacio activan; ↑ ↓ no hacen nada. Panel con `tabindex="0"` | `SmallTab.a11y.ts` |
| TicketSelector | Decidido | Botones conmutables (`aria-pressed`) en una lista, **cada tarjeta con su parada de Tab** (sin roving tabindex). **No** Radio Group | `TicketSelector.a11y.ts` |
| DateHourSelector | Decidido | Botones conmutables (`aria-pressed`) en `role="group"` con el nombre del mes. Foco de Toolbar con `useRovingFocus`: las flechas, Inicio y Fin **solo mueven** el foco, **sin dar la vuelta**; Enter y Espacio seleccionan. **No** Radio Group | `DateHourSelector.a11y.ts` |
| Notification | Decidido | Alert: `role="alert"` para errores, `role="status"` para el resto; no roba el foco. La región (copia oculta) se monta vacía y se rellena a los 100 ms; lo visible va con `aria-hidden` | `Notification.a11y.ts` |
| Tooltip | Decidido | **Sin patrón**: tarjeta visual con `aria-hidden="true"`, sin `role="tooltip"` ni `aria-describedby`; la información va en el nombre accesible de quien lo abre, que también gestiona Escape, hover y persistencia | `Tooltip.a11y.ts` |
| NavBar | Decidido | Landmarks + Disclosure: `header` y `nav` «Principal»; botón «Menú» (nombre fijo) con `aria-expanded`, sin `role="menu"` ni flechas; Escape en la barra cierra y devuelve el foco; el carrito se anuncia en `role="status"` | `NavBar.a11y.ts` |
| MapSeats | Decidido | **Sin patrón**: botones conmutables en `role="group"` con teclado propio (flechas que siguen lo que se ve, una sola parada de Tab). **No** Grid, por su orden de lectura. Las butacas no bajan de 24px (el plano se desplaza) | `MapSeats.a11y.ts` |
| MapZones | Decidido | Button por zona. Teclado completo (2.1.1), alternativa textual (1.1.1) y «Butacas agotadas» visible (1.4.1) | — |
| TimerAdvice | Decidido | Sin patrón: `role="timer"` (no anuncia cada segundo); `status` a los 5 y 1 min y al ampliar, `alert` a los 20 s y a 00:00; nunca mueve el foco; botón «10 min» (Button) | `TimerAdvice.a11y.ts` |
| TextField | Decidido | Sin patrón (nativo): `<label>`, `aria-describedby`, `aria-invalid`. No anuncia ni mueve el foco: el formulario lo lleva al primer campo erróneo. Obligatorio dicho en la etiqueta + `required`; errores sin prefijo «Error:» | `TextField.a11y.ts` |
| Ticket | Decidido | Sin patrón: `<li>` en una lista; orden de lectura de la ficha (zona, tarifa, fila, asiento, tipo, precio) y el botón lo último | `Ticket.a11y.ts` |
| Availability | Decidido | Pieza de DateHourSelector: se audita con él | `DateHourSelector.a11y.ts` |
| SeatsTypes | Decidido | Sin patrón: contenido no textual. `role="img"` con `label`, `aria-hidden` sin él | `SeatsTypes.a11y.ts` |
| Icon | Propuesta | Sin patrón: decorativo `aria-hidden="true"` o informativo `role="img"` + nombre | — |

- **Propuesta**: punto de partida. Se confirma con la página APG en vivo y con Carol en el punto de control 1.
- Cuando Carol apruebe el contrato de un componente, cambia su fila a **Decidido** con la decisión y su contrato (paso 7 de la skill).

## 2. Utilidades del sistema (úsalas, no las reescribas)
- `src/a11y/useRovingFocus.ts`: foco itinerante para grupos que se recorren con flechas (una sola parada de Tab, flechas, Inicio y Fin, sin dar la vuelta). Si un patrón necesita otro comportamiento (dar la vuelta, dos dimensiones), pregunta antes de escribir uno nuevo.
- `src/a11y/contract.ts`: tipos del contrato.
- `--focus-style` (estilo `Focus style` de Figma) para el foco, con su alternativa en `@media (forced-colors: active)` (ver `templates/Component.css`).

## 3. Patrones APG
Índice: https://www.w3.org/WAI/ARIA/apg/patterns/ · URL de cada patrón: `https://www.w3.org/WAI/ARIA/apg/patterns/<slug>/`.
Slugs: `accordion` · `alert` · `alertdialog` · `breadcrumb` · `button` · `carousel` · `checkbox` · `combobox` · `dialog-modal` · `disclosure` · `feed` · `grid` · `landmarks` · `link` · `listbox` · `menubar` · `menu-button` · `meter` · `radio` · `slider` · `slider-multithumb` · `spinbutton` · `switch` · `table` · `tabs` · `toolbar` · `tooltip` · `treeview` · `treegrid` · `windowsplitter`.

El contenido (teclas, roles, estados) se toma **siempre de la página en vivo**: la APG cambia y algunos patrones están en revisión (p. ej. Tooltip). Si el componente no es un widget, `apg.pattern` es `null` y `apg.reason` explica por qué; sus piezas interactivas siguen su propio patrón (un Ticket con un botón «Eliminar» sigue *Button* para ese botón).
