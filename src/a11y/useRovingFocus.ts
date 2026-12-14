import { useRef, useState, type KeyboardEvent } from 'react';

/**
 * Foco itinerante (roving tabindex) para un grupo de controles que se recorre con las flechas,
 * como el calendario de DateHourSelector.
 *
 * - Solo un elemento del grupo tiene `tabIndex=0`: Tab entra en él y vuelve a salir del grupo.
 * - → y ↓ van al siguiente; ← y ↑, al anterior; Inicio y Fin, al primero y al último. No da la vuelta.
 * - Las flechas solo mueven el foco: seleccionar sigue siendo Enter o Espacio (botones nativos).
 *
 * @param count número de elementos del grupo
 * @param active índice que recibe el foco al entrar con Tab (normalmente el seleccionado)
 */
export function useRovingFocus(count: number, active = 0) {
  const [focused, setFocused] = useState<number | null>(null);
  const refs = useRef<(HTMLElement | null)[]>([]);
  const current = Math.min(Math.max(focused ?? active, 0), count - 1);

  const move = (to: number) => {
    const target = Math.min(Math.max(to, 0), count - 1);
    setFocused(target);
    refs.current[target]?.focus();
  };

  const onKeyDown = (e: KeyboardEvent, index: number) => {
    const next = {
      ArrowRight: index + 1,
      ArrowDown: index + 1,
      ArrowLeft: index - 1,
      ArrowUp: index - 1,
      Home: 0,
      End: count - 1,
    }[e.key];
    if (next === undefined) return;
    e.preventDefault();
    move(next);
  };

  /** Props para el elemento `index` del grupo. */
  const itemProps = (index: number) => ({
    ref: (el: HTMLElement | null) => {
      refs.current[index] = el;
    },
    tabIndex: index === current ? 0 : -1,
    onKeyDown: (e: KeyboardEvent) => onKeyDown(e, index),
    onFocus: () => setFocused(index),
  });

  return { itemProps, focused: current };
}
