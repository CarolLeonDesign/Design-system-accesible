# Auditoría APG de los componentes (2026-12-09)

Se han revisado el código, las historias y las fichas MDX de los 13 componentes que siguen en la lista `pending` de `scripts/check-a11y-contracts.mjs`, comparados con las páginas de la ARIA APG consultadas hoy (Alert, Button, Disclosure, Grid, Landmarks, Listbox, Radio Group, Spinbutton, Tabs, Tooltip).
SmallTab y Button ya están adaptados (contrato + historias de teclado + ficha).

**No se ha cambiado nada en estos 13 componentes.** Cada corrección se hará con `/figma-to-code` en modo auditoría y con tu aprobación. Las decisiones marcadas con ❓ son tuyas.

## Resumen

| Componente | Patrón APG | Estado | Lo más importante |
|-----------|-----------|--------|-------------------|
| DateHourSelector | Button (`aria-pressed`) + foco de Toolbar | ✅ | Resuelto: botones conmutables; el calendario se recorre con flechas, como dice Figma (decisión de Carol, 2026-12-09) |
| TicketSelector | Button (`aria-pressed`) | ✅ | Resuelto: botones conmutables sin flechas (decisión de Carol, 2026-12-09) |
| MapSeats | Grid ❓ o sin patrón | 🟠 | Navegación 2D buena, pero con `role="group"` + `role="button"`: ningún patrón APG la describe |
| Tooltip | Tooltip | 🟠 | `aria-hidden` (la información está en el nombre de la butaca): desviación a aprobar. Falta revisar WCAG 1.4.13 |
| NavBar | Landmarks + Disclosure | 🟡 | Bien estructurado; falta probar Enter/Espacio del menú y `aria-expanded` |
| MapZones | Button (por zona) | 🟡 | `role="button"` en SVG con Enter/Espacio; faltan historias de cada tecla |
| Notification | Alert | 🟡 | `alert`/`status` correctos y no roba el foco; probar el anuncio con lector |
| Ticket | Sin patrón + Button | 🟡 | Botón «Eliminar» con nombre completo; falta historia de teclado |
| TimerAdvice | Sin patrón (WCAG 2.2.1) | 🟡 | `timer` + regiones vivas; falta historia de teclado del botón «+10 min» |
| TextField | Sin patrón (nativo) | 🟢 | Etiqueta, `aria-invalid`, `aria-describedby`; documentar `autoComplete` (1.3.5) |
| Icon | Sin patrón | 🟢 | Decorativo o `role="img"` con nombre; falta ficha MDX |
| Availability | Sin patrón | 🟢 | Igual que Icon; **sin historias** ni ficha MDX |
| SeatsTypes | Sin patrón | 🟢 | Igual que Icon; falta ficha MDX |

🔴 no sigue el patrón que le corresponde · 🟠 desviación que hay que decidir · 🟡 correcto, faltan pruebas o documentación · 🟢 correcto, solo falta contrato/ficha.

## Detalle

### DateHourSelector ✅
> **Decidido (2026-12-09):** botones `aria-pressed` y, como dice la ficha de Figma, el calendario es una sola parada de Tab que se recorre con flechas, Inicio y Fin (las flechas mueven el foco; Enter o Espacio seleccionan). La navegación ya no vive en la historia: está en `src/a11y/useRovingFocus.ts`. Contrato, historia `Teclado` y ficha actualizados.

- **Hoy:** cada fecha es un `<button aria-pressed>`; el calendario de la historia `Calendario` añade *roving tabindex* y flechas, pero esa lógica vive en el archivo de historias, no en el componente.
- **APG:** una elección única entre opciones es *Radio Group*: `role="radiogroup"` con nombre, `role="radio"` + `aria-checked`, Tab entra en la opción marcada, las flechas mueven **y marcan** (con vuelta al principio), Espacio marca. Botones conmutables con flechas no son ningún patrón (las flechas en botones solo existen dentro de *Toolbar*).
- ❓ **Decisión:** pasarlo a Radio Group (recomendado) o mantener botones `aria-pressed` sin flechas (solo Tab). En ambos casos el comportamiento de grupo debe ser un componente (`DateHourSelectorGroup`), no una historia.

### TicketSelector ✅
> **Decidido (2026-12-09):** se mantienen los botones `aria-pressed`, sin flechas. Contrato, historia `Teclado` y ficha actualizados.

- **Hoy:** `<button aria-pressed>` por zona dentro de `<ul aria-label="Zonas entradas">`; zona agotada con `aria-disabled`.
- **APG:** como solo se elige una zona, *Radio Group* (mismas teclas que arriba; la opción agotada sigue en el grupo con `aria-disabled`).
- ❓ **Decisión:** igual que DateHourSelector. Conviene decidir los dos a la vez para que el sistema sea coherente.

### MapSeats 🟠
- **Hoy:** `role="group"` con `aria-describedby` de ayuda; cada butaca `role="button"` + `aria-pressed` + `aria-disabled`; *roving tabindex*; flechas en 2D, Inicio/Fin, Enter/Espacio, Escape cierra el tooltip; cambios en `role="status"`. Muy completo.
- **APG:** un plano navegable con flechas en dos dimensiones es un *Grid* (`grid`/`row`/`gridcell`, Ctrl+Inicio/Fin, Re Pág/Av Pág, `aria-selected` para la selección). El SVG no tiene filas reales, así que convertirlo es costoso y el soporte de `grid` en SVG es irregular.
- ❓ **Decisión:** (a) dejarlo como «sin patrón» documentando el modelo de teclado propio como desviación aprobada, más una alternativa en lista o tabla (1.1.1 · 1.3.1); o (b) rehacerlo como Grid. Recomendado: (a) + probarlo con VoiceOver y NVDA.

### Tooltip 🟠
- **Hoy:** `aria-hidden="true"` porque la misma información está en el nombre de la butaca. Se muestra al pasar el ratón o con el foco; Escape lo cierra desde MapSeats.
- **APG (en revisión):** `role="tooltip"`, el disparador lo referencia con `aria-describedby`, Escape lo cierra, no recibe el foco.
- **WCAG 1.4.13:** el contenido que aparece con hover/foco debe poder cerrarse (Escape ✓), poder recorrerse con el ratón sin desaparecer y mantenerse visible. Falta comprobarlo.
- ❓ **Decisión:** aprobar `aria-hidden` como desviación (evita leer la información dos veces) o pasar a `role="tooltip"` + `aria-describedby` y acortar el nombre de la butaca.

### NavBar 🟡
- `<header>` + `<nav aria-label="Principal">` + enlace de salto ✓. Botón de menú con `aria-expanded` (patrón *Disclosure* ✓; `aria-controls` solo cuando está abierto: la APG lo deja opcional).
- Falta: historia de teclado (Enter y Espacio cambian `aria-expanded`) y comprobar `aria-current="page"` si hay enlaces de sección.

### MapZones 🟡
- Cada zona es `role="button"` con `tabIndex={0}`, Enter/Espacio y `aria-disabled` en las agotadas (siguen recibiendo el foco y se anuncian como «butacas agotadas») ✓.
- Falta: una historia que pruebe Espacio (hoy solo Enter) y que una zona agotada no se active.

### Notification 🟡
- `role="alert"` para Error y `role="status"` para el resto, sin mover el foco ✓ (APG Alert: «no debe recibir el foco»). Botón de cerrar con nombre ✓.
- Falta: comprobar con lector que el aviso se anuncia al aparecer (la región debe existir en el DOM antes de que cambie su contenido).

### Ticket 🟡
- `<li>` dentro de `<ul aria-label="Entradas seleccionadas">`, botón «Eliminar entrada: zona, fila, asiento» ✓.
- Falta: historia de teclado (Tab + Enter/Espacio eliminan) y decidir adónde va el foco tras eliminar (APG Button: al cambiar de contexto, al inicio del nuevo contenido; aquí, a la siguiente entrada o al título de la lista).

### TimerAdvice 🟡
- `role="timer"` sin anuncio continuo, hitos en `status`/`alert`, botón «Añadir 10 min» ✓ (WCAG 2.2.1).
- Falta: historia de teclado del botón y documentar cuándo se avisa (mínimo 20 s antes según 2.2.1).

### TextField 🟢
- `<label>` asociada, `aria-invalid`, `aria-describedby` con la ayuda y el error ✓. Acepta los atributos nativos (`autoComplete` incluido): documentarlo en la ficha (1.3.5).

### Icon · Availability · SeatsTypes 🟢
- Decorativos con `aria-hidden` o informativos con `role="img"` + `aria-label` ✓.
- Faltan fichas MDX (los tres) y las historias de Availability.

## Orden propuesto
1. Decidir los ❓ que quedan (MapSeats y Tooltip).
2. Corregir los 🟠.
3. Contratos + historias de teclado de los 🟡.
4. Contratos + fichas de los 🟢.

Cada uno sale de la lista `pending` cuando `npm run a11y:check` lo da por bueno.
