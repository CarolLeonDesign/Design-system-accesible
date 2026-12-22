## Sistema de diseño: Figma es la fuente de verdad

Archivo de Figma: [Proyecto - Curso weAAAre · Foundations & Components](https://www.figma.com/design/PRuMLMUFA37ZjOFAmy5YD4/Proyecto---Curso-weAAAre?node-id=106-2352)

### Reglas

- El diseño es la fuente de verdad y está en Figma.
- Usamos siempre los mismos nombres que en Figma, tanto en los tokens como en los componentes y en sus propiedades.
- Solo se usan tokens: nada de valores en crudo ni medidas escritas a mano.
- Si el código y Figma no coinciden, pregunta antes de cambiar nada.
- Para crear un componente nuevo en Figma (component set + ficha "Documentation <Nombre>"), usa la skill `/figma-component`.
- Para crear, cambiar o auditar un componente en código (React + Storybook), usa la skill `/figma-to-code`. Antes de escribir el componente, su patrón de la [ARIA APG](https://www.w3.org/WAI/ARIA/apg/patterns/) se consulta en la web y su contrato de accesibilidad (`<Nombre>.a11y.ts`: teclado, roles, estados y WCAG) se aprueba. Sin contrato aprobado no se escribe el componente, y `npm run a11y:check` tiene que pasar. La aprobación queda en `approval` del contrato. Los componentes de `scripts/a11y-pending.mjs` aún no tienen contrato: la lista no crece y su código (`.ts`, `.tsx`) no se cambia sin auditarlos antes. Lo comprueban el hook `pre-commit` (oxlint + `a11y:check`, se instala con `npm install`) y la GitHub Action de cada pull request (además, build y tests de Storybook con axe). No te saltes el hook.

### Cómo se traducen los nombres de Figma

- **Tokens**: la ruta de la variable en minúsculas, cambiando `/` y los espacios por `-`.
  `Button/Secondary/On light/bg hover` → `--button-secondary-on-light-bg-hover`.
- Las colecciones cuyas variables tienen nombres sueltos llevan delante el nombre de la colección:
  `Spacing/8` → `--spacing-8`, `Border radius/LG` → `--border-radius-lg`, `Border width/thin` → `--border-width-thin`.
- Los estilos de efecto también son tokens: `Focus style` → `--focus-style`, `Elevation/S` → `--elevation-s`.
- **Componentes**: el nombre del componente de Figma (`Button / Primary` → `<Button variant="Primary">`, `Icon / Gift` → `<Icon name="Gift">`).
- **Propiedades**: el nombre de la propiedad de Figma en camelCase y sus valores literales (`Size=L` → `size="L"`, `Background=On dark` → `background="On dark"`, `Type=Icon + text` → `type="Icon + text"`).
  El estado (`State`) no es una prop: se resuelve con `:hover`, `:focus-visible`, `:active` y `disabled`.

### Tokens

- `tokens/figma-variables.json` es una exportación de las variables y estilos de Figma. No se edita a mano: se vuelve a exportar desde Figma.
- `src/tokens/tokens.css` y `src/tokens/tokens.ts` se generan con `npm run tokens`. No se editan a mano.
- Los valores en crudo (hex, px, rgba…) solo existen en esos archivos generados. Componentes, estilos y documentación usan `var(--token)`.

### Comprobación automática de tokens

Esta regla no depende de que alguien la lea: `npm run lint:tokens` (`scripts/check-tokens.mjs` + `stylelint.config.mjs`) falla si encuentra un color o una medida escritos a mano en CSS o en los `style={{…}}` de TSX y MDX. Se ejecuta:

- **Después de cada edición de Claude Code** (hook en `.claude/settings.json`): si hay un valor a mano, el agente recibe el error y tiene que corregirlo.
- **En cada commit** (pre-commit con `simple-git-hooks` + `lint-staged`), para cualquier agente o persona.
- **En cada pull request** (GitHub Action «Accesibilidad y calidad», dentro de `npm run lint`).
- **En el build de Vercel**: nada con valores a mano llega a publicarse.

No hay excepciones: los comentarios `stylelint-disable` se ignoran. Se permiten solo palabras clave que no son ni color ni medida (`0`, `auto`, `none`, `transparent`, `currentColor`, `inherit`, `100%`…), los colores del sistema en `@media (forced-colors: active)` y los `px` de los puntos de corte en `@media`. Los valores de las props de Figma (`<Icon size="16px">`) no son estilos y no cuentan. Si falta el token que necesitas, no inventes un valor: pregunta, porque el token se crea en Figma.

<!-- BEGIN:storybook-skills -->
<!-- Storybook updates this section on upgrade. Remove both markers to keep your own edits. -->

## Documentación para agentes (va en el paquete)

- Las fichas de Storybook (MDX), los contratos `*.a11y.ts`, el JSDoc de las props y las historias son también la documentación que leen los agentes de los proyectos que instalan la librería. No se escribe documentación aparte para agentes.
- `npm run build:lib` la genera con `scripts/build-agent-docs.mjs` en `lib/docs/` (`llms.txt`, una ficha `.md` por componente, fundamentos, tokens, `components.json`, `rules.json` y el bloque para el `AGENTS.md` de otros proyectos). Nada de eso se edita a mano ni se versiona en git; solo la plantilla `scripts/agent-docs/agents-block.template.md`.
- Las reglas para quien usa la librería salen del apartado «Cómo se usa en un proyecto» de `src/docs/Introduccion.mdx`. Los otros nombres con que se busca un componente (`Input` → `TextField`) van en una etiqueta `@alias` de su JSDoc.
- `npx weaaare-ds check` (código en `scripts/cli/check.mjs`) revisa el código de los proyectos que usan la librería con las reglas de `rules.json`. No escribas reglas a mano: salen de los tipos, los contratos a11y y los tokens.
- Los proyectos que usan la librería añaden el índice a su `AGENTS.md` con `npx weaaare-ds agents-md`.
- `npm run check:agent-docs` comprueba lo generado (también en CI y antes de publicar), incluidos los valores de props de todos los ejemplos. Si añades a un MDX un bloque que el generador no sabe convertir, el build falla: añade su transformador en `scripts/agent-docs/mdx.mjs`.

## Storybook

For every change to how the UI looks (you create, change, or delete a component, story, style, theme, or design token), follow these steps in order. First invoke the Storybook skills of steps 1 and 2, before you edit any file. Then follow each skill at its step.

1. `/component-docs`: look up the components to reuse, with their props and usage examples, before you edit any file.
2. `/write-stories`: every component you create or change gets stories, written with the current best practices for this Storybook version and this project.
3. To test stories in the CLI run:
   ```sh
   npx storybook tools test run [files...]   # every story, or these story files
   npx storybook tools test run --changed    # the stories your changes affect
   ```
4. Auditoría de accesibilidad independiente: cuando termines de crear o cambiar un componente (o su story o tokens), lanza el auditor `accessibility-auditor` (definido en `.claude/agents/accessibility-auditor.md`). Pásale solo el nombre del componente y las rutas, sin tu razonamiento ni tus decisiones, para que audite con contexto limpio. Es de solo lectura: no corrige, informa. Lánzalo con la herramienta Agent y `subagent_type: "accessibility-auditor"`; si esa herramienta no lo lista, usa el CLI, que sí lo carga:
   ```sh
   claude --agent accessibility-auditor -p "Audita la accesibilidad del componente <Nombre>. Rutas: src/components/<Nombre>/ y tokens en src/tokens/tokens.css."
   ```
   Aplica tú sus hallazgos y vuelve a lanzarlo hasta que el veredicto sea APTO. Lo que él marque como "No verificado" lo compruebas tú con el paso 3.
5. ALWAYS inform the user about the `/ui-review` skill after a change the user can see: "Use the /ui-review skill to see the changed components in Storybook"

<!-- END:storybook-skills -->
