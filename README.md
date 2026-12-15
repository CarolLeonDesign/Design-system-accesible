# @carolleondesign/design-system

Sistema de diseño accesible weAAAre: componentes React (WCAG 2.2 AA) y tokens que salen de Figma.

- Diseño (fuente de verdad): [Proyecto – Curso weAAAre · Foundations & Components](https://www.figma.com/design/PRuMLMUFA37ZjOFAmy5YD4/Proyecto---Curso-weAAAre?node-id=106-2352)
- Documentación: Storybook (`npm run storybook`).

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

## Desarrollo

| Script | Qué hace |
|---|---|
| `npm run storybook` | Storybook en el puerto 6006 |
| `npm run tokens` | Genera `src/tokens/tokens.css` y `tokens.ts` desde `tokens/figma-variables.json` |
| `npm run lint` | oxlint y la regla de tokens |
| `npm run a11y:check` | Contratos de accesibilidad (APG) |
| `npm run build:lib` | Genera la librería en `lib/` (`npm run build` genera la app demo en `dist/`) |

## Publicar una versión

1. En `main`, sube la versión: `npm version patch` (o `minor`, `major`). Esto crea el commit y la etiqueta `vX.Y.Z`.
2. Sube los cambios y la etiqueta: `git push --follow-tags`.
3. En GitHub, crea una **Release** de esa etiqueta y publícala.

El workflow `.github/workflows/publish.yml` comprueba que la etiqueta coincide con `package.json`, pasa `a11y:check`, `lint` y `build:lib`, y publica el paquete con el `GITHUB_TOKEN` del propio workflow.
