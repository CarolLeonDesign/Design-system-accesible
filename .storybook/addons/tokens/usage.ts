import { effectStyles, textStyles, tokens } from '../../../src/tokens/tokens';
import type { TokenGroup, UsedToken } from './constants';

/**
 * Lee el CSS y el TSX de cada componente (src/components/<Nombre>/) y saca los `var(--token)` que usa.
 * Se ignoran las historias, la documentación y los tests: solo cuenta lo que se publica.
 */
const sources = import.meta.glob<string>(
  ['../../../src/components/*/*.css', '../../../src/components/*/*.tsx', '!**/*.stories.*', '!**/*.docs.*'],
  { query: '?raw', import: 'default', eager: true },
);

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

const stripComments = (code: string) => code.replace(/\/\*[\s\S]*?\*\//g, '');

/** Variables `--x` usadas por cada archivo del componente. */
function varsByFile(component: string): Map<string, Set<string>> {
  const found = new Map<string, Set<string>>();
  for (const [path, code] of Object.entries(sources)) {
    const match = path.match(/components\/([^/]+)\/([^/]+)$/);
    if (!match || match[1] !== component) continue;
    for (const [, cssVar] of stripComments(code).matchAll(/var\(\s*(--[a-z0-9-]+)/g)) {
      if (!found.has(cssVar)) found.set(cssVar, new Set());
      found.get(cssVar)!.add(match[2]);
    }
  }
  return found;
}

export function tokensOfComponent(component: string): TokenGroup[] {
  const groups = new Map<string, Map<string, UsedToken>>();
  const add = (group: string, item: UsedToken) => {
    if (!groups.has(group)) groups.set(group, new Map());
    const items = groups.get(group)!;
    const previous = items.get(item.cssVar);
    if (previous) previous.files = [...new Set([...previous.files, ...item.files])];
    else items.set(item.cssVar, item);
  };

  for (const [cssVar, fileSet] of varsByFile(component)) {
    const files = [...fileSet].sort();
    const token = byCssVar.get(cssVar);
    const effect = effectByVar.get(cssVar);
    const textPart = cssVar.match(TEXT_PART);
    const text = textPart && textByPrefix.get(textPart[1]);
    if (token) {
      add(collectionGroup[token.collection] ?? 'Otros', {
        // Variables sueltas (`8`, `LG`) se muestran con su colección: «Spacing / 8»
        name: token.name.includes('/') ? token.name : `${token.collection}/${token.name}`,
        cssVar,
        value: token.value,
        alias: token.alias,
        kind: token.type === 'COLOR' ? 'color' : token.type === 'FLOAT' ? 'size' : 'other',
        files,
      });
    } else if (effect) {
      add('Efectos', { name: effect.name, cssVar, value: effect.css, alias: null, kind: 'other', files });
    } else if (text && textPart) {
      const prefix = textPart[1];
      add('Estilos de texto', {
        name: text.name,
        cssVar: prefix,
        value: `${text.figma.fontStyle} ${text.figma.fontSize}/${text.figma.lineHeight}`,
        alias: null,
        kind: 'other',
        files,
      });
    }
  }

  return GROUP_ORDER.filter((title) => groups.has(title)).map((title) => ({
    title,
    items: [...groups.get(title)!.values()].sort((a, b) => a.name.localeCompare(b.name, 'en', { numeric: true })),
  }));
}
