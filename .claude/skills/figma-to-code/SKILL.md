---
name: figma-to-code
description: Lleva un componente del Figma del sistema de diseño weAAAre a código React + Storybook con accesibilidad garantizada. Antes de programar consulta en vivo el patrón de la ARIA APG (w3.org/WAI/ARIA/apg), redacta el contrato de accesibilidad (<Nombre>.a11y.ts) con teclado, roles, estados y WCAG, y lo hace aprobar; después crea el componente, una historia por variante y por tecla (con lo que anuncia el lector de pantalla), y la ficha MDX de especificación. Úsala cuando se pida crear, implementar, pasar a código o a Storybook un componente («crea un componente en Storybook», «implementa el TextField de Figma»), cambiar su comportamiento, o revisar o auditar la accesibilidad de un componente que ya existe en código.
---

# De Figma a componente accesible en Storybook

Figma es la fuente de verdad del diseño (ver `AGENTS.md`); la **ARIA APG** es la fuente de verdad del comportamiento accesible. Esta skill une las dos y no deja pasar a código nada que no tenga su contrato de accesibilidad aprobado.

## Reglas que no se negocian

1. **Sin Figma no hay código.** Si el componente no existe en Figma, **para** y ofrece crearlo antes con `/figma-component`.
2. **Sin contrato aprobado no hay código.** El contrato `<Nombre>.a11y.ts` se redacta y Carol lo aprueba (punto de control 1) antes de escribir el componente, sus estilos o sus historias.
3. **Lo ya decidido en el sistema manda.** Antes de elegir patrón, lee las *Decisiones del sistema* de `references/apg-map.md` y el `.a11y.ts` de los componentes parecidos. Si el componente está **Decidido**, sigue esa decisión aunque la APG proponga otra; no la reabras por tu cuenta. Usa las utilidades del sistema (`useRovingFocus`…) en vez de reescribirlas.
4. **La APG se lee en la web en esta sesión, nunca de memoria.** Descarga la página del patrón y, si tiene, la de su ejemplo (agente `web-fetch` o WebFetch). En `apg.url`, `apg.examples` y `consultedOn` solo van páginas **descargadas de verdad en esta sesión** y la fecha de esa descarga: una cita sin descarga es una cita inventada. Si la página no carga, dilo y para.
5. **HTML nativo primero.** Un `role` es una promesa: obliga a implementar todo su teclado.
6. **Todo el teclado del patrón.** Cada tecla obligatoria de *Keyboard Interaction* está implementada y tiene una historia con `play` que la prueba. Las opcionales se implementan o se justifican en `deviations`.
   **Y lo que se oye:** esas historias comprueban también lo que anuncia el lector de pantalla (`withScreenReader`, pestaña «Lector de pantalla» de Storybook). Si el componente no tiene teclado, lo comprueba su historia principal.
7. **Ninguna desviación sin aprobación.** Cualquier diferencia con la APG, con una decisión del sistema o con la ficha de Figma (y cualquier contradicción dentro de la ficha) se pregunta a Carol en el punto de control 1 y queda en `deviations` con `approvedBy` y fecha. No decidas tú.
8. **Solo tokens y nombres de Figma** en código, historias y documentación (ver `AGENTS.md`).
9. **Verde o no está hecho:** `npm run a11y:check`, los tests de Storybook (con axe como error), `npm run lint` y `npm run build`.

## Flujo

### 0. Preparación
- Invoca `/component-docs` para ver qué componentes reutilizar (Button, Icon…). No dupliques.
- Ejecuta `npx storybook skills write-stories` (en un comando propio, sin `head` ni `tail`) y sigue sus reglas.

### 1. Figma
- Usa el puente **Figma Console** (`figma_get_status`, `figma_execute`, `figma_capture_screenshot`). Si no está disponible, el MCP oficial, cargando antes `figma-design-to-code`.
- Busca el component set **por nombre** en la página *Foundations & Components*. **Si no existe → para y ofrece `/figma-component`.**
- Extrae: propiedades y valores (`componentPropertyDefinitions`), tokens enlazados por variante y estado, una captura, y de la ficha *Documentation <Nombre>* los apartados *Accessibility Guidelines*, *Do's*, *Don'ts* y *Criterios de aceptación*.

### 2. Patrón APG y contrato → ✋ punto de control 1 (bloqueante)
1. Mira las *Decisiones del sistema* (regla 3). Si el componente está **Decidido**, ese es el patrón; si no, elige el patrón (o «sin patrón») con el índice de `references/apg-map.md`.
2. Descarga la página del patrón y su ejemplo (regla 4). Lee *Keyboard Interaction* y *WAI-ARIA Roles, States, and Properties* completas, notas incluidas.
3. Decide el elemento nativo (regla 5).
4. Redacta `src/components/<Nombre>/<Nombre>.a11y.ts` según `references/a11y-contract.md`.
5. Cruza el contrato con la ficha de Figma: lo que falte en un lado o se contradiga es un **conflicto**.
6. Presenta a Carol, en tablas:
   - patrón + enlace + elemento nativo, y la decisión del sistema que sigue (si la hay);
   - teclado (tecla · acción · historia que la probará);
   - roles, estados y propiedades ARIA por parte;
   - criterios WCAG 2.2 afectados;
   - mapeo Figma → código (`Size=L` → `size="L"`…) y lista de historias;
   - conflictos y desviaciones propuestas, cada una con una pregunta.
7. **No sigas hasta tener su «sí».** Después registra la aprobación en `approval` (`approvedBy` y la fecha de su «sí»; nunca antes de tenerlo) y las desviaciones aprobadas.

### 3. Componente
Sigue `templates/Component.tsx` y `templates/Component.css`:
- props con los nombres y valores de Figma; el estado nunca es prop (`:hover`, `:focus-visible`, `:active`, `disabled`);
- solo `var(--token)`; el foco y el movimiento, como en la plantilla CSS (`--focus-style` con su alternativa en `forced-colors`, animaciones solo con `prefers-reduced-motion: no-preference`);
- la gestión de foco del contrato (`focus`) con las utilidades del sistema (`useRovingFocus`), y aviso en DEV si falta el nombre accesible.

### 4. Historias
Sigue `references/stories.md` y `templates/Component.stories.tsx`: una historia por cada valor de cada propiedad de Figma y por cada estado alcanzable, historias de teclado con `step()` por cada fila del contrato, nombre accesible y `On dark` si aplica.
Las historias de teclado van con `soloEnTests` y `withScreenReader`: después de cada tecla comprueban el foco, los atributos ARIA y lo que anuncia el lector (rol, nombre y estado de las partes del contrato, y las regiones vivas). Sin historias aparte para el lector.

### 5. Ficha MDX
Sigue `references/docs-page.md` y `templates/Component.mdx`. El apartado de accesibilidad se pinta **desde el contrato** con `<A11yContractDoc contract={contract} />`, no se reescribe a mano.

### 6. Verificación → ✋ punto de control 2
Sigue `references/verification.md`:
```sh
npm run a11y:check
npx storybook tools test run src/components/<Nombre>
npm run lint
npm run build
```
Abre la ficha en Storybook (`preview_start`), revisa que se vea completa también a 320 px y haz una captura. Abre la historia `Teclado` en la pestaña **Lector de pantalla**, pulsa **Ejecutar la prueba** y comprueba que las frases tienen sentido. Entrega el informe con la **matriz de trazabilidad** y las comprobaciones manuales con lector de pantalla que quedan para Carol.

### 7. Cierre
- Quita el componente de la lista `pendingA11y` de `scripts/a11y-pending.mjs` si estaba.
- Apunta la decisión aprobada en *Decisiones del sistema* (`references/apg-map.md`): fila en **Decidido**, con el patrón, lo que la distingue de la APG y su contrato de referencia.
- Di siempre: «Usa la skill /ui-review para ver los componentes cambiados en Storybook».

## Modo auditoría (componentes que ya existen)
Pasos 1 y 2 sobre el código actual: descarga el patrón, compara código, historias y ficha con la APG y entrega una tabla de huecos (teclado, roles/estados, foco, lo que anuncia el lector, historias y apartados que faltan). Corrige **solo** tras la aprobación de Carol y sigue con los pasos 3–7.

## Referencias
- `references/apg-map.md`: decisiones del sistema por componente, utilidades del sistema e índice de patrones APG.
- `references/a11y-contract.md`: formato del contrato y ejemplo.
- `references/stories.md`: historias obligatorias y cómo se prueban el teclado y el lector de pantalla.
- `references/docs-page.md`: estructura y estilo de la ficha MDX.
- `references/verification.md`: comprobaciones automáticas, manuales e informe final.
- `templates/`: esqueletos de los cinco archivos de un componente.
