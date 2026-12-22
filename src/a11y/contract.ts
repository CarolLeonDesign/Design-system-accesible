/**
 * Contrato de accesibilidad de un componente (`<Nombre>.a11y.ts`).
 *
 * Se redacta leyendo en vivo la página del patrón en la ARIA APG antes de escribir el componente
 * (skill `/figma-to-code`). La ficha MDX lo pinta con `<A11yContractDoc>` y
 * `npm run a11y:check` comprueba que cada tecla tiene su historia con `play`.
 *
 * Los contratos se escriben así, para que Node pueda leerlos sin compilar:
 *   import type { A11yContract } from '../../a11y/contract';
 *   export default { … } satisfies A11yContract;
 */

/** Patrón de la APG en el que se basa el componente. */
export interface ApgPattern {
  /** Nombre del patrón tal cual en la APG: «Tabs», «Button», «Radio Group»… */
  pattern: string;
  /** https://www.w3.org/WAI/ARIA/apg/patterns/<slug>/ */
  url: string;
  /** Páginas de ejemplo de la APG consultadas. */
  examples?: string[];
  /** Fecha (AAAA-MM-DD) en que se leyó la página. */
  consultedOn: string;
}

/** Componente sin patrón APG (tarjetas, iconos, avisos…): se apoya en WCAG y en los patrones de sus piezas. */
export interface NoApgPattern {
  pattern: null;
  /** Por qué no hay patrón aplicable. */
  reason: string;
  /** Patrones de las piezas interactivas que contiene (p. ej. el botón «Eliminar» de un Ticket). */
  related?: { pattern: string; url: string }[];
  consultedOn: string;
}

export interface A11yRole {
  /** Parte de la anatomía de Figma: «Contenedor», «Pestaña», «Panel»… */
  part: string;
  /** Elemento HTML: `button`, `div`, `ul`… */
  element: string;
  /** Rol ARIA, si lo lleva (no se pone en elementos nativos que ya lo tienen). */
  role?: string;
  /** Atributos y propiedades ARIA obligatorios en esa parte. */
  attrs?: string[];
  notes?: string;
}

export interface A11yState {
  /** Atributo: `aria-selected`, `aria-expanded`, `disabled`… */
  attr: string;
  /** Cuándo vale qué. */
  rule: string;
}

export interface A11yKey {
  /** Teclas con los nombres de `KeyboardEvent.key`: `Tab`, `Enter`, ` ` (Espacio), `ArrowRight`, `Home`… */
  keys: string[];
  /** Qué tiene que pasar, como lo describe la APG. */
  action: string;
  /** Export de la historia cuyo `play` lo prueba (en `<Nombre>.stories.tsx`). */
  story: string;
  /** La APG la marca como opcional. */
  optional?: boolean;
}

export interface WcagCriterion {
  /** Número del criterio WCAG 2.2: «2.1.1». */
  id: string;
  name: string;
  level: 'A' | 'AA' | 'AAA';
  /** Cómo lo cumple el componente. */
  how: string;
}

/** Diferencia con la APG (o con la ficha de Figma) aprobada por Carol. */
export interface A11yDeviation {
  /** Lo que dice la APG o la ficha. */
  apg: string;
  /** Lo que hace el componente. */
  decision: string;
  reason: string;
  approvedBy: string;
  /** AAAA-MM-DD */
  date: string;
}

export interface A11yContract {
  /** Nombre del componente, igual que en Figma. */
  component: string;
  /** Quién aprobó el contrato y cuándo (punto de control 1). Sin esto `a11y:check` falla. */
  approval: { approvedBy: string; /** AAAA-MM-DD */ date: string };
  /** Enlace al component set en Figma. */
  figma?: string;
  apg: ApgPattern | NoApgPattern;
  /** Elemento HTML nativo en el que se apoya, o por qué no hay uno. */
  nativeElement: string;
  roles: A11yRole[];
  states: A11yState[];
  /** Vacío solo si el componente no es interactivo. */
  keyboard: A11yKey[];
  /** Gestión del foco: dónde entra, cómo se mueve, adónde vuelve. */
  focus: string[];
  wcag: WcagCriterion[];
  deviations: A11yDeviation[];
  /** Comprobaciones que no se pueden automatizar (lectores de pantalla, zoom, alto contraste). */
  manualChecks: string[];
}

/** Nombre legible de una tecla, en español, para la ficha. */
export function keyLabel(key: string): string {
  const names: Record<string, string> = {
    ' ': 'Espacio',
    Enter: 'Enter',
    Tab: 'Tab',
    'Shift+Tab': 'Mayús + Tab',
    Escape: 'Esc',
    ArrowRight: '→',
    ArrowLeft: '←',
    ArrowUp: '↑',
    ArrowDown: '↓',
    Home: 'Inicio',
    End: 'Fin',
    'Control+Home': 'Ctrl + Inicio',
    'Control+End': 'Ctrl + Fin',
    PageUp: 'Re Pág',
    PageDown: 'Av Pág',
    Delete: 'Supr',
    'Shift+F10': 'Mayús + F10',
  };
  return names[key] ?? key;
}
