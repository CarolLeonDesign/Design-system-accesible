/**
 * `npx weaaare-ds check`: comprueba el código de un proyecto que usa la librería, sin LLM.
 *
 * Las reglas no se escriben aquí: vienen en lib/docs/rules.json, que genera
 * scripts/build-agent-docs.mjs con la documentación (tipos de las props, alias del JSDoc,
 * contratos de accesibilidad y tokens). Este archivo solo sabe aplicarlas.
 *
 * Se empaqueta con @babel/parser dentro en lib/cli/check.mjs (npm run build:lib), para que
 * el proyecto que instala la librería no tenga que instalar nada más.
 *
 * Errores (la tarea no está terminada):
 *   - colores o medidas escritos a mano en CSS o en `style={{…}}`
 *   - `var(--x)` que no existe ni en la librería ni en el proyecto
 *   - un import de la librería que no existe (con su alias, si lo tiene: Input → TextField)
 *   - un valor de prop que no existe (`variant="secondary"`)
 *   - un atributo obligatorio que falta (`type="Icon"` sin `aria-label`, según el contrato a11y)
 *   - componentes de la librería sin importar `styles.css`
 * Avisos:
 *   - un control nativo hecho a mano (`<button>`, `<input>`) que la librería ya tiene
 *   - un token primitivo donde va uno semántico
 *   - el bloque de AGENTS.md es de otra versión
 */
import { existsSync, readFileSync, readdirSync, statSync } from 'node:fs';
import path from 'node:path';
import { parse } from '@babel/parser';

const CODE = /\.(tsx|jsx|ts|js|mjs|cjs)$/;
const SKIP_DIRS = new Set(['node_modules', 'dist', 'build', 'lib', 'coverage', 'storybook-static', '.git', '.next', '.vite']);
/** Color o medida escritos a mano. */
const RAW = /#[0-9a-f]{3,8}\b|\b(?:rgba?|hsla?|hwb|oklch|oklab|lab|lch|color)\(|(?<![\w-])-?\d*\.?\d+(?:px|rem|em|pt)\b/i;
/** Propiedades a las que React no añade px cuando reciben un número. */
const UNITLESS = new Set([
  'opacity', 'zIndex', 'flex', 'flexGrow', 'flexShrink', 'order', 'fontWeight', 'lineHeight', 'zoom',
  'gridRow', 'gridColumn', 'gridRowStart', 'gridRowEnd', 'gridColumnStart', 'gridColumnEnd', 'aspectRatio',
]);
const TEXT_INPUTS = new Set([undefined, 'text', 'email', 'tel', 'search', 'password', 'number', 'url']);

const norm = (s) => s.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase().replace(/[\s_-]+/g, '');

function walk(dir) {
  return readdirSync(dir).flatMap((f) => {
    if (SKIP_DIRS.has(f) || f.startsWith('.')) return [];
    const p = path.join(dir, f);
    return statSync(p).isDirectory() ? walk(p) : [p];
  });
}

/** Archivos que revisar: los indicados o, si no, `src/` (o la carpeta entera si no hay `src/`). */
export function filesToCheck(cwd, args) {
  const list = args.length ? args.map((a) => path.resolve(cwd, a)) : [existsSync(path.join(cwd, 'src')) ? path.join(cwd, 'src') : cwd];
  return list
    .flatMap((p) => (existsSync(p) && statSync(p).isDirectory() ? walk(p) : [p]))
    .filter((f) => existsSync(f) && (f.endsWith('.css') || (CODE.test(f) && !f.endsWith('.d.ts'))));
}

/** Componente de la librería más parecido a un nombre (alias, mayúsculas o una errata). */
export function suggest(name, rules) {
  const n = norm(name);
  for (const [alias, target] of Object.entries(rules.aliases)) if (norm(alias) === n) return target;
  for (const c of Object.keys(rules.components)) if (norm(c) === n) return c;
  return Object.keys(rules.components).find((c) => norm(c).startsWith(n) || n.startsWith(norm(c)));
}

/**
 * @param {object} o
 * @param {string} o.cwd       carpeta del proyecto
 * @param {string[]} [o.args]  archivos o carpetas (por defecto, src/)
 * @param {object} o.rules     lib/docs/rules.json
 * @param {{file: string, text: string}[]} [o.sources]  código suelto en vez de archivos (los ejemplos de la
 *   documentación): sus componentes cuentan como importados de la librería.
 * @returns {{files: number, problems: {level: 'error'|'aviso', kind: string, file: string, line: number, message: string}[]}}
 */
export function check({ cwd, args = [], rules, sources }) {
  const problems = [];
  const report = (level, kind, file, line, message) => problems.push({ level, kind, file: path.relative(cwd, file), line, message });
  const files = sources ? sources.map((s) => s.file) : filesToCheck(cwd, args);
  const textOf = new Map(sources?.map((s) => [s.file, s.text]));
  const known = new Set(rules.tokens);
  const primitives = new Set(rules.primitives);
  const declared = new Set();
  const used = []; // [file, line, --token]
  let usesComponents = false;
  let stylesImported = false;

  const lineAt = (text, index) => text.slice(0, index).split('\n').length;
  const collectVars = (file, text, offset = 0, baseLine = 1) => {
    for (const m of text.matchAll(/(--[\w-]+)\s*:/g)) declared.add(m[1]);
    for (const m of text.matchAll(/var\(\s*(--[\w-]+)/g)) used.push([file, baseLine + lineAt(text, m.index + offset) - 1, m[1]]);
  };

  /* ---------- CSS ---------- */
  function checkCss(file, text) {
    const body = text.replace(/\/\*[\s\S]*?\*\//g, (c) => c.replace(/[^\n]/g, ' '));
    if (body.includes(rules.styles)) stylesImported = true;
    collectVars(file, body);
    // En `@media (forced-colors: active)` van colores del sistema, no tokens
    const forced = [...body.matchAll(/@media[^{]*forced-colors[^{]*\{/g)].map((m) => [m.index, closing(body, m.index + m[0].length - 1)]);
    for (const m of body.matchAll(/([\w-]+)\s*:\s*([^;{}]+)(?=[;}])/g)) {
      if (forced.some(([a, b]) => m.index > a && m.index < b)) continue;
      if (RAW.test(m[2])) report('error', 'valor', file, lineAt(body, m.index), `valor escrito a mano «${m[1]}: ${m[2].trim()}». Usa un token: npx weaaare-ds tokens <filtro>`);
    }
  }
  function closing(text, open) {
    let depth = 0;
    for (let i = open; i < text.length; i++) {
      if (text[i] === '{') depth++;
      else if (text[i] === '}' && --depth === 0) return i;
    }
    return text.length;
  }

  /* ---------- JS / TS ---------- */
  function checkCode(file, text) {
    let ast;
    try {
      ast = parse(text, {
        sourceType: 'unambiguous',
        errorRecovery: true,
        plugins: /\.(ts|mts|cts)$/.test(file) ? ['typescript'] : ['typescript', 'jsx'],
      });
    } catch (e) {
      report('aviso', 'lectura', file, e.loc?.line ?? 1, `no se pudo leer: ${e.message}`);
      return;
    }
    // nombre local → export de la librería (en los ejemplos de la documentación, todos)
    const local = new Map(sources ? Object.keys(rules.components).map((c) => [c, c]) : []);
    for (const node of ast.program.body) {
      if (node.type !== 'ImportDeclaration') continue;
      const from = node.source.value;
      if (from === rules.styles) stylesImported = true;
      if (from !== rules.package) continue;
      for (const s of node.specifiers) {
        if (s.type !== 'ImportSpecifier') continue;
        const name = s.imported.name ?? s.imported.value;
        if (s.importKind === 'type' || node.importKind === 'type' || !/^[A-Z]/.test(name)) continue;
        if (rules.components[name]) local.set(s.local.name, name);
        else {
          const alt = suggest(name, rules);
          report('error', 'import', file, s.loc.start.line, `«${name}» no existe en ${rules.package}.${alt ? ` Usa ${alt}: npx weaaare-ds docs ${alt}` : ' Si la librería no lo tiene, usa HTML nativo con tokens y avisa al equipo del sistema de diseño.'}`);
        }
      }
    }
    if (local.size) usesComponents = true;

    const visit = (n) => {
      if (!n || typeof n.type !== 'string') return;
      if (n.type === 'JSXOpeningElement') checkElement(n);
      if (n.type === 'StringLiteral' || n.type === 'TemplateElement') {
        const v = n.type === 'StringLiteral' ? n.value : n.value.cooked ?? '';
        if (v.includes('var(--')) collectVars(file, v, 0, n.loc.start.line);
        if (v.includes(rules.styles)) stylesImported = true;
      }
      for (const k of Object.keys(n)) {
        if (k === 'loc' || k.endsWith('Comments')) continue;
        const c = n[k];
        if (Array.isArray(c)) c.forEach(visit);
        else if (c && typeof c.type === 'string') visit(c);
      }
    };

    const attrs = (el) => {
      const out = new Map();
      let spread = false;
      for (const a of el.attributes) {
        if (a.type === 'JSXSpreadAttribute') spread = true;
        else out.set(a.name.name ?? `${a.name.namespace.name}:${a.name.name.name}`, a);
      }
      return { out, spread };
    };
    /** Valor literal de un atributo, `true` si no tiene valor, `undefined` si es una expresión. */
    const literal = (a) => {
      if (!a.value) return true;
      if (a.value.type === 'StringLiteral') return a.value.value;
      const e = a.value.expression;
      if (e?.type === 'StringLiteral') return e.value;
      if (e?.type === 'TemplateLiteral' && !e.expressions.length) return e.quasis[0].value.cooked;
      return undefined;
    };

    function checkElement(el) {
      const tag = el.name.type === 'JSXIdentifier' ? el.name.name : null;
      const line = el.loc.start.line;
      const { out, spread } = attrs(el);

      const style = out.get('style')?.value?.expression;
      if (style?.type === 'ObjectExpression') {
        for (const p of style.properties) {
          if (p.type !== 'ObjectProperty') continue;
          const key = p.key.name ?? p.key.value;
          const v = p.value;
          const text = v.type === 'StringLiteral' ? v.value : v.type === 'TemplateLiteral' ? v.quasis.map((q) => q.value.cooked).join('') : null;
          if (text != null && RAW.test(text)) report('error', 'valor', file, p.loc.start.line, `valor escrito a mano «${key}: '${text}'». Usa un token: npx weaaare-ds tokens <filtro>`);
          if (v.type === 'NumericLiteral' && v.value !== 0 && !UNITLESS.has(key)) report('error', 'valor', file, p.loc.start.line, `valor escrito a mano «${key}: ${v.value}» (React lo pasa a px). Usa un token: npx weaaare-ds tokens <filtro>`);
        }
      }
      if (!tag) return;

      const component = local.get(tag);
      if (component) {
        const spec = rules.components[component];
        for (const [prop, a] of out) {
          const values = spec.values[prop];
          const v = literal(a);
          if (!values || typeof v !== 'string' || values.includes(v)) continue;
          const close = values.find((x) => norm(x) === norm(v));
          report('error', 'prop', file, a.loc.start.line, `<${component} ${prop}="${v}">: ese valor no existe.${close ? ` ¿Querías "${close}"?` : ''} Valores: ${values.join(' | ')}`);
        }
        for (const r of rules.requires.filter((x) => x.component === component)) {
          const applies = Object.entries(r.when).every(([prop, value]) => out.has(prop) && literal(out.get(prop)) === value);
          if (applies && !spread && !r.anyOf.some((x) => out.has(x))) {
            const when = Object.entries(r.when).map(([k, v]) => `${k}="${v}"`).join(' ');
            report('error', 'a11y', file, line, `<${component} ${when}> necesita ${r.anyOf.join(' o ')}: ${r.why} (ver ${r.doc})`);
          }
        }
        return;
      }

      const typeAttr = out.get('type');
      const kind = tag === 'input' ? (TEXT_INPUTS.has(typeAttr ? literal(typeAttr) : undefined) ? 'input' : null) : tag;
      const alternatives = kind && rules.natives[kind];
      if (alternatives?.length) {
        report('aviso', 'nativo', file, line, `<${tag}> hecho a mano: la librería tiene ${alternatives.join(', ')}. Usa el componente o explica por qué no te sirve.`);
      }
    }

    visit(ast.program);
  }

  for (const file of files) {
    const text = textOf.get(file) ?? readFileSync(file, 'utf8');
    if (file.endsWith('.css')) checkCss(file, text);
    else checkCode(file, text);
  }

  for (const [file, line, token] of used) {
    if (primitives.has(token)) report('aviso', 'primitivo', file, line, `${token} es un token primitivo: usa el semántico que corresponda (npx weaaare-ds docs color-semantico).`);
    else if (!known.has(token) && !declared.has(token)) {
      const textStyle = known.has(`${token}-fontsize`)
        ? ` Es un estilo de texto: usa ${token}-fontsize, ${token}-lineheight y ${token}-fontweight.`
        : ' Búscalo con: npx weaaare-ds tokens <filtro>';
      report('error', 'token', file, line, `el token ${token} no existe en ${rules.package}.${textStyle}`);
    }
  }
  if (sources) return { files: files.length, problems };
  if (usesComponents && !stylesImported && args.length) {
    // Con archivos sueltos, el import de los estilos puede estar en otro (src/main.tsx)
    stylesImported = filesToCheck(cwd, []).some((f) => readFileSync(f, 'utf8').includes(rules.styles));
  }
  if (usesComponents && !stylesImported) {
    problems.push({ level: 'error', kind: 'estilos', file: '.', line: 0, message: `se usan componentes pero nadie importa '${rules.styles}'. Impórtalo una vez en la entrada de la app (p. ej. src/main.tsx).` });
  }
  return { files: files.length, problems };
}
