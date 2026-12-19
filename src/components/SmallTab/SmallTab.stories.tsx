import preview from '../../../.storybook/preview';
import { figmaDesign } from '../../../.storybook/figma';
import { soloEnTests } from '../../../.storybook/play';
import { expect, fn } from 'storybook/test';
import { SmallTab } from './SmallTab';
import '../TicketSelector/TicketSelector.stories.css';
import { withScreenReader } from '../../test/screenReader';

const meta = preview.meta({
  parameters: { design: figmaDesign('112:6168') },
  component: SmallTab,
  decorators: [(Story) => <div className="ticket-selector-stories__column"><Story /></div>],
  args: {
    'aria-label': 'Información de la compra',
    onChange: fn(),
    items: [
      { label: 'Precios', icon: 'List', content: 'Tarifa A 15 € · Tarifa B 18 € · Tarifa C 26 € · Tarifa D 28 €' },
      { label: 'Tus entradas (2)', icon: 'Ticket', content: '2 entradas seleccionadas en Patio de butacas.' },
    ],
  },
});

const sinEntradas = [
  { label: 'Precios', icon: 'List' as const, content: 'Tarifa A 15 € · Tarifa B 18 € · Tarifa C 26 € · Tarifa D 28 €' },
  { label: 'Tus entradas (0)', icon: 'Ticket' as const, content: 'Todavía no has seleccionado entradas.' },
];

/** Primera pestaña activa: «Precios», la vista por defecto. */
export const PrimeraActiva = meta.story({
  name: 'Primera pestaña activa',
  args: { items: sinEntradas },
  play: async ({ canvas }) => {
    await expect(canvas.getByRole('tablist', { name: 'Información de la compra' })).toBeVisible();
    await expect(canvas.getByRole('tab', { name: 'Precios' })).toHaveAttribute('aria-selected', 'true');
    await expect(canvas.getByRole('tabpanel', { name: 'Precios' })).toBeVisible();
  },
});

/** Segunda pestaña activa: «Tus entradas (n)». El contador forma parte del nombre. */
export const SegundaActiva = meta.story({ name: 'Segunda pestaña activa', args: { defaultSelected: 1 } });

/** Focus: doble anillo en la pestaña. */
export const Focus = meta.story({
  args: { items: sinEntradas },
  parameters: { pseudo: { focusVisible: ['.small-tab__item[aria-selected="true"]'] } },
});

/**
 * Teclado del patrón Tabs de la APG con activación manual (ver SmallTab.a11y.ts): un paso por cada tecla del contrato.
 * Tab llega solo a la pestaña activa; las flechas, Inicio y Fin mueven el foco, y Enter o Espacio activan.
 */
export const Teclado = meta.story({
  play: soloEnTests((ctx) =>
    withScreenReader(ctx, async (sr, { canvas, userEvent, args, step }) => {
    const precios = () => canvas.getByRole('tab', { name: 'Precios' });
    const entradas = () => canvas.getByRole('tab', { name: 'Tus entradas (2)' });

    await step('Tab: entra en la pestaña activa', async () => {
      await userEvent.tab();
      await expect(precios()).toHaveFocus();
      await expect(precios()).toHaveAttribute('tabindex', '0');
      await expect(entradas()).toHaveAttribute('tabindex', '-1');
      await sr.expectSpoken('tab, Precios, selected, 1 control, position 1, set size 2');
    });

    await step('→: mueve el foco sin cambiar de panel', async () => {
      await userEvent.keyboard('{ArrowRight}');
      await expect(entradas()).toHaveFocus();
      await expect(precios()).toHaveAttribute('aria-selected', 'true');
      await expect(canvas.getByRole('tabpanel', { name: 'Precios' })).toBeVisible();
      await expect(args.onChange).not.toHaveBeenCalled();
      // Activación manual: el foco se mueve, pero la pestaña sigue sin seleccionar
      await sr.expectSpoken('tab, Tus entradas (2), not selected, 1 control, position 2, set size 2');
    });

    await step('→ desde la última: vuelve a la primera', async () => {
      await userEvent.keyboard('{ArrowRight}');
      await expect(precios()).toHaveFocus();
    });

    await step('← desde la primera: va a la última', async () => {
      await userEvent.keyboard('{ArrowLeft}');
      await expect(entradas()).toHaveFocus();
    });

    await step('↑ y ↓: no mueven el foco', async () => {
      await userEvent.keyboard('{ArrowDown}');
      await userEvent.keyboard('{ArrowUp}');
      await expect(entradas()).toHaveFocus();
    });

    await step('Tab y Mayús + Tab: al volver, entra por la pestaña activa', async () => {
      await userEvent.tab();
      await expect(canvas.getByRole('tabpanel', { name: 'Precios' })).toHaveFocus();
      await userEvent.tab({ shift: true });
      await expect(precios()).toHaveFocus();
    });

    await step('Enter: activa la pestaña enfocada', async () => {
      await userEvent.keyboard('{ArrowRight}{Enter}');
      await expect(entradas()).toHaveAttribute('aria-selected', 'true');
      await expect(precios()).toHaveAttribute('aria-selected', 'false');
      await expect(canvas.getByRole('tabpanel', { name: 'Tus entradas (2)' })).toBeVisible();
      await expect(args.onChange).toHaveBeenLastCalledWith(1);
    });

    await step('Inicio: foco en la primera pestaña', async () => {
      await userEvent.keyboard('{Home}');
      await expect(precios()).toHaveFocus();
      // Tras Enter, la seleccionada es «Tus entradas»: al volver a «Precios» se oye «not selected»
      await sr.expectSpoken('tab, Precios, not selected');
      await expect(entradas()).toHaveAttribute('aria-selected', 'true');
    });

    await step('Espacio: activa la pestaña enfocada', async () => {
      await userEvent.keyboard(' ');
      await expect(precios()).toHaveAttribute('aria-selected', 'true');
      await expect(args.onChange).toHaveBeenLastCalledWith(0);
    });

    await step('Fin: foco en la última pestaña', async () => {
      await userEvent.keyboard('{End}');
      await expect(entradas()).toHaveFocus();
      // Tras Espacio, la seleccionada vuelve a ser «Precios»
      await sr.expectSpoken('tab, Tus entradas (2), not selected');
      await expect(precios()).toHaveAttribute('aria-selected', 'true');
    });

    await step('Tab desde la pestaña: pasa al panel', async () => {
      await userEvent.tab();
      await expect(canvas.getByRole('tabpanel', { name: 'Precios' })).toHaveFocus();
    });
  })),
});
