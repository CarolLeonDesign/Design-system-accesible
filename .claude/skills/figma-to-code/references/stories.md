# Historias de un componente

Antes, ejecuta `npx storybook skills write-stories` y sigue sus reglas (CSF Factories, `preview.meta`, `meta.story`, `storybook/test`, sin `title`). Esto añade lo propio del sistema.

## Historias obligatorias
| Historia | Cuándo | Qué comprueba el `play` |
|----------|--------|-------------------------|
| Una por **valor de cada propiedad de Figma** (`Primary`, `Secondary`, `Ghost`; `Tamaños` con L/M/S juntas) | Siempre | Rol y nombre accesible (`getByRole(role, { name })`) |
| Una por **estado alcanzable**: `Hover`, `Pressed`, `Focus`, `Disable`, `Selected`, `Error`… | Si el estado existe en Figma | `Hover`/`Pressed`/`Focus` con `parameters: { pseudo: { hover: true } }` etc.; `Disable` con `toBeDisabled()` y el callback sin llamar |
| `On dark` | Si existe `Background=On dark` | Render sobre `Surface/Dark` (axe comprueba el contraste) |
| **Teclado**: una o varias historias que cubran **todas** las filas de `keyboard` del contrato | Si el componente es interactivo | Foco, atributos ARIA **y lo que anuncia el lector** después de cada tecla. Ver abajo |
| **Lector de pantalla** en la historia principal | Si el componente no es interactivo (sin teclado) | Lo que se anuncia (`withScreenReader`). Ver abajo |
| Nombre accesible sin texto visible (`SoloIcono`) | Si hay variante sin texto | `aria-label` presente; icono con `aria-hidden` |
| Composición real (grupo, dentro de un formulario, en el panel de compra) | Si la ficha de Figma la muestra | Roles del grupo (`group`, `radiogroup`…) |

Nombres de las historias en español o con el valor literal de Figma, como en las existentes (`PrimeraActiva`, `Disable`, `OnDark` con `name: 'On dark'`). Nunca exportes el nombre de un global (`Error` → `ErrorState` con `name: 'Error'`).

## Historias de teclado
- Envuelve el `play` en `soloEnTests` (`.storybook/play.ts`): las historias que pulsan teclas solo se ejecutan en los tests, para que al abrirlas en Storybook no se vea el anillo de foco. En Storybook se lanzan con **Ejecutar la prueba** en la pestaña «Lector de pantalla». No uses `parameters: { keepFocus: true }`: ya no existe.
- Dentro, `withScreenReader` (`src/test/screenReader.ts`): el lector virtual escucha todo lo que hace `userEvent`. Usa el `step` que recibe su función, no el del `play`: así cada paso sale con su nombre en la pestaña.
- Empieza siempre con `await userEvent.tab()`: así se prueba también por dónde entra el foco.
- **Un `step()` por fila del contrato**, con la tecla en el título, para que el panel de interacciones y la pestaña del lector se lean como la tabla de teclado:
  ```tsx
  import { soloEnTests } from '../../../.storybook/play';
  import { withScreenReader } from '../../test/screenReader';

  export const Teclado = meta.story({
    play: soloEnTests((ctx) =>
      withScreenReader(ctx, async (sr, { canvas, userEvent, args, step }) => {
        await step('Tab: entra en la pestaña activa', async () => {
          await userEvent.tab();
          await expect(canvas.getByRole('tab', { name: 'Precios' })).toHaveFocus();
          await sr.expectSpoken('tab, Precios, selected, 1 control, position 1, set size 2');
        });
        await step('→: mueve el foco sin cambiar de panel', async () => {
          await userEvent.keyboard('{ArrowRight}');
          const tab = canvas.getByRole('tab', { name: 'Tus entradas (2)' });
          await expect(tab).toHaveFocus();
          await expect(tab).toHaveAttribute('aria-selected', 'false');
          await sr.expectSpoken('tab, Tus entradas (2), not selected');
        });
      })),
  });
  ```
- Después de cada tecla comprueba **el foco, los atributos ARIA y lo que se anuncia** (`toHaveFocus`, `toHaveAttribute('aria-…')`, `sr.expectSpoken`), no solo lo visual.
- Prueba los bordes: de la última a la primera, `Escape` que devuelve el foco al disparador, teclas que **no** deben hacer nada (p. ej. ↑/↓ en pestañas horizontales).
- Espacio: `userEvent.keyboard(' ')`; Enter: `'{Enter}'`; Mayús+Tab: `userEvent.tab({ shift: true })`.
- El campo `story` de cada fila del contrato debe ser el nombre exacto del export. `npm run a11y:check` lo verifica, y también que esa historia usa `withScreenReader`.

## Lector de pantalla
Cada componente comprueba lo que anuncia un lector de pantalla, con el lector virtual de Guidepup. Lo que se anuncia se ve en la pestaña **Lector de pantalla** de Storybook. La API completa está documentada en `src/test/screenReader.ts`.

- **Qué se comprueba:** rol, nombre, descripción (`aria-describedby`) y estado de cada parte del contrato (`roles` y `states`), el orden de lectura y los avisos de las regiones vivas (`polite:` para `role="status"`, `assertive:` para `role="alert"`). Lo decorativo no se anuncia (`sr.expectNeverSpoken`).
- **Formato:** `rol, nombre, descripción, estado`, con los roles y estados en inglés (`button, Seleccionar butacas, disabled`). Las frases exactas se fijan ejecutando la prueba. Si algo suena mal porque el componente falla, para y avisa: no ajustes la frase a un fallo.
- **Dónde va:** en las historias de teclado y de interacción que ya existen, nunca en una historia aparte. Si el componente no tiene teclado, en su historia principal o en la que muestre su composición real:
  ```tsx
  export const Leyenda = meta.story({
    play: (ctx) =>
      withScreenReader(ctx, async (sr, { canvas }) => {
        await expect(canvas.getAllByRole('listitem')).toHaveLength(7);
        await sr.expectSpoken('list');
        await sr.nextUntil('Tarifa A, 15 €');
      }),
  });
  ```
- **API:** `sr.expectSpoken(texto | RegExp)` (se ha anunciado desde la comprobación anterior), `sr.waitForSpoken(texto, ms)` (igual, esperando: regiones vivas o foco diferido), `sr.expectNeverSpoken`, y `sr.next()` / `sr.nextUntil(texto)` para leer lo que no recibe el foco (títulos, listas, textos).
- **Límite:** el lector virtual solo habla cuando cambia el foco o una región viva. Si Enter o Espacio cambian un estado sin mover el foco, comprueba el nuevo estado al volver a ese elemento o al pasar al siguiente.
- **Nota aclaratoria:** si el componente no anuncia nada a propósito, o algo puede parecer un fallo sin serlo, explícalo en la pestaña con `parameters: { screenReader: { note: { title, body } } }` en el `meta` (sale en todas sus historias). Párrafos separados por una línea en blanco; el texto entre comillas invertidas sale como código. Ejemplo: `Tooltip.stories.tsx`.
- No sustituye a VoiceOver ni a NVDA: lo que dicen los `manualChecks` del contrato se sigue probando a mano.

## Accesibilidad automática
`.storybook/preview.tsx` tiene `a11y: { test: 'error' }`: axe se ejecuta en cada historia y una infracción hace fallar el test. No lo desactives en una historia sin aprobación (y entonces va a `deviations`).
