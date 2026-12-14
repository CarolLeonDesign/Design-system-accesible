---
name: figma-to-code
description: Lleva un componente del Figma del sistema de diseño weAAAre a código React + Storybook con accesibilidad garantizada. Antes de programar consulta en vivo el patrón de la ARIA APG (w3.org/WAI/ARIA/apg), redacta el contrato de accesibilidad (<Nombre>.a11y.ts) con teclado, roles, estados y WCAG, y lo hace aprobar; después crea el componente, una historia por variante y por tecla, y la ficha MDX de especificación. Úsala cuando se pida crear, implementar, pasar a código o a Storybook un componente («crea un componente en Storybook», «implementa el TextField de Figma»), cambiar su comportamiento, o revisar o auditar la accesibilidad de un componente que ya existe en código.
---

# De Figma a componente accesible en Storybook

Figma es la fuente de verdad del diseño (ver `AGENTS.md`); la **ARIA APG** es la fuente de verdad del comportamiento accesible. Esta skill une las dos y no deja pasar a código nada que no tenga su contrato de accesibilidad aprobado.

## Reglas que no se negocian

1. **Sin Figma no hay código.** Si el componente no existe en Figma, **para** y ofrece crearlo antes con `/figma-component`.
2. **Sin contrato aprobado no hay código.** El contrato `<Nombre>.a11y.ts` se redacta y Carol lo aprueba (punto de control 1) antes de escribir el componente, sus estilos o sus historias.
3. **La APG se lee en la web, nunca de memoria.** Descarga la página del patrón y, si tiene, la de su ejemplo (agente `web-fetch` o WebFetch). Cita la URL y la fecha en el contrato. Si la página no carga, dilo y para.
4. **HTML nativo primero** (*Read Me First* de la APG: «No ARIA is better than bad ARIA»). Si existe un elemento nativo (`button`, `a`, `input`, `select`, `details`, `dialog`, `fieldset`…), se usa y no se le añade ARIA redundante. Un `role` es una promesa: obliga a implementar todo su teclado.
5. **Todo el teclado del patrón.** Cada tecla obligatoria de *Keyboard Interaction* está implementada y tiene una historia con `play` que la prueba. Las opcionales se implementan o se justifican en `deviations`.
6. **Ninguna desviación sin aprobación.** Cualquier diferencia con la APG (o entre la APG y la ficha de Figma) se pregunta a Carol y queda en `deviations` con `approvedBy` y fecha. No decidas tú.
7. **Solo tokens y nombres de Figma** en código, historias y documentación (ver `AGENTS.md`).
8. **Verde o no está hecho:** `npm run a11y:check`, los tests de Storybook (con axe como error), `npm run lint` y `npm run build`.

## Flujo

### 0. Preparación
- Invoca `/component-docs` para ver qué componentes reutilizar (Button, Icon…). No dupliques.
- Ejecuta `npx storybook skills write-stories` (en un comando propio, sin `head` ni `tail`) y sigue sus reglas.

### 1. Figma
- Usa el puente **Figma Console** (`figma_get_status`, `figma_execute`, `figma_capture_screenshot`). Si no está disponible, el MCP oficial, cargando antes `figma-design-to-code`.
- Busca el component set **por nombre** en la página *Foundations & Components*. **Si no existe → para y ofrece `/figma-component`.**
- Extrae: propiedades y valores (`componentPropertyDefinitions`), tokens enlazados por variante y estado, una captura, y de la ficha *Documentation <Nombre>* los apartados *Accessibility Guidelines*, *Do's*, *Don'ts* y *Criterios de aceptación*.

### 2. Patrón APG y contrato → ✋ punto de control 1 (bloqueante)
1. Clasifica el componente con `references/apg-map.md` y elige el patrón (o «sin patrón»).
2. Descarga la página del patrón y su ejemplo. Lee *Keyboard Interaction* y *WAI-ARIA Roles, States, and Properties* completas, notas incluidas.
3. Decide el elemento nativo (regla 4).
4. Redacta `src/components/<Nombre>/<Nombre>.a11y.ts` según `references/a11y-contract.md`.
5. Cruza el contrato con la ficha de Figma: lo que falte en un lado o se contradiga es un **conflicto**.
6. Presenta a Carol, en tablas:
   - patrón + enlace + elemento nativo;
   - teclado (tecla · acción · historia que la probará);
   - roles, estados y propiedades ARIA por parte;
   - criterios WCAG 2.2 afectados;
   - mapeo Figma → código (`Size=L` → `size="L"`…) y lista de historias;
   - conflictos y desviaciones propuestas, cada una con una pregunta.
7. **No sigas hasta tener su «sí».** Después registra las desviaciones aprobadas.

### 3. Componente
Sigue `templates/Component.tsx` y `templates/Component.css`:
- props con los nombres y valores de Figma; el estado nunca es prop (`:hover`, `:focus-visible`, `:active`, `disabled`);
- solo `var(--token)`; foco con `box-shadow: var(--focus-style)` y su fallback en `@media (forced-colors: active)`;
- animaciones dentro de `@media (prefers-reduced-motion: no-preference)`;
- área táctil ≥ 24 × 24 (2.5.8), 44 recomendado;
- nunca `tabindex` positivo; *roving tabindex* o `aria-activedescendant` según diga el patrón;
- la gestión de foco del contrato (`focus`), y aviso en DEV si falta el nombre accesible;
- los iconos decorativos con `aria-hidden` (el componente `Icon` ya lo hace).

### 4. Historias
Sigue `references/stories.md` y `templates/Component.stories.tsx`: una historia por cada valor de cada propiedad de Figma y por cada estado alcanzable, historias de teclado con `step()` por cada fila del contrato, nombre accesible y `On dark` si aplica.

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
Abre la ficha en Storybook (`preview_start`), revisa que se vea completa también a 320 px y haz una captura. Entrega el informe con la **matriz de trazabilidad** y las comprobaciones manuales con lector de pantalla que quedan para Carol.

### 7. Cierre
Quita el componente de la lista `pending` de `scripts/check-a11y-contracts.mjs` si estaba. Di siempre: «Usa la skill /ui-review para ver los componentes cambiados en Storybook».

## Modo auditoría (componentes que ya existen)
Pasos 1 y 2 sobre el código actual: descarga el patrón, compara código, historias y ficha con la APG y entrega una tabla de huecos (teclado, roles/estados, foco, historias y apartados que faltan). Corrige **solo** tras la aprobación de Carol y sigue con los pasos 3–7.

## Referencias
- `references/apg-map.md`: tipo de componente → patrón APG, HTML nativo y principios de *Read Me First*.
- `references/a11y-contract.md`: formato del contrato, cómo rellenarlo desde la APG y ejemplo.
- `references/stories.md`: historias obligatorias y cómo se prueba el teclado.
- `references/docs-page.md`: estructura y estilo de la ficha MDX.
- `references/verification.md`: comprobaciones automáticas, manuales e informe final.
- `templates/`: esqueletos de los cinco archivos de un componente.
