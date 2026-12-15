/**
 * Lee un archivo de historias (CSF con `preview.meta` / `meta.story`) como texto y saca, de cada
 * historia, su nombre, su descripción (el JSDoc) y un fragmento de código que la reproduce.
 * No ejecuta las historias: así no hace falta cargar Storybook para generar la documentación.
 */
import { parse } from '@babel/parser';

const parseCode = (code) =>
  parse(code, { sourceType: 'module', plugins: ['typescript', 'jsx'], attachComment: true });

/** Texto de un comentario JSDoc sin los `*` del principio de cada línea. */
export function jsdocText(comments = []) {
  const doc = [...comments].reverse().find((c) => c.type === 'CommentBlock' && c.value.startsWith('*'));
  if (!doc) return '';
  return doc.value
    .replace(/^\*/, '')
    .split('\n')
    .map((line) => line.replace(/^\s*\* ?/, ''))
    .join('\n')
    .trim();
}

/** Quita la sangría común de todas las líneas menos la primera (que se cortó a mitad de línea). */
export function dedent(text) {
  const lines = text.split('\n');
  const rest = lines.slice(1).filter((l) => l.trim());
  const indent = rest.length ? Math.min(...rest.map((l) => l.match(/^ */)[0].length)) : 0;
  return [lines[0], ...lines.slice(1).map((l) => l.slice(Math.min(indent, l.match(/^ */)[0].length)))].join('\n');
}

const keyName = (prop) => (prop.key.type === 'Identifier' ? prop.key.name : prop.key.value);

function objectProps(node) {
  if (node?.type !== 'ObjectExpression') return new Map();
  return new Map(node.properties.filter((p) => p.type === 'ObjectProperty').map((p) => [keyName(p), p.value]));
}

/** `args` → atributos JSX. Se saltan las funciones de prueba (`fn()`). */
function argsToJsx(args, code) {
  const attrs = [];
  let children;
  for (const [key, value] of args) {
    const src = code.slice(value.start, value.end);
    if (value.type === 'CallExpression' && value.callee.name === 'fn') continue;
    if (key === 'children') {
      children = value.type === 'StringLiteral' ? value.value : `{${src}}`;
      continue;
    }
    const name = /^[\w-]+$/.test(key) ? key : null;
    if (!name) continue;
    if (value.type === 'StringLiteral') attrs.push(`${name}=${JSON.stringify(value.value)}`);
    else if (value.type === 'BooleanLiteral' && value.value) attrs.push(name);
    else attrs.push(`${name}={${src}}`);
  }
  return { attrs, children };
}

/** Funciones auxiliares que usa el ejemplo (y las que usan esas), en orden de definición. */
function helpersUsed(snippet, helpers) {
  const used = [];
  const visit = (text) => {
    for (const [name, src] of helpers) {
      if (!used.includes(name) && new RegExp(`\\b${name}\\(`).test(text)) {
        used.unshift(name);
        visit(src);
      }
    }
  };
  visit(snippet);
  return used.map((name) => [name, withoutStoryClasses(helpers.get(name))]);
}

/** Quita las clases de las historias (`button-stories__row`): solo sirven para maquetar Storybook. */
const withoutStoryClasses = (snippet) => snippet?.replace(/\s+className="[\w-]*stories__[\w-]*"/g, '');

/**
 * Historias de un archivo.
 * @returns {{ component: string | undefined, stories: Map<string, { name: string, description: string, snippet: string }> }}
 */
export function parseStories(code) {
  const ast = parseCode(code);
  let metaArgs = new Map();
  let component;
  const stories = new Map();

  /** Funciones auxiliares del archivo (`const variants = () => …`), por si una historia las usa. */
  const helpers = new Map();
  for (const statement of ast.program.body) {
    if (statement.type !== 'VariableDeclaration') continue;
    for (const d of statement.declarations) {
      if (d.init?.type === 'ArrowFunctionExpression' || d.init?.type === 'FunctionExpression') {
        helpers.set(d.id.name, dedent(code.slice(statement.start, statement.end)));
      }
    }
  }

  for (const statement of ast.program.body) {
    const declaration = statement.type === 'ExportNamedDeclaration' ? statement.declaration : statement;
    if (declaration?.type !== 'VariableDeclaration') continue;
    for (const d of declaration.declarations) {
      const init = d.init;
      if (init?.type !== 'CallExpression' || init.callee.type !== 'MemberExpression') continue;
      const config = init.arguments[0];
      if (init.callee.property.name === 'meta') {
        const props = objectProps(config);
        metaArgs = objectProps(props.get('args'));
        const c = props.get('component');
        if (c?.type === 'Identifier') component = c.name;
        continue;
      }
      if (init.callee.property.name !== 'story' || statement.type !== 'ExportNamedDeclaration') continue;
      const props = objectProps(config);
      const nameNode = props.get('name');
      const args = new Map([...metaArgs, ...objectProps(props.get('args'))]);
      const { attrs, children } = argsToJsx(args, code);
      const render = props.get('render');
      let snippet;
      if (render && (render.type === 'ArrowFunctionExpression' || render.type === 'FunctionExpression')) {
        const body = render.body;
        if (body.type === 'BlockStatement') {
          snippet = `function Ejemplo() ${dedent(code.slice(body.start, body.end))}`;
        } else {
          // babel no incluye los paréntesis de `() => (<div>…</div>)` en body.start/end
          snippet = dedent(code.slice(body.start, body.end));
        }
        // `{...args}` se sustituye por los args de la historia, para que el ejemplo se pueda copiar
        snippet = snippet.replace(/\s*\{\.\.\.args\}/g, attrs.length ? ` ${attrs.join(' ')}` : '');
        snippet = dedent(snippet);
      } else if (component) {
        const open = [component, ...attrs].join(' ');
        snippet = children === undefined ? `<${open} />` : `<${open}>${children}</${component}>`;
      }
      stories.set(d.id.name, {
        name: nameNode?.type === 'StringLiteral' ? nameNode.value : d.id.name,
        description: jsdocText(statement.leadingComments),
        snippet: withoutStoryClasses(snippet),
        helpers: snippet ? helpersUsed(snippet, helpers) : [],
      });
    }
  }
  return { component, stories };
}
