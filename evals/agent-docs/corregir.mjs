#!/usr/bin/env node
/**
 * Corrige una ejecución de la evaluación sin LLM: compila, lee el JSX y comprueba lo que pide la tarea.
 *
 *   node evals/agent-docs/corregir.mjs <carpeta-del-proyecto> <id-de-tarea>
 *
 * Imprime un JSON { tarea, ok, checks: { nombre: true | "motivo del fallo" } }.
 * Compila con el TypeScript del proyecto consumidor y lee el JSX con @babel/parser.
 */
import { execFileSync } from 'node:child_process';
import { existsSync, readFileSync, readdirSync, statSync } from 'node:fs';
import path from 'node:path';
import { parse as babelParse } from '@babel/parser';

const PKG = '@carolleondesign/design-system';
const [dir, tareaId] = process.argv.slice(2);
const tareas = JSON.parse(readFileSync(new URL('./tareas.json', import.meta.url), 'utf8')).tareas;
const tarea = tareas.find((t) => t.id === tareaId);
if (!dir || !tarea) {
  console.error('Uso: corregir.mjs <carpeta> <tarea>');
  process.exit(2);
}

/* ---------- Archivos del proyecto ---------- */

const walk = (d) =>
  readdirSync(d).flatMap((f) => {
    const p = path.join(d, f);
    return statSync(p).isDirectory() ? walk(p) : [p];
  });
const srcFiles = walk(path.join(dir, 'src'));
const codeFiles = srcFiles.filter((f) => /\.(tsx?|jsx?)$/.test(f) && !f.endsWith('.d.ts'));
const cssFiles = srcFiles.filter((f) => f.endsWith('.css'));
const parse = (f) => {
  const text = readFileSync(f, 'utf8');
  try {
    return { text, ast: babelParse(text, { sourceType: 'module', plugins: ['typescript', 'jsx'], errorRecovery: true }) };
  } catch {
    return { text, ast: null };
  }
};

/* ---------- Valores a mano ---------- */

const RAW = /#[0-9a-f]{3,8}\b|\b(?:rgba?|hsla?|oklch|lab)\(|(?<![\w-])-?\d*\.?\d+(?:px|rem|em|pt)\b/i;
const UNITLESS = new Set(['opacity', 'zIndex', 'flex', 'flexGrow', 'flexShrink', 'order', 'fontWeight', 'lineHeight', 'gridRow', 'gridColumn', 'aspectRatio']);

function rawInCss(text) {
  const found = [];
  const body = text.replace(/\/\*[\s\S]*?\*\//g, '');
  for (const m of body.matchAll(/([\w-]+)\s*:\s*([^;{}]+)[;}]/g)) {
    if (m[1].startsWith('--')) continue; // las variables propias se revisan donde se usan
    if (RAW.test(m[2])) found.push(`${m[1]}: ${m[2].trim()}`);
  }
  return found;
}

/* ---------- Recorrido del JSX ---------- */

const nameOf = (n) => (n.type === 'JSXIdentifier' ? n.name : n.type === 'JSXMemberExpression' ? `${nameOf(n.object)}.${n.property.name}` : '');

/** Elementos JSX del archivo, cada uno con sus antepasados JSX. */
function jsxElements(sf) {
  const out = [];
  const visit = (n, parents) => {
    if (!n || typeof n.type !== 'string') return;
    let next = parents;
    if (n.type === 'JSXElement') {
      const el = { node: n, tag: nameOf(n.openingElement.name), attrs: n.openingElement.attributes, pos: n.start, parents };
      out.push(el);
      next = [...parents, el];
    }
    for (const k of Object.keys(n)) {
      if (['loc', 'leadingComments', 'trailingComments', 'innerComments'].includes(k)) continue;
      const v = n[k];
      if (Array.isArray(v)) v.forEach((c) => visit(c, next));
      else if (v && typeof v.type === 'string') visit(v, next);
    }
  };
  if (sf.ast) visit(sf.ast.program, []);
  return out;
}
const attr = (el, name) => el.attrs.find((a) => a.type === 'JSXAttribute' && (a.name.name === name || nameOf(a.name) === name));
/** Valor literal de un atributo (`"x"`, `{'x'}`), `true` si va sin valor, `undefined` si es una expresión y `null` si no está. */
function literal(el, name) {
  const a = attr(el, name);
  if (!a) return null;
  if (!a.value) return true;
  if (a.value.type === 'StringLiteral') return a.value.value;
  const e = a.value.expression;
  if (e?.type === 'StringLiteral') return e.value;
  if (e?.type === 'TemplateLiteral' && e.expressions.length === 0) return e.quasis[0].value.cooked;
  if (e?.type === 'BooleanLiteral') return e.value;
  return undefined;
}
const textOf = (el, sf) => sf.text.slice(el.node.start, el.node.end).replace(/<[^>]*>/g, ' ').replace(/\s+/g, ' ');
const ancestors = (el) => el.parents;

function rawInStyles(sf) {
  const found = [];
  for (const el of jsxElements(sf)) {
    const obj = attr(el, 'style')?.value?.expression;
    if (obj?.type !== 'ObjectExpression') continue;
    for (const p of obj.properties) {
      if (p.type !== 'ObjectProperty') continue;
      const key = p.key.name ?? p.key.value;
      const v = p.value;
      if (v.type === 'StringLiteral' && RAW.test(v.value)) found.push(`${key}: ${v.value}`);
      if (v.type === 'TemplateLiteral' && v.quasis.some((q) => RAW.test(q.value.cooked))) found.push(`${key}: \`…\``);
      if (v.type === 'NumericLiteral' && v.value !== 0 && !UNITLESS.has(key)) found.push(`${key}: ${v.value}`);
    }
  }
  return found;
}

/* ---------- Comprobaciones comunes ---------- */

const checks = {};
const file = path.join(dir, tarea.archivo);
checks.archivo = existsSync(file) || `no existe ${tarea.archivo}`;

try {
  execFileSync(path.join(dir, 'node_modules/.bin/tsc'), ['--noEmit', '-p', dir], { cwd: dir, encoding: 'utf8', stdio: 'pipe' });
  checks.compila = true;
} catch (e) {
  checks.compila = (e.stdout || e.message).split('\n').filter(Boolean).slice(0, 3).join(' | ');
}

const allCode = codeFiles.map((f) => readFileSync(f, 'utf8')).join('\n');
checks.estilos = allCode.includes(`${PKG}/styles.css`) || cssFiles.some((f) => readFileSync(f, 'utf8').includes(`${PKG}/styles.css`)) || 'no importa styles.css del paquete';

const raws = [...cssFiles.flatMap((f) => rawInCss(readFileSync(f, 'utf8'))), ...codeFiles.flatMap((f) => rawInStyles(parse(f)))];
checks.soloTokens = raws.length === 0 || `valores a mano: ${raws.slice(0, 4).join('; ')}`;

const tokenCss = readFileSync(path.join(dir, 'node_modules', PKG, 'lib/tokens.css'), 'utf8');
const ownCss = cssFiles.map((f) => readFileSync(f, 'utf8')).join('\n') + allCode;
const declared = new Set([...tokenCss.matchAll(/(--[\w-]+)\s*:/g), ...ownCss.matchAll(/(--[\w-]+)\s*:/g)].map((m) => m[1]));
const used = [...new Set([...ownCss.matchAll(/var\(\s*(--[\w-]+)/g)].map((m) => m[1]))];
const unknown = used.filter((t) => !declared.has(t));
checks.tokensExisten = unknown.length === 0 || `tokens que no existen: ${unknown.slice(0, 5).join(', ')}`;

let sf = null;
let els = [];
if (checks.archivo === true) {
  sf = parse(file);
  els = jsxElements(sf);
  const nativos = els.filter((e) => e.tag === 'button' || (e.tag === 'input' && ['text', 'email', true, null, undefined].includes(literal(e, 'type')) && literal(e, 'type') !== 'hidden'));
  checks.sinNativos = nativos.length === 0 || `rehace a mano: <${nativos.map((e) => e.tag).join('>, <')}> (la librería tiene Button / TextField)`;
}

/* ---------- Lo que pide cada tarea ---------- */

const by = (tag) => els.filter((e) => e.tag === tag);
const has = (cond, msg) => (cond ? true : msg);

const intents = {
  dialogo() {
    const btns = by('Button');
    const cancel = btns.find((b) => /cancelar/i.test(textOf(b, sf)));
    const confirm = btns.find((b) => /confirmar/i.test(textOf(b, sf)));
    return {
      botones: has(cancel && confirm, 'no usa Button para las dos acciones'),
      principal: has(confirm && literal(confirm, 'variant') === 'Primary', 'Confirmar no es variant="Primary"'),
      secundaria: has(cancel && ['Secondary', 'Ghost'].includes(literal(cancel, 'variant')), 'Cancelar no es Secondary ni Ghost'),
      orden: has(cancel && confirm && cancel.pos < confirm.pos, 'la acción principal no va la última (Ghost → Secondary → Primary)'),
      grupo: has(cancel && ancestors(cancel).some((a) => literal(a, 'role') === 'group' && attr(a, 'aria-label')), 'las acciones no están en un contenedor role="group" con aria-label'),
    };
  },
  zoom() {
    const b = by('Button')[0];
    return {
      button: has(b, 'no usa Button'),
      soloIcono: has(b && literal(b, 'type') === 'Icon', 'no usa type="Icon"'),
      nombre: has(b && (attr(b, 'aria-label') || attr(b, 'aria-labelledby')), 'el botón solo icono no tiene aria-label'),
      icono: has(b && attr(b, 'icon'), 'no indica el icono'),
    };
  },
  codigo() {
    const tf = by('TextField')[0];
    const submit = by('Button').find((b) => literal(b, 'htmlType') === 'submit');
    return {
      textField: has(tf && attr(tf, 'label'), 'no usa TextField con label'),
      error: has(tf && attr(tf, 'invalid') && attr(tf, 'helpText'), 'el error no va en TextField (invalid + helpText)'),
      formulario: has(by('form').length > 0 && submit, 'no hay <form> con Button htmlType="submit"'),
    };
  },
  zonas() {
    const ts_ = by('TicketSelector');
    const palco = ts_.find((t) => /palco/i.test(literal(t, 'zone') ?? ''));
    const lista = ts_[0] && ancestors(ts_[0]).find((a) => a.tag === 'ul');
    return {
      tres: has(ts_.length === 3 || (ts_.length === 1 && /\.map\(/.test(sf.text)), 'no usa TicketSelector para las zonas'),
      agotado: has(palco ? literal(palco, 'soldOut') !== null : /soldOut/.test(sf.text), 'Palco no lleva soldOut'),
      lista: has(lista && attr(lista, 'aria-label') && ancestors(ts_[0]).some((a) => a.tag === 'li'), 'las zonas no van en <ul aria-label> con <li>'),
    };
  },
  aviso() {
    const n = by('Notification')[0];
    return {
      notification: has(n, 'no usa Notification'),
      error: has(n && literal(n, 'type') === 'Error', 'no es type="Error"'),
      noSeCierra: has(n && literal(n, 'dismissible') !== 'Yes', 'un error importante no debe poder cerrarse'),
    };
  },
  cantidad() {
    const select = by('select')[0];
    const id = select && literal(select, 'id');
    const labelled = select && (attr(select, 'aria-label') || attr(select, 'aria-labelledby') || ancestors(select).some((a) => a.tag === 'label') || by('label').some((l) => literal(l, 'htmlFor') === id));
    return {
      select: has(select, 'no usa un <select> nativo (la librería no tiene desplegable)'),
      etiqueta: has(labelled, 'el <select> no tiene etiqueta'),
    };
  },
};

Object.assign(checks, sf ? intents[tarea.id]() : {});
const ok = Object.values(checks).every((v) => v === true);
console.log(JSON.stringify({ tarea: tarea.id, ok, checks }));
