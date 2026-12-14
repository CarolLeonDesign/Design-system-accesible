#!/usr/bin/env node
/**
 * Comprueba que no hay colores ni medidas escritos a mano: solo tokens (var(--…)).
 *
 *   node scripts/check-tokens.mjs                 todos los ficheros del sistema
 *   node scripts/check-tokens.mjs <ficheros…>     solo esos ficheros
 *   node scripts/check-tokens.mjs --changed       los ficheros con cambios en git
 *   node scripts/check-tokens.mjs --hook          hook de Claude Code (lee el JSON de stdin)
 *
 * - CSS: Stylelint con stylelint.config.mjs.
 * - TS/TSX/JS/JSX/MDX: los objetos `style={{…}}` y `…: CSSProperties = {…}` se pasan a CSS
 *   y se revisan con las mismas reglas de Stylelint. Además, ningún texto entre comillas
 *   puede ser un color (`'#fff'`, `"rgb(…)"`).
 *
 * Quedan fuera los archivos generados (src/tokens/*), que son los únicos del sistema con valores
 * en crudo, y el estilo de la propia herramienta Storybook (.storybook/theme.ts y docs.css),
 * cuyos colores no son del sistema de diseño ni existen en Figma.
 * Los comentarios `stylelint-disable` no sirven: la regla no tiene excepciones.
 */
import { execFileSync } from 'node:child_process';
import { existsSync, readFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import stylelint from 'stylelint';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const CONFIG_FILE = path.join(ROOT, 'stylelint.config.mjs');
const SCOPE = /^(src|\.storybook)\//;
const EXCLUDED = /^(src\/tokens\/|\.storybook\/(theme\.ts|docs\.css)$)/;
const CSS_EXT = /\.css$/;
const CODE_EXT = /\.(tsx?|jsx?|mjs|mdx)$/;

/* ---------------- Qué ficheros mirar ---------------- */

const toRel = (f) => path.relative(ROOT, path.resolve(ROOT, f)).split(path.sep).join('/');
const inScope = (rel) => SCOPE.test(rel) && !EXCLUDED.test(rel) && (CSS_EXT.test(rel) || CODE_EXT.test(rel));
const git = (...args) => execFileSync('git', args, { cwd: ROOT, encoding: 'utf8' }).split('\n').filter(Boolean);

function allFiles() {
  return git('ls-files', '--cached', '--others', '--exclude-standard', 'src', '.storybook');
}
function changedFiles() {
  return [...git('diff', '--name-only', 'HEAD'), ...git('ls-files', '--others', '--exclude-standard')];
}
async function hookFiles() {
  let raw = '';
  for await (const chunk of process.stdin) raw += chunk;
  const input = raw ? JSON.parse(raw) : {};
  const file = input.tool_input?.file_path ?? input.tool_input?.notebook_path;
  // Bash puede escribir ficheros con sed, heredocs…: se revisa todo lo que ha cambiado
  return file ? [file] : changedFiles();
}

/* ---------------- Objetos de estilo en código ---------------- */

const kebab = (key) => (key.startsWith('--') ? key : key.replace(/[A-Z]/g, (c) => '-' + c.toLowerCase()).replace(/^ms-/, '-ms-'));
/** Propiedades que React no convierte a px cuando reciben un número. */
const UNITLESS = new Set([
  'opacity', 'zIndex', 'flex', 'flexGrow', 'flexShrink', 'order', 'fontWeight', 'zoom',
  'gridRow', 'gridColumn', 'gridRowStart', 'gridRowEnd', 'gridColumnStart', 'gridColumnEnd',
  'aspectRatio', 'animationIterationCount', 'columnCount', 'tabSize', 'orphans', 'widows',
]);

const clean = (text) => text.replace(/\s*\((?:scale-unlimited\/)?[\w-]+\)$/, '');
const lineAt = (text, index) => text.slice(0, index).split('\n').length;

/** Desde `open` (una `{`), devuelve el índice de la `}` que la cierra, saltando cadenas. */
function matchBrace(text, open) {
  let depth = 0;
  for (let i = open; i < text.length; i++) {
    const c = text[i];
    if (c === '"' || c === "'" || c === '`') {
      for (i++; i < text.length && text[i] !== c; i++) if (text[i] === '\\') i++;
    } else if (c === '{' || c === '(' || c === '[') depth++;
    else if (c === '}' || c === ')' || c === ']') { if (--depth === 0) return i; }
  }
  return -1;
}

/** Parte el cuerpo de un objeto en sus entradas de primer nivel, con su posición. */
function splitEntries(body, offset) {
  const entries = [];
  let depth = 0, start = 0;
  for (let i = 0; i <= body.length; i++) {
    const c = body[i];
    if (c === '"' || c === "'" || c === '`') {
      for (i++; i < body.length && body[i] !== c; i++) if (body[i] === '\\') i++;
    } else if (c === '{' || c === '(' || c === '[') depth++;
    else if (c === '}' || c === ')' || c === ']') depth--;
    else if ((c === ',' && depth === 0) || i === body.length) {
      const raw = body.slice(start, i);
      if (raw.trim()) entries.push({ raw, index: offset + start + (raw.length - raw.trimStart().length) });
      start = i + 1;
    }
  }
  return entries;
}

/**
 * Convierte un valor de JS a texto CSS, o null si es una expresión que no se puede saber.
 * `dynamic`: plantilla con `${…}`, un valor calculado a partir de datos (p. ej. la posición
 * de un asiento en %). No puede ser un token, pero tampoco puede llevar unidades ni colores
 * escritos a mano: `${n}px` o `rgb(${r}…)` siguen fallando.
 */
function cssValue(key, expr) {
  const v = expr.trim().replace(/\s+as\s+const$/, '');
  let m;
  if ((m = v.match(/^'((?:[^'\\]|\\.)*)'$/s)) || (m = v.match(/^"((?:[^"\\]|\\.)*)"$/s))) return { css: m[1] };
  if ((m = v.match(/^`((?:[^`\\]|\\.)*)`$/s))) {
    const dynamic = /\$\{/.test(m[1]);
    return { css: m[1].replace(/\$\{[^}]*\}/g, dynamic ? '1' : ''), dynamic };
  }
  if ((m = v.match(/^-?(\d+\.?\d*|\.\d+)$/))) {
    if (Number(v) === 0) return { css: '0' };
    return { css: UNITLESS.has(key) ? v : `${v}px` }; // React añade px a los números
  }
  return null;
}

/** Busca los objetos de estilo y los convierte en un CSS que Stylelint pueda revisar. */
function styleObjectsToCss(text) {
  const decls = []; // { line, css }
  const starts = /style=\{\s*\{|CSSProperties\s*=\s*\{/g;
  let m;
  while ((m = starts.exec(text))) {
    const open = m.index + m[0].length - 1;
    const close = matchBrace(text, open);
    if (close < 0) continue;
    for (const { raw, index } of splitEntries(text.slice(open + 1, close), open + 1)) {
      const kv = raw.match(/^\s*(?:'([^']+)'|"([^"]+)"|([A-Za-z_$][\w$]*))\s*:\s*([\s\S]+)$/);
      if (!kv) continue; // spread (`...x`) u otra cosa
      const key = kv[1] ?? kv[2] ?? kv[3];
      const value = cssValue(key, kv[4]);
      if (value !== null) decls.push({ line: lineAt(text, index), css: `${kebab(key)}: ${value.css.replace(/\n/g, ' ')};`, dynamic: !!value.dynamic });
    }
  }
  return decls;
}

const BASE_CONFIG = (await import(pathToFileURL(CONFIG_FILE).href)).default;
/** Para valores calculados: mismas reglas, salvo la que exige var(--…). */
const DYNAMIC_CONFIG = { ...BASE_CONFIG, rules: { ...BASE_CONFIG.rules, 'scale-unlimited/declaration-strict-value': null } };

const COLOR_STRING = /(['"`])\s*(#(?:[0-9a-fA-F]{3,4}|[0-9a-fA-F]{6}|[0-9a-fA-F]{8})|(?:rgba?|hsla?|hwb|lab|lch|oklab|oklch|color-mix|color)\([^'"`]*\))\s*\1/g;

/* ---------------- Comprobación ---------------- */

async function lintCss(files) {
  if (!files.length) return [];
  const { results } = await stylelint.lint({ files: files.map((f) => path.join(ROOT, f)), configFile: CONFIG_FILE, ignoreDisables: true, cwd: ROOT });
  return results.flatMap((r) => r.warnings.map((w) => ({ file: toRel(r.source), line: w.line, column: w.column, text: clean(w.text) })));
}

async function lintCode(file) {
  const text = readFileSync(path.join(ROOT, file), 'utf8');
  const problems = [];

  for (const m of text.matchAll(COLOR_STRING)) {
    problems.push({ file, line: lineAt(text, m.index), text: `Color escrito a mano (${m[2]}). Usa el token de src/tokens/tokens.css: var(--…)` });
  }

  const all = styleObjectsToCss(text);
  for (const [decls, config] of [[all.filter((d) => !d.dynamic), BASE_CONFIG], [all.filter((d) => d.dynamic), DYNAMIC_CONFIG]]) {
    if (!decls.length) continue;
    const code = '.style {\n' + decls.map((d) => '  ' + d.css).join('\n') + '\n}\n';
    const { results } = await stylelint.lint({ code, config, configBasedir: ROOT, ignoreDisables: true, cwd: ROOT });
    for (const w of results[0].warnings) {
      const d = decls[w.line - 2];
      problems.push({ file, line: d?.line ?? 0, text: `${clean(w.text)}  → ${d?.css ?? ''}` });
    }
  }
  return problems;
}

async function check(files) {
  const rel = [...new Set(files.map(toRel))].filter((f) => inScope(f) && existsSync(path.join(ROOT, f)));
  const problems = [
    ...(await lintCss(rel.filter((f) => CSS_EXT.test(f)))),
    ...(await Promise.all(rel.filter((f) => CODE_EXT.test(f)).map(lintCode))).flat(),
  ];
  return problems
    .sort((a, b) => a.file.localeCompare(b.file) || a.line - b.line || (a.column ?? 0) - (b.column ?? 0))
    .map((p) => `${p.file}:${p.line}${p.column ? ':' + p.column : ''}  ${p.text}`);
}

const args = process.argv.slice(2);
const hook = args.includes('--hook');
const files = hook ? await hookFiles() : args.includes('--changed') ? changedFiles() : args.length ? args : allFiles();
const problems = await check(files);

if (problems.length) {
  const message = [
    'Hay colores o medidas escritos a mano. En este sistema solo se usan tokens de Figma (var(--…)), definidos en src/tokens/tokens.css.',
    ...problems,
    'Cambia cada valor por su token. Si no existe el token que necesitas, no inventes un valor: pregunta, porque el token se crea en Figma.',
  ].join('\n');
  console.error(message);
  // Código 2: Claude Code bloquea y le devuelve el mensaje al agente para que lo corrija
  process.exit(hook ? 2 : 1);
}
if (!hook) console.log(`Tokens OK: ningún color ni medida a mano (${files.length ? 'ficheros revisados' : 'nada que revisar'}).`);
