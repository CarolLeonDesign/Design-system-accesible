import preview from '../../../.storybook/preview';
import { soloEnTests } from '../../../.storybook/play';
import { expect, fn } from 'storybook/test';
import { SmallTab } from './SmallTab';
import '../TicketSelector/TicketSelector.stories.css';

const meta = preview.meta({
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

/** Primera pestaña activa: «Precios», la vista por defecto. */
export const PrimeraActiva = meta.story({
  name: 'Primera pestaña activa',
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
  parameters: { pseudo: { focusVisible: ['.small-tab__item[aria-selected="true"]'] } },
});

/**
 * Teclado del patrón Tabs de la APG (ver SmallTab.a11y.ts): un paso por cada tecla del contrato.
 * Tab llega solo a la pestaña activa; las flechas, Inicio y Fin cambian de pestaña y de panel.
 */
export const Teclado = meta.story({
  play: soloEnTests(async ({ canvas, userEvent, args, step }) => {
    const precios = () => canvas.getByRole('tab', { name: 'Precios' });
    const entradas = () => canvas.getByRole('tab', { name: 'Tus entradas (2)' });

    await step('Tab: entra en la pestaña activa', async () => {
      await userEvent.tab();
      await expect(precios()).toHaveFocus();
      await expect(precios()).toHaveAttribute('tabindex', '0');
      await expect(entradas()).toHaveAttribute('tabindex', '-1');
    });

    await step('→: siguiente pestaña y la activa', async () => {
      await userEvent.keyboard('{ArrowRight}');
      await expect(entradas()).toHaveFocus();
      await expect(entradas()).toHaveAttribute('aria-selected', 'true');
      await expect(precios()).toHaveAttribute('aria-selected', 'false');
      await expect(canvas.getByRole('tabpanel', { name: 'Tus entradas (2)' })).toBeVisible();
      await expect(args.onChange).toHaveBeenCalledWith(1);
    });

    await step('→ desde la última: vuelve a la primera', async () => {
      await userEvent.keyboard('{ArrowRight}');
      await expect(precios()).toHaveFocus();
      await expect(precios()).toHaveAttribute('aria-selected', 'true');
    });

    await step('← desde la primera: va a la última', async () => {
      await userEvent.keyboard('{ArrowLeft}');
      await expect(entradas()).toHaveFocus();
      await expect(entradas()).toHaveAttribute('aria-selected', 'true');
    });

    await step('↑ y ↓: no cambian de pestaña', async () => {
      await userEvent.keyboard('{ArrowDown}');
      await userEvent.keyboard('{ArrowUp}');
      await expect(entradas()).toHaveFocus();
      await expect(entradas()).toHaveAttribute('aria-selected', 'true');
    });

    await step('Inicio: primera pestaña', async () => {
      await userEvent.keyboard('{Home}');
      await expect(precios()).toHaveFocus();
      await expect(precios()).toHaveAttribute('aria-selected', 'true');
    });

    await step('Fin: última pestaña', async () => {
      await userEvent.keyboard('{End}');
      await expect(entradas()).toHaveFocus();
      await expect(entradas()).toHaveAttribute('aria-selected', 'true');
    });

    await step('Tab desde la pestaña: pasa al panel', async () => {
      await userEvent.tab();
      await expect(canvas.getByRole('tabpanel', { name: 'Tus entradas (2)' })).toHaveFocus();
    });
  }),
});
