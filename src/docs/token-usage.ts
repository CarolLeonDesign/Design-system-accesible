/**
 * Qué tokens usa cada componente, leyendo su CSS y su TSX (src/components/<Nombre>/).
 *
 * Saca los `var(--token)` agrupados por el modificador BEM de la regla donde aparecen
 * (`.button--secondary.button--on-dark` → «Secondary · On dark») y por el estado
 * (`:hover`, `:focus-visible`, `:disabled`…). Solo cuenta lo que se publica: quien llama
 * no pasa historias, documentación ni tests.
 *
 * Lo usan la pestaña «Tokens» de Storybook (.storybook/addons/tokens) y la documentación
 * para agentes que va en el paquete (scripts/build-agent-docs.mjs). Por eso no depende de Vite:
 * recibe el texto de los archivos.
 */
import { effectStyles, textStyles, tokens } from '../tokens/tokens.ts';

/** Un token usado por el componente, con su nombre de Figma, su variable CSS y su valor final. */
export type UsedToken = {
  /** Nombre en Figma (`Button/Primary/bg`) */
  name: string;
  /** Identificador del token. En un estilo de texto es el prefijo común (`--text-s-bold`), que no existe como variable. */
  cssVar: string;
  /**
   * Las variables CSS que se escriben de verdad: una por token, y tres por estilo de texto
   * (`--text-s-bold-fontsize`, `--text-s-bold-lineheight`, `--text-s-bold-fontweight`).
   */
  cssVars: string[];
  /** Valor final resuelto. En los estilos de texto, el resumen de Figma: «Bold 16/24». */
  value: string;
  /** Variable de Figma a la que apunta, si es un alias. */
  alias: string | null;
  kind: 'color' | 'size' | 'other';
  /** Estados en los que se aplica (`Default`, `Hover`, `Focus`…). */
  states: string[];
};

/** Tokens de una misma clase (Color, Espaciado…) dentro de una sección. */
export type TokenGroup = { title: string; items: UsedToken[] };

/** Una variante o combinación de modificadores del componente: «Primary», «Secondary · On dark», «Size L»… */
export type TokenSection = { title: string; groups: TokenGroup[] };

/** Archivos del componente: ruta (con `components/<Nombre>/<archivo>`) → contenido. */
export type ComponentSources = Record<string, string>;
const byCssVar = new Map(tokens.map((t) => [t.cssVar, t]));
const effectByVar = new Map(effectStyles.map((e) => [e.cssVar, e]));
/** `Text/S/Bold` → `--text-s-bold`: sus variables son `--text-s-bold-fontsize`, `-lineheight` y `-fontweight`. */
const textByPrefix = new Map(textStyles.map((s) => [`--${s.name.toLowerCase().replace(/[\s/]+/g, '-')}`, s]));
const TEXT_PART = /^(--.+)-(fontsize|lineheight|fontweight)$/;

const GROUP_ORDER = ['Color', 'Estilos de texto', 'Espaciado', 'Radios', 'Anchos de borde', 'Efectos', 'Otros'];
const collectionGroup: Record<string, string> = {
  'Colores primitivos': 'Color',
  'Colores semanticos': 'Color',
  Spacing: 'Espaciado',
  'Border radius': 'Radios',
  'Border width': 'Anchos de borde',
};

const COMMON = 'Común';
const DEFAULT_STATE = 'Default';
const STATE_ORDER = [DEFAULT_STATE, 'Hover', 'Active', 'Focus', 'Disabled'];
const pseudoLabel: Record<string, string> = {
  hover: 'Hover',
  active: 'Active',
  focus: 'Focus',
  'focus-visible': 'Focus',
  'focus-within': 'Focus',
  disabled: 'Disabled',
};

const stripComments = (code: string) => code.replace(/\/\*[\s\S]*?\*\//g, '');

/** `size-l` → «Size L», `on-dark` → «On dark»: las letras sueltas (tallas) van en mayúscula. */
const modifierLabel = (modifier: string) => {
  const words = modifier.split('-').map((w) => (w.length === 1 ? w.toUpperCase() : w));
  const text = words.join(' ');
  return text.charAt(0).toUpperCase() + text.slice(1);
};

type Usage = { cssVar: string; section: string; state: string };

/** `focus-ring` → «Focus ring». */
const elementLabel = (element: string) => {
  const text = element.replace(/-/g, ' ');
  return text.charAt(0).toUpperCase() + text.slice(1);
};

/** Una clase BEM: `button--primary` (bloque + modificador), `map-seats__seat--rate-b` (elemento + modificador). */
const parseClass = (name: string) => {
  const match = name.match(/^[a-z0-9-]+?(?:__([a-z0-9]+(?:-[a-z0-9]+)*))?(?:--([a-z0-9-]+))?$/);
  return { element: match?.[1], modifier: match?.[2] };
};

/** Elementos que tienen modificadores en el CSS (`__seat--rate-b`): su regla base también es una variante. */
function elementsWithModifiers(css: string): Set<string> {
  const found = new Set<string>();
  for (const [, element] of css.matchAll(/\.[a-z0-9-]+?__([a-z0-9]+(?:-[a-z0-9]+)*)--[a-z0-9-]+/g)) found.add(element);
  return found;
}

/**
 * Sección y estado de un selector, p. ej. `.button--secondary.button--on-dark:hover:not(:disabled)`.
 * Los modificadores de un elemento llevan el nombre del elemento («Seat · Rate B»), y la regla base de un
 * elemento con modificadores se llama como el elemento («Seat»): no es «Común» porque es una variante más.
 */
function describeSelector(selector: string, withModifiers: Set<string>): { section: string; state: string } {
  const clean = selector.replace(/:not\([^)]*\)/g, '');
  const labels: string[] = [];
  for (const [, name] of clean.matchAll(/\.([\w-]+)/g)) {
    const { element, modifier } = parseClass(name);
    if (!modifier) continue;
    labels.push(element ? `${elementLabel(element)} · ${modifierLabel(modifier)}` : modifierLabel(modifier));
  }
  // El elemento al que se aplica la regla es el de la última parte del selector
  const target = clean.trim().split(/[\s>+~]+/).pop() ?? '';
  const targetElement = target.match(/\.[a-z0-9-]+?__([a-z0-9]+(?:-[a-z0-9]+)*)(?![a-z0-9-])/)?.[1];
  const pseudo = clean.match(/:(hover|active|focus-visible|focus-within|focus|disabled)\b/);
  const attribute = clean.match(/\[([\w-]+)(?:="?([^"\]]*)"?)?\]/);
  const section = labels.length
    ? [...new Set(labels)].join(' · ')
    : targetElement && withModifiers.has(targetElement)
      ? elementLabel(targetElement)
      : COMMON;
  return {
    section,
    state: pseudo ? pseudoLabel[pseudo[1]] : attribute ? (attribute[2] ? `${attribute[1]}=${attribute[2]}` : attribute[1]) : DEFAULT_STATE,
  };
}

/** Cada `var(--token)` de los archivos del componente, con la sección y el estado de su regla. */
function usagesOf(component: string, sources: ComponentSources): Usage[] {
  const usages: Usage[] = [];
  for (const [path, code] of Object.entries(sources)) {
    const match = path.match(/components\/([^/]+)\/([^/]+)$/);
    if (!match || match[1] !== component) continue;
    if (match[2].endsWith('.tsx')) {
      for (const [, cssVar] of code.matchAll(/var\(\s*(--[a-z0-9-]+)/g)) {
        usages.push({ cssVar, section: COMMON, state: DEFAULT_STATE });
      }
      continue;
    }
    const css = stripComments(code);
    const withModifiers = elementsWithModifiers(css);
    for (const [, selectors, body] of css.matchAll(/([^{}]+)\{([^{}]*)\}/g)) {
      const vars = [...body.matchAll(/var\(\s*(--[a-z0-9-]+)/g)].map((m) => m[1]);
      if (!vars.length) continue;
      for (const selector of selectors.split(',')) {
        const { section, state } = describeSelector(selector, withModifiers);
        for (const cssVar of vars) usages.push({ cssVar, section, state });
      }
    }
  }
  return usages;
}

/** Convierte una variable CSS en el token que muestra la pestaña, o `undefined` si no es un token. */
function resolve(cssVar: string): { group: string; token: Omit<UsedToken, 'states'> } | undefined {
  const textPart = cssVar.match(TEXT_PART);
  const text = textPart && textByPrefix.get(textPart[1]);
  if (text && textPart) {
    return {
      group: 'Estilos de texto',
      token: {
        name: text.name,
        cssVar: textPart[1],
        cssVars: ['fontsize', 'lineheight', 'fontweight'].map((part) => `${textPart[1]}-${part}`),
        value: `${text.figma.fontStyle} ${text.figma.fontSize}/${text.figma.lineHeight}`,
        alias: null,
        kind: 'other',
      },
    };
  }
  const token = byCssVar.get(cssVar);
  if (token) {
    return {
      group: collectionGroup[token.collection] ?? 'Otros',
      token: {
        // Variables sueltas (`8`, `LG`) se muestran con su colección: «Spacing / 8»
        name: token.name.includes('/') ? token.name : `${token.collection}/${token.name}`,
        cssVar,
        cssVars: [cssVar],
        value: token.value,
        alias: token.alias,
        kind: token.type === 'COLOR' ? 'color' : token.type === 'FLOAT' ? 'size' : 'other',
      },
    };
  }
  const effect = effectByVar.get(cssVar);
  if (effect) {
    return { group: 'Efectos', token: { name: effect.name, cssVar, cssVars: [cssVar], value: effect.css, alias: null, kind: 'other' } };
  }
  return undefined;
}

const stateRank = (state: string) => {
  const i = STATE_ORDER.indexOf(state);
  return i === -1 ? STATE_ORDER.length : i;
};

export function tokensOfComponent(component: string, sources: ComponentSources): TokenSection[] {
  // sección → grupo → variable → token con sus estados
  const sections = new Map<string, Map<string, Map<string, UsedToken>>>();
  for (const { cssVar, section, state } of usagesOf(component, sources)) {
    const found = resolve(cssVar);
    if (!found) continue;
    if (!sections.has(section)) sections.set(section, new Map());
    const groups = sections.get(section)!;
    if (!groups.has(found.group)) groups.set(found.group, new Map());
    const items = groups.get(found.group)!;
    const item = items.get(found.token.cssVar) ?? { ...found.token, states: [] };
    if (!item.states.includes(state)) item.states.push(state);
    items.set(found.token.cssVar, item);
  }

  const order = [...sections.keys()];
  // «Común» primero; el resto, en el orden en que aparece en el CSS
  order.sort((a, b) => Number(b === COMMON) - Number(a === COMMON));
  return order.map((title) => {
    const groups = sections.get(title)!;
    const result: TokenGroup[] = GROUP_ORDER.filter((g) => groups.has(g)).map((g) => ({
      title: g,
      items: [...groups.get(g)!.values()]
        .map((item) => ({ ...item, states: [...item.states].sort((a, b) => stateRank(a) - stateRank(b)) }))
        .sort((a, b) => a.name.localeCompare(b.name, 'en', { numeric: true })),
    }));
    return { title, groups: result };
  });
}
