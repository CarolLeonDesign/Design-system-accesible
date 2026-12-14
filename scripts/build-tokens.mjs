#!/usr/bin/env node
/**
 * Genera los tokens del sistema a partir de la exportación de Figma.
 *
 *   tokens/figma-variables.json  →  src/tokens/tokens.css
 *                                →  src/tokens/tokens.ts
 *
 * Reglas de nombres (ver AGENTS.md):
 * - Ruta de Figma en minúsculas, cambiando "/" y espacios por "-".
 * - Las colecciones de nombres sueltos (Spacing, Border radius, Border width)
 *   llevan delante el nombre de la colección.
 * - Los alias de Figma se mantienen como var(--otro-token).
 *
 * Uso: npm run tokens
 */
import { readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, resolve } from 'node:path';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const source = JSON.parse(readFileSync(resolve(root, 'tokens/figma-variables.json'), 'utf8'));

const REM_BASE = 16;
/** Colecciones cuyos nombres no dicen qué son: se prefijan con la colección. */
const PREFIXED_COLLECTIONS = new Set(['Spacing', 'Border radius', 'Border width']);
/** Colecciones cuyas medidas van en rem (escalan con el tamaño de fuente del navegador). */
const REM_COLLECTIONS = new Set(['Spacing', 'Texto primitivos']);
/** Orden de salida: primero primitivos, después semánticos y medidas. */
const COLLECTION_ORDER = [
  'Colores primitivos',
  'Colores semanticos',
  'Texto primitivos',
  'Texto semanticos',
  'Spacing',
  'Border radius',
  'Border width',
];
const FONT_WEIGHTS = { Regular: 400, Bold: 700, ExtraBold: 800, BoldItalic: 700 };
const FONT_FALLBACK = "system-ui, -apple-system, 'Segoe UI', sans-serif";

const slug = (s) => s.trim().toLowerCase().replace(/[\s/]+/g, '-');

function cssVarName(collection, name) {
  const base = PREFIXED_COLLECTIONS.has(collection) ? `${collection}/${name}` : name;
  return `--${slug(base)}`;
}

const hex2 = (n) => Math.round(n * 255).toString(16).padStart(2, '0').toUpperCase();
function colorToCss({ r, g, b, a = 1 }) {
  if (a === 0) return 'transparent';
  if (a < 1) {
    const c = [r, g, b].map((n) => Math.round(n * 255)).join(', ');
    return `rgba(${c}, ${+a.toFixed(3)})`;
  }
  return `#${hex2(r)}${hex2(g)}${hex2(b)}`;
}

const remOrPx = (collection, n) =>
  REM_COLLECTIONS.has(collection) ? (n === 0 ? '0' : `${+(n / REM_BASE).toFixed(4)}rem`) : `${n}px`;

// ---------------------------------------------------------------------------
// Índice por nombre y comprobación de colisiones
const byName = new Map();
const varNames = new Map();
for (const v of source.variables) {
  byName.set(v.name, v);
  const css = cssVarName(v.collection, v.name);
  if (varNames.has(css)) {
    throw new Error(`Colisión de nombres: "${v.name}" y "${varNames.get(css)}" generan ${css}`);
  }
  varNames.set(css, v.name);
}

function literal(v) {
  const val = v.value;
  if (v.type === 'COLOR') return colorToCss(val);
  if (v.type === 'FLOAT') return remOrPx(v.collection, val);
  if (v.type === 'STRING') {
    if (v.name.startsWith('Font Family/')) return `'${val}', ${FONT_FALLBACK}`;
    if (v.name.startsWith('Font Weight/')) {
      if (!(val in FONT_WEIGHTS)) throw new Error(`Peso de fuente desconocido: ${val}`);
      return String(FONT_WEIGHTS[val]);
    }
    if (v.name.startsWith('Decoration/')) return val.toLowerCase();
    return `'${val}'`;
  }
  throw new Error(`Tipo no soportado: ${v.type} (${v.name})`);
}

/** Devuelve { css, resolved, alias } de una variable. */
function resolveVar(v, seen = new Set()) {
  if (seen.has(v.name)) throw new Error(`Alias circular en ${v.name}`);
  seen.add(v.name);
  const val = v.value;
  if (val && typeof val === 'object' && 'alias' in val) {
    const target = byName.get(val.alias);
    if (!target) throw new Error(`Alias roto: ${v.name} → ${val.alias}`);
    const t = resolveVar(target, seen);
    const targetVar = `var(${cssVarName(target.collection, target.name)})`;
    if (typeof val.opacity === 'number' && val.opacity < 100) {
      // Alias con opacidad (Figma: variable de color "al X %"): se mantiene el token de origen.
      const m = /^#([0-9A-F]{6})$/i.exec(t.resolved);
      if (!m) throw new Error(`Opacidad sobre un color no hexadecimal en ${v.name}: ${t.resolved}`);
      const rgb = [0, 2, 4].map((i) => parseInt(m[1].slice(i, i + 2), 16)).join(', ');
      return {
        css: `color-mix(in srgb, ${targetVar} ${val.opacity}%, transparent)`,
        resolved: `rgba(${rgb}, ${+(val.opacity / 100).toFixed(3)})`,
        alias: target.name,
      };
    }
    return { css: targetVar, resolved: t.resolved, alias: target.name };
  }
  if (val && typeof val === 'object' && 'opacity' in val && val.color) {
    // Color con opacidad aplicada sobre un alias (Figma: "color al X %").
    // La exportación no trae el nombre del color de origen, así que solo se admite opacidad 0.
    if (val.opacity === 0) return { css: 'transparent', resolved: 'transparent', alias: null };
    throw new Error(`Color con opacidad ${val.opacity} en ${v.name}: añade soporte en build-tokens.mjs`);
  }
  const css = literal(v);
  return { css, resolved: css, alias: null };
}

// ---------------------------------------------------------------------------
// Variables
const tokens = [];
for (const collection of COLLECTION_ORDER) {
  for (const v of source.variables.filter((x) => x.collection === collection)) {
    const { css, resolved, alias } = resolveVar(v);
    tokens.push({
      name: v.name,
      collection,
      type: v.type,
      cssVar: cssVarName(collection, v.name),
      css,
      value: resolved,
      px: v.type === 'FLOAT' && typeof v.value === 'number' ? v.value : undefined,
      alias,
      scopes: v.scopes,
      description: v.description || '',
    });
  }
}
const unknown = source.variables.filter((v) => !COLLECTION_ORDER.includes(v.collection));
if (unknown.length) throw new Error(`Colección nueva sin orden asignado: ${unknown[0].collection}`);

// ---------------------------------------------------------------------------
// Estilos de efecto → sombras
const tokenByFigma = new Map(tokens.map((t) => [t.name, t]));
function effectToCss(e) {
  const color = e.boundColor ? `var(${tokenByFigma.get(e.boundColor).cssVar})` : colorToCss(e.color);
  const { x, y } = e.offset;
  return `${x}px ${y}px ${e.radius}px ${e.spread}px ${color}`.replace(/(^|\s)0px/g, '$10');
}
const effectStyles = source.effectStyles.map((s) => {
  // En CSS la primera sombra queda encima: la de menor extensión primero.
  const shadows = s.effects
    .filter((e) => e.type === 'DROP_SHADOW')
    .sort((a, b) => a.spread - b.spread)
    .map(effectToCss);
  return {
    name: s.name,
    cssVar: `--${slug(s.name)}`,
    css: shadows.join(', '),
    description: s.description || '',
  };
});

// ---------------------------------------------------------------------------
// Estilos de texto → referencias a las variables que tienen ligadas
const textStyles = source.textStyles.map((s) => {
  const ref = (key) => {
    const name = s.boundVariables[key];
    return name ? `var(${tokenByFigma.get(name).cssVar})` : undefined;
  };
  return {
    name: s.name,
    fontFamily: ref('fontFamily'),
    fontSize: ref('fontSize'),
    lineHeight: ref('lineHeight'),
    fontWeight: ref('fontStyle'),
    fontStyle: /italic/i.test(s.fontStyle) ? 'italic' : 'normal',
    textDecoration: s.textDecoration === 'UNDERLINE' ? 'underline' : 'none',
    textTransform: s.textCase === 'UPPER' ? 'uppercase' : 'none',
    figma: { fontStyle: s.fontStyle, fontSize: s.fontSize, lineHeight: s.lineHeight.value },
  };
});

// ---------------------------------------------------------------------------
// Salida CSS
const header = `/*
 * ARCHIVO GENERADO: no lo edites a mano.
 * Origen: Figma "${source.source.fileName}" (exportado ${source.source.exportedAt}).
 * Para actualizarlo: vuelve a exportar tokens/figma-variables.json y ejecuta \`npm run tokens\`.
 */`;
let css = `${header}\n:root {\n`;
for (const collection of COLLECTION_ORDER) {
  css += `  /* ${collection} */\n`;
  for (const t of tokens.filter((x) => x.collection === collection)) css += `  ${t.cssVar}: ${t.css};\n`;
  css += '\n';
}
css += '  /* Estilos de efecto */\n';
for (const e of effectStyles) css += `  ${e.cssVar}: ${e.css};\n`;
css += '}\n';
writeFileSync(resolve(root, 'src/tokens/tokens.css'), css);

// Salida TypeScript (la usan los documentos de Storybook)
const ts = `${header}
export interface Token {
  /** Nombre de la variable en Figma */
  name: string;
  /** Colección de Figma */
  collection: string;
  type: 'COLOR' | 'FLOAT' | 'STRING';
  /** Variable CSS */
  cssVar: string;
  /** Valor final, resuelto a través de los alias */
  value: string;
  /** Valor en px tal como está en Figma (solo medidas) */
  px?: number;
  /** Variable de Figma a la que apunta, si es un alias */
  alias: string | null;
  scopes: string[];
  description: string;
}

export interface EffectStyle {
  name: string;
  cssVar: string;
  css: string;
  description: string;
}

export interface TextStyle {
  name: string;
  fontFamily?: string;
  fontSize?: string;
  lineHeight?: string;
  fontWeight?: string;
  fontStyle: 'normal' | 'italic';
  textDecoration: 'none' | 'underline';
  textTransform: 'none' | 'uppercase';
  /** Valores en Figma, en px */
  figma: { fontStyle: string; fontSize: number; lineHeight: number };
}

export const figmaSource = ${JSON.stringify(source.source, null, 2)} as const;

export const tokens: Token[] = ${JSON.stringify(
  tokens.map(({ css: _css, ...t }) => t),
  null,
  2,
)};

export const effectStyles: EffectStyle[] = ${JSON.stringify(effectStyles, null, 2)};

export const textStyles: TextStyle[] = ${JSON.stringify(textStyles, null, 2)};
`;
writeFileSync(resolve(root, 'src/tokens/tokens.ts'), ts);

console.log(
  `Tokens generados: ${tokens.length} variables, ${effectStyles.length} estilos de efecto, ${textStyles.length} estilos de texto.`,
);
