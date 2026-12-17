# @carolleondesign/design-system

Sistema de diseño accesible weAAAre: componentes React (WCAG 2.2 AA) y tokens que salen de Figma.

- Diseño (fuente de verdad): [Proyecto – Curso weAAAre · Foundations & Components](https://www.figma.com/design/PRuMLMUFA37ZjOFAmy5YD4/Proyecto---Curso-weAAAre?node-id=106-2352)
- Documentación: Storybook (`npm run storybook`).
- Documentación para agentes de IA: viene dentro del paquete, ver [abajo](#documentación-para-agentes-de-ia).

## Instalación

El paquete se publica en GitHub Packages. GitHub pide un token para instalar paquetes npm, aunque el repositorio sea público.

1. Crea un token *classic* en GitHub (Settings → Developer settings → Personal access tokens) con el permiso `read:packages`.
2. Guárdalo en la variable de entorno `GITHUB_TOKEN`.
3. En el proyecto que va a usar la librería, añade un `.npmrc`:

   ```ini
   @carolleondesign:registry=https://npm.pkg.github.com
   //npm.pkg.github.com/:_authToken=${GITHUB_TOKEN}
   ```

4. Instala el paquete (necesita React 19):

   ```sh
   npm install @carolleondesign/design-system
   ```

## Uso

Importa los estilos una vez, en la entrada de la app, y después los componentes:

```tsx
import '@carolleondesign/design-system/styles.css';
import { Button } from '@carolleondesign/design-system';

export function App() {
  return <Button variant="Primary">Comprar entradas</Button>;
}
```

- `styles.css` incluye los tokens, la fuente Roboto y los estilos de todos los componentes.
- `@carolleondesign/design-system/tokens.css` trae solo las variables CSS (`var(--spacing-8)`, `var(--focus-style)`…), para quien no use los componentes.
- Los nombres de componentes, props y tokens son los mismos que en Figma.

## Documentación para agentes de IA

El paquete lleva su documentación completa en Markdown, de la misma versión que el código, para que los agentes (Claude Code, Codex, Cursor…) la lean en local sin Storybook ni Figma:

- `node_modules/@carolleondesign/design-system/lib/docs/llms.txt`: índice.
- `lib/docs/components/<Nombre>.md`: una ficha por componente (props, ejemplos, variantes, tokens, teclado y accesibilidad, do's y don'ts, criterios de QA).
- `lib/docs/foundations/*.md`, `lib/docs/tokens.md` y, para máquinas, `tokens.json`, `components.json` y `rules.json`.
- Los tipos (`.d.ts`) de cada componente enlazan con su ficha (`@see`).

Para que el agente de tu proyecto la use siempre, añade el índice a tu `AGENTS.md` (una vez, y de nuevo si cambias de versión):

```sh
npx weaaare-ds agents-md
```

Solo toca lo que va entre los marcadores `<!-- BEGIN/END:weaaare-ds-agent-rules -->`. Si no hay `CLAUDE.md`, lo crea con `@AGENTS.md` para que Claude Code lo lea. Con `--check` falla si el bloque no es de la versión instalada (útil en CI); con `--file CLAUDE.md` lo escribe en otro archivo.

El bloque le dice al agente que una tarea de interfaz no está terminada hasta que pase la comprobación, y le da comandos para consultar la documentación:

| Comando | Qué hace |
|---|---|
| `npx weaaare-ds check [archivos…]` | Revisa el código sin IA: valores escritos a mano, tokens que no existen, imports y valores de props que no existen, atributos de accesibilidad obligatorios y `styles.css` sin importar (errores); controles rehechos a mano, tokens primitivos y bloque de `AGENTS.md` de otra versión (avisos). Sale con error si hay errores. |
| `npx weaaare-ds docs <Componente>` | La ficha de un componente. Acepta otros nombres (`Input` → `TextField`) y dice si algo no existe. |
| `npx weaaare-ds search <texto>` | Busca en toda la documentación. |
| `npx weaaare-ds tokens [filtro]` | Los tokens con su valor. |
| `npx weaaare-ds exports` | Lo que exporta la librería. |

Todo esto se genera en cada build a partir de las mismas fichas que se ven en Storybook (`npm run build:lib`, con `scripts/build-agent-docs.mjs`): las reglas de `check` salen de los tipos de las props, los contratos de accesibilidad, los tokens y la etiqueta `@alias` del JSDoc de cada componente. Se comprueba con `npm run check:agent-docs`, que también falla si un ejemplo de la documentación usa un valor de prop que ya no existe. Cuánto ayuda a un agente se mide con la evaluación de [`evals/agent-docs/`](evals/agent-docs/).

La misma documentación se publica con el Storybook de Vercel, para los agentes que no tienen el paquete instalado: el índice está en `/llms.txt` y las fichas en `/docs/` (por ejemplo, `/docs/components/Button.md`). Es la de la última versión; quien tiene el paquete debe leer la suya, en `node_modules`.

## Desarrollo

| Script | Qué hace |
|---|---|
| `npm run storybook` | Storybook en el puerto 6006 |
| `npm run tokens` | Genera `src/tokens/tokens.css` y `tokens.ts` desde `tokens/figma-variables.json` |
| `npm run lint` | oxlint y la regla de tokens |
| `npm run a11y:check` | Contratos de accesibilidad (APG) |
| `npm run build:lib` | Genera la librería en `lib/`, con la documentación para agentes y el CLI `weaaare-ds` (`npm run build` genera la app demo en `dist/`) |
| `npm run check:agent-docs` | Comprueba la documentación para agentes generada |
| `npm run build:web` | Build de Vercel: Storybook con `/llms.txt` y la documentación para agentes en `/docs/` |

## Publicar una versión

1. En `main`, sube la versión: `npm version patch` (o `minor`, `major`). Esto crea el commit y la etiqueta `vX.Y.Z`.
2. Sube los cambios y la etiqueta: `git push --follow-tags`.
3. En GitHub, crea una **Release** de esa etiqueta y publícala.

El workflow `.github/workflows/publish.yml` comprueba que la etiqueta coincide con `package.json`, pasa `a11y:check`, `lint`, `build:lib` y `check:agent-docs`, y publica el paquete con el `GITHUB_TOKEN` del propio workflow.
