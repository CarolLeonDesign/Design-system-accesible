# Historias de un componente

Antes, ejecuta `npx storybook skills write-stories` y sigue sus reglas (CSF Factories, `preview.meta`, `meta.story`, `storybook/test`, sin `title`). Esto añade lo propio del sistema.

## Historias obligatorias
| Historia | Cuándo | Qué comprueba el `play` |
|----------|--------|-------------------------|
| Una por **valor de cada propiedad de Figma** (`Primary`, `Secondary`, `Ghost`; `Tamaños` con L/M/S juntas) | Siempre | Rol y nombre accesible (`getByRole(role, { name })`) |
| Una por **estado alcanzable**: `Hover`, `Pressed`, `Focus`, `Disable`, `Selected`, `Error`… | Si el estado existe en Figma | `Hover`/`Pressed`/`Focus` con `parameters: { pseudo: { hover: true } }` etc.; `Disable` con `toBeDisabled()` y el callback sin llamar |
| `On dark` | Si existe `Background=On dark` | Render sobre `Surface/Dark` (axe comprueba el contraste) |
| **Teclado**: una o varias historias que cubran **todas** las filas de `keyboard` del contrato | Si el componente es interactivo | Ver abajo |
| Nombre accesible sin texto visible (`SoloIcono`) | Si hay variante sin texto | `aria-label` presente; icono con `aria-hidden` |
| Composición real (grupo, dentro de un formulario, en el panel de compra) | Si la ficha de Figma la muestra | Roles del grupo (`group`, `radiogroup`…) |

Nombres de las historias en español o con el valor literal de Figma, como en las existentes (`PrimeraActiva`, `Disable`, `OnDark` con `name: 'On dark'`). Nunca exportes el nombre de un global (`Error` → `ErrorState` con `name: 'Error'`).

## Historias de teclado
- `parameters: { keepFocus: true }` para que el anillo de foco siga visible al acabar (ver `afterEach` de `.storybook/preview.tsx`).
- Empieza siempre con `await userEvent.tab()`: así se prueba también por dónde entra el foco.
- **Un `step()` por fila del contrato**, con la tecla en el título, para que el panel de interacciones se lea como la tabla de teclado:
  ```tsx
  export const Teclado = meta.story({
    parameters: { keepFocus: true },
    play: async ({ canvas, userEvent, step }) => {
      await step('Tab: entra en la pestaña activa', async () => {
        await userEvent.tab();
        await expect(canvas.getByRole('tab', { name: 'Precios' })).toHaveFocus();
      });
      await step('→: siguiente pestaña y la activa', async () => {
        await userEvent.keyboard('{ArrowRight}');
        const tab = canvas.getByRole('tab', { name: 'Tus entradas (2)' });
        await expect(tab).toHaveFocus();
        await expect(tab).toHaveAttribute('aria-selected', 'true');
      });
    },
  });
  ```
- Comprueba **el foco y los atributos ARIA** después de cada tecla (`toHaveFocus`, `toHaveAttribute('aria-…')`), no solo lo visual.
- Prueba los bordes: de la última a la primera, `Escape` que devuelve el foco al disparador, teclas que **no** deben hacer nada (p. ej. ↑/↓ en pestañas horizontales).
- Espacio: `userEvent.keyboard(' ')`; Enter: `'{Enter}'`; Mayús+Tab: `userEvent.tab({ shift: true })`.
- El campo `story` de cada fila del contrato debe ser el nombre exacto del export. `npm run a11y:check` lo verifica.

## Accesibilidad automática
`.storybook/preview.tsx` tiene `a11y: { test: 'error' }`: axe se ejecuta en cada historia y una infracción hace fallar el test. No lo desactives en una historia sin aprobación (y entonces va a `deviations`).
