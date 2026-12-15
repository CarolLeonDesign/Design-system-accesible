/**
 * Convierte una página MDX de Storybook en Markdown que un agente puede leer sin Storybook.
 *
 * El Markdown del MDX pasa tal cual. Cada bloque JSX se traduce:
 *  - los bloques de la documentación (`DocTable`, `TokenTable`, `DosAndDonts`, `Acceptance`,
 *    `A11yContractDoc`, `A11yNote`, `Example`, `Anatomy`) → tablas, listas y código;
 *  - `<Canvas of={Historias.X}>` → la descripción de la historia y un fragmento que la reproduce;
 *  - los componentes de la librería (`<Button>`…) → su código JSX;
 *  - cualquier otro bloque de demostración (fundamentos, MapSeats.docs…) → se pinta con React en el
 *    servidor y su HTML se pasa a Markdown. Si no se puede resolver, el build falla.
 */
import path from 'node:path';
import { createElement, isValidElement } from 'react';
import { unified } from 'unified';
import remarkParse from 'remark-parse';
import remarkMdx from 'remark-mdx';
import remarkGfm from 'remark-gfm';
import { dedent } from './stories.mjs';

const text = (value) => ({ type: 'text', value });
const inlineCode = (value) => ({ type: 'inlineCode', value });
const strong = (children) => ({ type: 'strong', children: typeof children === 'string' ? [text(children)] : children });
const paragraph = (children) => ({ type: 'paragraph', children: typeof children === 'string' ? [text(children)] : children });
const code = (value, lang = 'tsx') => ({ type: 'code', lang, value: value.trim() });
const listItem = (children) => ({ type: 'listItem', spread: false, children });
const list = (items, ordered = false) => ({ type: 'list', ordered, spread: false, children: items });

/** Analizador de Markdown normal, para el Markdown que sale de pintar bloques de demostración. */
export const parseMarkdown = (md) => unified().use(remarkParse).use(remarkGfm).parse(md).children;

/** Nombre de un elemento JSX de estree (`Button`, `div`, `Foo.Bar`). */
function jsxName(name) {
  if (!name) return '';
  if (name.type === 'JSXIdentifier') return name.name;
  if (name.type === 'JSXMemberExpression') return `${jsxName(name.object)}.${name.property.name}`;
  return '';
}

/**
 * @param {object} options
 * @param {string} options.file Ruta del MDX.
 * @param {string} options.source Contenido.
 * @param {object} options.ctx Utilidades del generador (ver build-agent-docs.mjs).
 */
export async function mdxToMarkdownTree({ file, source, ctx }) {
  const tree = unified().use(remarkParse).use(remarkMdx).use(remarkGfm).parse(source);
  const dir = path.dirname(file);
  const slice = (start, end) => dedent(source.slice(start, end));

  // ---------- imports del MDX: nombre local → de dónde sale ----------
  const imports = new Map();
  for (const node of tree.children) {
    if (node.type !== 'mdxjsEsm') continue;
    for (const decl of node.data.estree.body) {
      if (decl.type !== 'ImportDeclaration') continue;
      for (const s of decl.specifiers) {
        imports.set(s.local.name, {
          source: decl.source.value,
          imported: s.type === 'ImportNamespaceSpecifier' ? '*' : s.type === 'ImportDefaultSpecifier' ? 'default' : s.imported.name,
        });
      }
    }
  }

  const resolveImport = (spec) => (spec.startsWith('.') ? path.resolve(dir, spec) : spec);
  let title;
  const referencedStories = new Set();
  const seenHelpers = new Set();

  async function identifier(name) {
    const imp = imports.get(name);
    if (!imp) throw new Error(`${file}: no se sabe qué es «${name}»`);
    if (/\.stories$/.test(imp.source)) return { __stories: resolveImport(imp.source) };
    const mod = await ctx.loadModule(resolveImport(imp.source));
    if (imp.imported === '*') return mod;
    return mod[imp.imported];
  }

  // ---------- evaluación de expresiones de estree ----------
  async function evaluate(node) {
    switch (node.type) {
      case 'Literal':
        return node.value;
      case 'TemplateLiteral':
        if (node.expressions.length) return source.slice(node.start, node.end);
        return node.quasis.map((q) => q.value.cooked).join('');
      case 'ArrayExpression':
        return Promise.all(node.elements.map(evaluate));
      case 'ObjectExpression': {
        const out = {};
        for (const p of node.properties) {
          const key = p.key.type === 'Identifier' ? p.key.name : p.key.value;
          out[key] = await evaluate(p.value);
        }
        return out;
      }
      case 'JSXElement':
      case 'JSXFragment':
        return { __jsx: node };
      case 'Identifier':
        if (node.name === 'undefined') return undefined;
        return identifier(node.name);
      case 'MemberExpression': {
        const obj = await evaluate(node.object);
        const prop = node.computed ? await evaluate(node.property) : node.property.name;
        if (obj?.__stories) return { __story: { file: obj.__stories, name: prop } };
        return obj?.[prop];
      }
      case 'UnaryExpression':
        if (node.operator === '-') return -(await evaluate(node.argument));
        if (node.operator === '!') return !(await evaluate(node.argument));
        break;
    }
    throw new Error(`${file}: expresión no soportada (${node.type}) en «${source.slice(node.start, node.end)}»`);
  }

  async function attributes(node) {
    const out = {};
    for (const attr of node.attributes) {
      if (attr.type !== 'mdxJsxAttribute') throw new Error(`${file}: <${node.name}> con {...spread} no se puede documentar`);
      if (attr.value == null) out[attr.name] = true;
      else if (typeof attr.value === 'string') out[attr.name] = attr.value;
      else out[attr.name] = await evaluate(attr.value.data.estree.body[0].expression);
    }
    return out;
  }

  // ---------- JSX de estree → Markdown en línea (celdas, textos de Do's…) ----------
  function estreePhrasing(node) {
    switch (node.type) {
      case 'JSXFragment':
        return node.children.flatMap(estreePhrasing);
      case 'JSXText': {
        const value = node.value.replace(/\s+/g, ' ');
        return value.trim() || (value === ' ' && !node.value.includes('\n')) ? [text(value)] : [];
      }
      case 'JSXExpressionContainer': {
        const e = node.expression;
        if (e.type === 'JSXEmptyExpression') return [];
        if (e.type === 'Literal') return [text(String(e.value))];
        return [inlineCode(source.slice(e.start, e.end))];
      }
      case 'JSXElement': {
        const name = jsxName(node.openingElement.name);
        const children = () => node.children.flatMap(estreePhrasing);
        const plain = () => phrasingText(children());
        if (name === 'code' || name === 'kbd') return [inlineCode(plain())];
        if (name === 'strong' || name === 'b') return [strong(children())];
        if (name === 'em' || name === 'i') return [{ type: 'emphasis', children: children() }];
        if (name === 'br') return [text(' ')];
        if (name === 'a') {
          const href = node.openingElement.attributes.find((a) => a.name?.name === 'href')?.value?.value ?? '';
          return [{ type: 'link', url: href, children: children() }];
        }
        if (/^[a-z]/.test(name)) return children();
        return [inlineCode(source.slice(node.start, node.end).replace(/\s*\n\s*/g, ' '))];
      }
    }
    return [inlineCode(source.slice(node.start, node.end))];
  }

  /** Cualquier valor (texto, JSX, elemento React) → Markdown en línea. */
  function valuePhrasing(value) {
    if (value == null || value === false) return [];
    if (typeof value === 'string' || typeof value === 'number') return [text(String(value))];
    if (value.__jsx) return estreePhrasing(value.__jsx);
    if (isValidElement(value)) return [inlineCode(ctx.serializeElement(value).replace(/\s*\n\s*/g, ' '))];
    return [text(String(value))];
  }

  /** Un ejemplo (JSX del MDX o elemento React importado) → bloque de código o descripción. */
  async function exampleBlocks(value) {
    if (value == null || value === false) return [];
    if (value.__jsx) return [code(slice(value.__jsx.start, value.__jsx.end))];
    if (isValidElement(value)) {
      if (ctx.isLibraryElement(value)) return [code(ctx.serializeElement(value))];
      return parseMarkdown(await ctx.renderElementToMarkdown(value));
    }
    return [paragraph(valuePhrasing(value))];
  }

  // ---------- tablas ----------
  const table = (columns, rows) => ({
    type: 'table',
    align: columns.map(() => null),
    children: [columns, ...rows].map((cells) => ({
      type: 'tableRow',
      children: cells.map((cell) => ({ type: 'tableCell', children: cell })),
    })),
  });

  /** Celda de token: `Button/Primary/bg` → `Button/Primary/bg` (`--button-primary-bg`). */
  function tokenPhrasing(cell) {
    if (typeof cell !== 'string') return valuePhrasing(cell);
    return cell.split(' + ').flatMap((part, i) => {
      const sep = i > 0 ? [text(' + ')] : [];
      const cssVar = ctx.tokenCssVar(part.trim());
      return cssVar ? [...sep, inlineCode(part.trim()), text(' '), inlineCode(`var(${cssVar})`)] : [...sep, text(part)];
    });
  }

  // ---------- bloques ----------
  const childrenSource = (node) =>
    node.children.length ? slice(node.children[0].position.start.offset, node.children.at(-1).position.end.offset) : '';

  const handlers = {
    Meta: async (node) => {
      title = (await attributes(node)).title ?? title;
      return [];
    },
    Controls: () => [],
    Canvas: async (node) => {
      const { of } = await attributes(node);
      if (!of?.__story) throw new Error(`${file}: <Canvas> sin of={Historias.X}`);
      const story = ctx.story(of.__story.file, of.__story.name);
      referencedStories.add(of.__story.name);
      return ctx.storyBlocks(story, seenHelpers);
    },
    Example: async (node) => {
      const { caption, surface } = await attributes(node);
      const out = [];
      if (caption) out.push(paragraph([{ type: 'emphasis', children: valuePhrasing(caption) }]));
      const note = surface === 'dark' ? '// Sobre una superficie oscura (Surface/Dark)\n' : '';
      out.push(code(note + childrenSource(node)));
      return out;
    },
    Anatomy: async (node) => {
      const { parts } = await attributes(node);
      return [
        code(childrenSource(node)),
        paragraph([strong('Partes:')]),
        list(parts.map((p) => listItem([paragraph(valuePhrasing(p))])), true),
      ];
    },
    DocTable: async (node) => {
      const { caption, columns, rows } = await attributes(node);
      return [
        paragraph([strong(caption)]),
        table(columns.map((c) => [text(c)]), rows.map((r) => r.map(valuePhrasing))),
      ];
    },
    TokenTable: async (node) => {
      const { caption, columns, rows } = await attributes(node);
      return [
        paragraph([strong(caption)]),
        table(
          columns.map((c) => [text(c)]),
          rows.map((r) => r.map((cell, i) => (i === 0 ? valuePhrasing(cell) : tokenPhrasing(cell)))),
        ),
      ];
    },
    DosAndDonts: async (node) => {
      const { dos, donts, intro } = await attributes(node);
      const column = async (title, introText, items) => [
        paragraph([strong(title)]),
        ...(introText ? [paragraph(introText)] : []),
        list(
          await Promise.all(
            items.map(async (item) => listItem([paragraph(valuePhrasing(item.text)), ...(await exampleBlocks(item.example))])),
          ),
        ),
      ];
      return [
        ...(await column("✅ Do's (hazlo)", intro?.do, dos)),
        ...(await column("❌ Don'ts (no lo hagas)", intro?.dont, donts)),
      ];
    },
    Acceptance: async (node) => {
      const { groups } = await attributes(node);
      return groups.flatMap((g) => [
        paragraph([strong(g.title)]),
        list(g.items.map(([name, body]) => listItem([paragraph([strong(`${name}:`), text(' '), ...valuePhrasing(body)])]))),
      ]);
    },
    A11yContractDoc: async (node) => {
      const { contract } = await attributes(node);
      return parseMarkdown(ctx.contractToMarkdown(contract));
    },
    A11yNote: async (node) => {
      const { title: noteTitle } = await attributes(node);
      const body = await transformFlow(node.children);
      return [{ type: 'blockquote', children: [paragraph([strong(`Nota: ${noteTitle}`)]), ...body] }];
    },
  };

  /** Bloque JSX del MDX → nodos de Markdown. */
  async function flowElement(node) {
    const name = node.name ?? '';
    if (handlers[name]) return handlers[name](node);
    if (!name || /^[a-z]/.test(name)) {
      // <div>, <section>… o fragmentos: si llevan componentes de la librería, es un ejemplo de código
      if (containsLibrary(node)) return [code(source.slice(node.position.start.offset, node.position.end.offset))];
      return transformFlow(node.children);
    }
    if (ctx.libraryComponents.has(name)) {
      return [code(source.slice(node.position.start.offset, node.position.end.offset))];
    }
    // Bloque de demostración: se pinta y se pasa a Markdown
    const Component = await identifier(name);
    if (typeof Component !== 'function') throw new Error(`${file}: <${name}> no es un componente`);
    const props = await attributes(node);
    for (const [k, v] of Object.entries(props)) if (v?.__jsx) throw new Error(`${file}: <${name} ${k}={JSX}> no se puede pintar`);
    if (node.children.length) throw new Error(`${file}: <${name}> con hijos no se puede pintar; añade un transformador`);
    return parseMarkdown(await ctx.renderElementToMarkdown(createElement(Component, props)));
  }

  function containsLibrary(node) {
    if ((node.type === 'mdxJsxFlowElement' || node.type === 'mdxJsxTextElement') && ctx.libraryComponents.has(node.name)) return true;
    return (node.children ?? []).some(containsLibrary);
  }

  /** Elementos JSX en línea dentro de un párrafo. */
  function transformPhrasing(nodes) {
    return nodes.flatMap((node) => {
      if (node.type === 'mdxJsxTextElement') {
        const name = node.name ?? '';
        const inner = () => transformPhrasing(node.children);
        if (name === 'code' || name === 'kbd') return [inlineCode(phrasingText(inner()))];
        if (name === 'strong' || name === 'b') return [strong(inner())];
        if (name === 'em' || name === 'i') return [{ type: 'emphasis', children: inner() }];
        if (name === 'br') return [text(' ')];
        if (!name || /^[a-z]/.test(name)) return inner();
        return [inlineCode(source.slice(node.position.start.offset, node.position.end.offset))];
      }
      if (node.type === 'mdxTextExpression') {
        const value = node.value.trim();
        return /^(['"]).*\1$/.test(value) ? [text(value.slice(1, -1))] : [];
      }
      if (node.children) return [{ ...node, children: transformPhrasing(node.children) }];
      return [node];
    });
  }

  async function transformFlow(nodes) {
    const out = [];
    for (const node of nodes) {
      if (node.type === 'mdxjsEsm' || node.type === 'mdxFlowExpression') continue;
      if (node.type === 'mdxJsxFlowElement') {
        out.push(...(await flowElement(node)));
        continue;
      }
      if (node.type === 'paragraph' || node.type === 'heading' || node.type === 'tableCell') {
        out.push({ ...node, children: transformPhrasing(node.children) });
        continue;
      }
      if (node.children) {
        out.push({ ...node, children: await transformFlow(node.children) });
        continue;
      }
      out.push(node);
    }
    return out;
  }

  const children = await transformFlow(tree.children);
  return { title, children, referencedStories, seenHelpers };
}

/** Texto plano de nodos en línea. */
export function phrasingText(nodes) {
  return nodes.map((n) => (n.value ?? (n.children ? phrasingText(n.children) : ''))).join('');
}

