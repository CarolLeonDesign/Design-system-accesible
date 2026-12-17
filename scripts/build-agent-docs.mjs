#!/usr/bin/env node
/**
 * Genera la documentación para agentes que va dentro del paquete npm, a partir de la misma
 * documentación que se ve en Storybook. No hay documentación aparte para agentes: todo sale de
 *   - src/components/<Nombre>/<Nombre>.mdx        (la ficha de Storybook)
 *   - src/components/<Nombre>/<Nombre>.a11y.ts    (contrato de accesibilidad)
 *   - src/components/<Nombre>/<Nombre>.tsx        (props y su JSDoc, con react-docgen)
 *   - src/components/<Nombre>/<Nombre>.stories.tsx (ejemplos)
 *   - src/components/<Nombre>/*.css               (tokens que usa, como la pestaña «Tokens»)
 *   - src/docs/Introduccion.mdx y src/docs/fundamentos/*.mdx
 *   - src/tokens/tokens.ts                         (generado desde Figma)
 *
 * Salida (se publica con el paquete, con su misma versión):
 *   lib/docs/llms.txt, index.md, components/*.md, foundations/*.md, tokens.md, tokens.json,
 *   components.json, rules.json (lo usa `npx weaaare-ds check`),
 *   agents-block.md (lo usa `npx weaaare-ds agents-md`)
 *
 * Uso: node scripts/build-agent-docs.mjs   (lo llama `npm run build:lib`)
 */
import { mkdir, readdir, readFile, rm, writeFile, access } from 'node:fs/promises';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import { Fragment, isValidElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { createServer } from 'vite';
import react from '@vitejs/plugin-react';
import { parse as parseDocgen, builtinResolvers } from 'react-docgen';
import TurndownService from 'turndown';
import { gfm } from '@joplin/turndown-plugin-gfm';
import { unified } from 'unified';
import remarkGfm from 'remark-gfm';
import remarkStringify from 'remark-stringify';
import { mdxToMarkdownTree, parseMarkdown, phrasingText } from './agent-docs/mdx.mjs';
import { parseStories } from './agent-docs/stories.mjs';
import { exportedComponents } from './agent-docs/exports.mjs';
import { pendingA11y } from './a11y-pending.mjs';

const root = path.resolve(import.meta.dirname, '..');
const pkg = JSON.parse(await readFile(path.join(root, 'package.json'), 'utf8'));
const outDir = path.join(root, 'lib/docs');
/** Ruta de la documentación en el proyecto que instala el paquete. */
const docsRoot = `node_modules/${pkg.name}/lib/docs`;
const componentsDir = path.join(root, 'src/components');
const exists = (p) => access(p).then(() => true, () => false);
const rel = (p) => path.relative(root, p);

// ---------------------------------------------------------------------------------------------
// Módulos de TypeScript/TSX: se cargan con Vite (como Storybook), sin compilar nada a disco.
// ---------------------------------------------------------------------------------------------
const vite = await createServer({
  root,
  configFile: false,
  plugins: [react()],
  appType: 'custom',
  logLevel: 'error',
  server: { middlewareMode: true, hmr: false, ws: false },
  optimizeDeps: { noDiscovery: true, include: [] },
});
const loadModule = (file) => vite.ssrLoadModule(file);

try {
  const { tokens, textStyles, effectStyles, figmaSource } = await loadModule(path.join(root, 'src/tokens/tokens.ts'));
  const { tokensOfComponent } = await loadModule(path.join(root, 'src/docs/token-usage.ts'));
  const { keyLabel } = await loadModule(path.join(root, 'src/a11y/contract.ts'));

  const tokenByName = new Map(tokens.map((t) => [t.name, t]));
  const effectByName = new Map(effectStyles.map((e) => [e.name, e]));
  const tokenCssVar = (name) => tokenByName.get(name)?.cssVar ?? effectByName.get(name)?.cssVar;

  // ---------- qué publica el paquete (src/index.ts): carpeta → [{ name, file }] ----------
  const exported = await exportedComponents(root);
  const libraryComponents = new Set([...exported.values()].flat().map((c) => c.name));

  // ---------- utilidades que usa el transformador de MDX ----------
  const turndown = new TurndownService({ headingStyle: 'atx', codeBlockStyle: 'fenced', bulletListMarker: '-', emDelimiter: '_' });
  turndown.use(gfm);
  turndown.remove(['svg', 'style', 'script', 'canvas']);
  turndown.addRule('ilustracion', {
    filter: (node) => node.getAttribute?.('role') === 'img' && node.getAttribute('aria-label'),
    replacement: (_, node) => `\n\n_Ilustración: ${node.getAttribute('aria-label')}_\n\n`,
  });
  turndown.addRule('kbd', { filter: 'kbd', replacement: (content) => (content.trim() ? `\`${content.trim()}\`` : '') });

  async function renderElementToMarkdown(element) {
    // Un espacio entre piezas en línea seguidas («Surface / Default» `--surface-default` #FFFFFF)
    const html = renderToStaticMarkup(element).replace(/<\/(span|code|strong|em)></g, '</$1> <');
    return turndown.turndown(html).replace(/\n{3,}/g, '\n\n');
  }

  const componentName = (type) =>
    type === Fragment ? '' : typeof type === 'string' ? type : type?.displayName || type?.name || 'Componente';

  /** Elemento React → JSX que se puede copiar. */
  function serializeElement(el, indent = '') {
    if (el == null || typeof el === 'boolean') return '';
    if (Array.isArray(el)) return el.map((e) => serializeElement(e, indent)).filter(Boolean).join(`\n${indent}`);
    if (!isValidElement(el)) return String(el);
    const name = componentName(el.type);
    const { children, ...props } = el.props;
    const attrs = Object.entries(props).map(([k, v]) =>
      typeof v === 'string' ? `${k}=${JSON.stringify(v)}` : v === true ? k : typeof v === 'function' ? `${k}={() => {}}` : `${k}={${JSON.stringify(v)}}`,
    );
    const open = [name, ...attrs].join(' ');
    const inner = serializeElement(children, `${indent}  `);
    if (!inner) return `<${open} />`;
    if (!inner.includes('\n') && !inner.includes('<') && inner.length < 60) return `<${open}>${inner}</${name}>`;
    return `<${open}>\n${indent}  ${inner}\n${indent}</${name}>`;
  }

  function isLibraryElement(el) {
    let library = 0;
    let other = 0;
    (function walk(e) {
      if (Array.isArray(e)) return e.forEach(walk);
      if (!isValidElement(e)) return;
      if (typeof e.type === 'function' || typeof e.type === 'object') {
        if (libraryComponents.has(componentName(e.type))) library++;
        else other++;
      }
      walk(e.props.children);
    })(el);
    return library > 0 && other === 0;
  }

  const storiesCache = new Map();
  async function storiesOf(file) {
    if (!storiesCache.has(file)) {
      storiesCache.set(file, (await exists(file)) ? parseStories(await readFile(file, 'utf8')) : { stories: new Map() });
    }
    return storiesCache.get(file);
  }

  /**
   * Historia → descripción + código. Las funciones auxiliares que usa se escriben solo la primera
   * vez que salen en la ficha (`seen`).
   */
  function storyBlocks(story, seen = new Set()) {
    const head = [{ type: 'strong', children: [{ type: 'text', value: `Ejemplo · ${story.name}` }] }];
    if (story.description) {
      const described = parseMarkdown(story.description.replace(/\n/g, ' '))[0];
      head.push({ type: 'text', value: ' — ' }, ...(described?.children ?? []));
    }
    const out = [{ type: 'paragraph', children: head }];
    if (story.snippet) {
      const helpers = (story.helpers ?? []).filter(([name]) => !seen.has(name));
      for (const [name] of helpers) seen.add(name);
      const value = [...helpers.map(([, src]) => src), story.snippet].join('\n\n');
      out.push({ type: 'code', lang: 'tsx', value });
    }
    return out;
  }

  function contractToMarkdown(c) {
    const cell = (s) => String(s ?? '').replace(/\|/g, '\\|').replace(/\n/g, ' ');
    const lines = [];
    if (c.apg.pattern !== null) {
      lines.push(`**Patrón ARIA APG:** [${c.apg.pattern}](${c.apg.url}) (consultado el ${c.apg.consultedOn}).`);
      if (c.apg.examples?.length) lines.push('', `Ejemplos de la APG: ${c.apg.examples.map((u) => `<${u}>`).join(' · ')}`);
    } else {
      lines.push(`**Sin patrón ARIA APG:** ${c.apg.reason}`);
      if (c.apg.related?.length) lines.push('', `Patrones de sus piezas: ${c.apg.related.map((r) => `[${r.pattern}](${r.url})`).join(' · ')}`);
    }
    lines.push('', `**HTML nativo:** ${c.nativeElement}`, '');
    lines.push('**Teclado**', '');
    if (c.keyboard.length === 0) lines.push('No es interactivo: no recibe el foco ni responde al teclado.');
    else {
      lines.push('| Tecla | Acción | APG |', '|---|---|---|');
      for (const k of c.keyboard) {
        lines.push(`| ${k.keys.map((key) => `\`${keyLabel(key)}\``).join(' / ')} | ${cell(k.action)} | ${k.optional ? 'Opcional' : 'Obligatoria'} |`);
      }
    }
    lines.push('', '**Roles y atributos por parte**', '', '| Parte | Elemento | Rol | Atributos | Notas |', '|---|---|---|---|---|');
    for (const r of c.roles) {
      lines.push(
        `| ${cell(r.part)} | \`<${r.element}>\` | ${r.role ? `\`${r.role}\`` : 'nativo'} | ${(r.attrs ?? []).map((a) => `\`${cell(a)}\``).join(' ')} | ${cell(r.notes)} |`,
      );
    }
    if (c.states.length) {
      lines.push('', '**Estados**', '', '| Atributo | Regla |', '|---|---|');
      for (const s of c.states) lines.push(`| \`${cell(s.attr)}\` | ${cell(s.rule)} |`);
    }
    if (c.focus.length) lines.push('', '**Gestión del foco**', '', ...c.focus.map((f) => `- ${f}`));
    lines.push('', '**Criterios WCAG 2.2**', '', '| Criterio | Nivel | Cómo se cumple |', '|---|---|---|');
    for (const w of c.wcag) lines.push(`| ${w.id} ${cell(w.name)} | ${w.level} | ${cell(w.how)} |`);
    if (c.deviations.length) {
      lines.push('', '**Desviaciones aprobadas**', '', '| La APG o Figma dice | El componente hace | Motivo |', '|---|---|---|');
      for (const d of c.deviations) lines.push(`| ${cell(d.apg)} | ${cell(d.decision)} | ${cell(d.reason)} |`);
    }
    if (c.manualChecks.length) lines.push('', '**Comprobaciones manuales**', '', ...c.manualChecks.map((m) => `- ${m}`));
    return lines.join('\n');
  }

  const ctx = {
    loadModule,
    libraryComponents,
    tokenCssVar,
    renderElementToMarkdown,
    serializeElement,
    isLibraryElement,
    contractToMarkdown,
    story: (file, name) => {
      const story = storiesCache.get(`${file}.tsx`)?.stories.get(name);
      if (!story) throw new Error(`No existe la historia ${name} en ${rel(file)}.tsx`);
      return story;
    },
    storyBlocks,
  };

  // ---------- enlaces de Storybook → archivos .md ----------
  const normalize = (s) =>
    s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
  const linkTargets = new Map(); // id normalizado → ruta de salida

  /** Convierte un MDX a árbol de Markdown, precargando sus historias. */
  async function convertMdx(file) {
    const source = await readFile(file, 'utf8');
    for (const [, spec] of source.matchAll(/from '(\.[^']+\.stories)'/g)) await storiesOf(path.resolve(path.dirname(file), `${spec}.tsx`));
    return mdxToMarkdownTree({ file, source, ctx });
  }

  const stringify = (children, outFile) => {
    (function fixLinks(nodes) {
      for (const node of nodes) {
        // Enlace a una historia (`?path=/story/componentes-button--primary`) → la ficha del componente
        if (node.type === 'link' && node.url.startsWith('?path=/story/')) {
          const id = normalize(node.url.replace('?path=/story/', '').split('--')[0]);
          const target = linkTargets.get(id);
          if (!target) throw new Error(`${rel(outFile)}: enlace a una historia de un componente que no existe: ${node.url}`);
          node.url = path.relative(path.dirname(outFile), target);
        }
        if (node.type === 'link' && node.url.startsWith('?path=/docs/')) {
          const id = normalize(node.url.replace('?path=/docs/', '').replace(/--docs(#.*)?$/, ''));
          const target = linkTargets.get(id);
          if (!target) throw new Error(`${rel(outFile)}: enlace a una página que no existe: ${node.url}`);
          node.url = path.relative(path.dirname(outFile), target);
        }
        if (node.children) fixLinks(node.children);
      }
    })(children);
    return unified()
      .use(remarkGfm, { tablePipeAlign: false })
      .use(remarkStringify, { bullet: '-', fences: true, emphasis: '_', strong: '*', rule: '-', listItemIndent: 'one' })
      .stringify({ type: 'root', children });
  };

  const frontmatter = (data) =>
    `---\n${Object.entries(data)
      .filter(([, v]) => v !== undefined)
      .map(([k, v]) => `${k}: ${Array.isArray(v) ? `[${v.join(', ')}]` : JSON.stringify(v)}`)
      .join('\n')}\n---\n\n`;

  const firstSentence = (s) => (s.replace(/\s+/g, ' ').match(/^.*?\.(?=\s|$)/)?.[0] ?? s).trim();

  // ---------- 1. reunir todo ----------
  const folders = (await readdir(componentsDir, { withFileTypes: true }))
    .filter((e) => e.isDirectory() && exported.has(e.name))
    .map((e) => e.name)
    .sort();

  for (const folder of folders) linkTargets.set(normalize(`componentes-${folder}`), path.join(outDir, 'components', `${folder}.md`));
  const foundationFiles = (await readdir(path.join(root, 'src/docs/fundamentos'))).filter((f) => f.endsWith('.mdx')).sort();
  const foundations = [];
  for (const f of foundationFiles) {
    const file = path.join(root, 'src/docs/fundamentos', f);
    const title = (await readFile(file, 'utf8')).match(/<Meta title="([^"]+)"/)?.[1];
    if (!title) throw new Error(`${rel(file)} no tiene <Meta title>`);
    const name = title.split('/').pop();
    const out = path.join(outDir, 'foundations', `${normalize(name)}.md`);
    linkTargets.set(normalize(title), out);
    foundations.push({ file, title, name, out });
  }
  linkTargets.set('introduccion', path.join(outDir, 'index.md'));

  await rm(outDir, { recursive: true, force: true });
  await mkdir(path.join(outDir, 'components'), { recursive: true });
  await mkdir(path.join(outDir, 'foundations'), { recursive: true });

  const docgenCache = new Map();
  const sourceCache = new Map();
  async function propsOf(file, name) {
    if (!sourceCache.has(file)) sourceCache.set(file, await readFile(file, 'utf8'));
    if (!docgenCache.has(file)) {
      const docs = parseDocgen(await readFile(file, 'utf8'), {
        filename: file,
        resolver: new builtinResolvers.FindExportedDefinitionsResolver(),
        babelOptions: { babelrc: false, configFile: false },
      });
      docgenCache.set(file, docs);
    }
    const doc = docgenCache.get(file).find((d) => d.displayName === name);
    if (!doc) return doc;
    // react-docgen no resuelve los alias importados (`icon?: IconName` sale como `unknown`) ni dice
    // de qué tipo extiende la interfaz: se leen del código fuente.
    const source = sourceCache.get(file);
    for (const [prop, p] of Object.entries(doc.props ?? {})) {
      if (p.tsType?.name === 'unknown' && !p.tsType.raw) {
        const declared = source.match(new RegExp(`\\n\\s*${prop}\\??:\\s*([^;\\n]+);`))?.[1];
        if (declared) p.tsType = { name: declared.trim(), raw: declared.trim() };
      }
    }
    // `@alias Input, Campo de texto`: otros nombres con los que se busca el componente
    const alias = doc.description?.match(/^@alias\s+(.+)$/m);
    doc.aliases = alias ? alias[1].split(',').map((a) => a.trim()).filter(Boolean) : [];
    if (doc.description) doc.description = doc.description.replace(/\s*^@alias\s+.+$/m, '').trim();
    doc.extendsFrom = source.match(new RegExp(`interface ${name}Props\\s+extends\\s+([^{]+)\\{`))?.[1]?.trim();
    return doc;
  }

  /** Elemento HTML que pinta el componente, según de qué atributos extienden sus props (`ButtonHTMLAttributes<HTMLButtonElement>` → button). */
  const htmlElementOf = (extendsFrom) => {
    const m = extendsFrom?.match(/HTML(\w+)Element/);
    if (!m) return undefined;
    return { Anchor: 'a', LI: 'li', UList: 'ul', Paragraph: 'p' }[m[1]] ?? m[1].toLowerCase();
  };
  const typeText = (t) => (t ? (t.raw ?? (t.elements ? `${t.name}<${t.elements.map(typeText).join(', ')}>` : t.name)) : '');
  const literalValues = (t) =>
    t?.name === 'union' && t.elements.every((e) => e.name === 'literal') ? t.elements.map((e) => e.value.replace(/^'|'$/g, '')) : null;

  const textPrefixes = new Set(textStyles.map((st) => `--${st.name.toLowerCase().replace(/[\s/]+/g, '-')}`));

  function propsTable(doc) {
    const props = Object.entries(doc?.props ?? {});
    if (!props.length) return 'No tiene props propias.\n';
    const cell = (s) => String(s ?? '').replace(/\|/g, '\\|').replace(/\s*\n\s*/g, ' ');
    const rows = props.map(([name, p]) => {
      const type = typeText(p.tsType);
      return `| \`${name}\`${p.required ? ' (obligatoria)' : ''} | \`${cell(type)}\` | ${p.defaultValue ? `\`${cell(p.defaultValue.value)}\`` : '—'} | ${cell(p.description)} |`;
    });
    let extra = '';
    if (doc.extendsFrom) extra += `\nAdemás acepta las props de \`${doc.extendsFrom}\`.\n`;
    if (rows.some((r) => r.includes('`IconName`'))) extra += `\n\`IconName\`: nombre de un icono de la librería. La lista está en [Icon](Icon.md) y en el export \`iconNames\`.\n`;
    return ['| Prop | Tipo | Por defecto | Descripción |', '|---|---|---|---|', ...rows].join('\n') + '\n' + extra;
  }

  function tokensSection(folder, sources) {
    const sections = tokensOfComponent(folder, sources);
    if (!sections.length) return '';
    const lines = [
      '## Tokens que usa (generado del CSS)',
      '',
      'Variables CSS que usa el componente, agrupadas por variante y estado, como la pestaña «Tokens» de Storybook. Usa los mismos tokens si haces algo parecido; no escribas valores en crudo.',
      '',
    ];
    for (const s of sections) {
      lines.push(`### ${s.title}`, '', '| Token (Figma) | Variable CSS | Valor | Estados |', '|---|---|---|---|');
      for (const g of s.groups) {
        for (const t of g.items) {
          // Un estilo de texto son tres variables (no hay una para el estilo entero)
          const cssVars = textPrefixes.has(t.cssVar) ? ['fontsize', 'lineheight', 'fontweight'].map((p) => `\`var(${t.cssVar}-${p})\``).join(', ') : `\`var(${t.cssVar})\``;
          lines.push(`| ${t.name} | ${cssVars} | ${String(t.value || '—').replace(/\|/g, '\\|')} | ${t.states.join(', ')} |`);
        }
      }
      lines.push('');
    }
    return lines.join('\n');
  }

  // ---------- 2. una ficha por componente ----------
  const manifest = [];
  for (const folder of folders) {
    const dir = path.join(componentsDir, folder);
    const files = await readdir(dir);
    const mdxFile = path.join(dir, `${folder}.mdx`);
    const storiesFile = path.join(dir, `${folder}.stories.tsx`);
    const contractFile = path.join(dir, `${folder}.a11y.ts`);
    const hasMdx = await exists(mdxFile);
    const contract = (await exists(contractFile)) ? (await import(pathToFileURL(contractFile).href)).default : undefined;
    const { stories } = await storiesOf(storiesFile);
    const outFile = path.join(outDir, 'components', `${folder}.md`);

    const comps = [];
    for (const { name, file } of exported.get(folder)) {
      const doc = await propsOf(file, name);
      comps.push({ name, doc });
    }
    const main = comps.find((c) => c.name === folder) ?? comps[0];

    const sources = {};
    for (const f of files) {
      if (/\.(css|tsx)$/.test(f) && !/\.(stories|docs)\./.test(f)) sources[`components/${folder}/${f}`] = await readFile(path.join(dir, f), 'utf8');
    }

    // Uso en código y props (del código, no del MDX)
    const usage = [
      '## Uso en código',
      '',
      '```tsx',
      `import '${pkg.name}/styles.css'; // una vez, en la entrada de la app`,
      `import { ${comps.map((c) => c.name).join(', ')} } from '${pkg.name}';`,
      '```',
      '',
      ...comps.flatMap((c) => [
        comps.length > 1 ? `### Props de \`${c.name}\`` : '### Props',
        '',
        ...(comps.length > 1 && c.doc?.description ? [c.doc.description, ''] : []),
        propsTable(c.doc),
      ]),
    ].join('\n');

    let body;
    let referenced = new Set();
    let seenHelpers = new Set();
    if (hasMdx) {
      const converted = await convertMdx(mdxFile);
      referenced = converted.referencedStories;
      seenHelpers = converted.seenHelpers;
      const children = converted.children;
      // «Uso en código» va justo antes del primer apartado (##) de la ficha
      const firstH2 = children.findIndex((n) => n.type === 'heading' && n.depth === 2);
      const at = firstH2 === -1 ? children.length : firstH2;
      children.splice(at, 0, ...parseMarkdown(usage));
      body = stringify(children, outFile);
    } else {
      const intro = main.doc?.description ? `${main.doc.description}\n\n` : '';
      const a11y = contract ? `## Accesibilidad\n\n${contractToMarkdown(contract)}\n` : '';
      body = stringify(parseMarkdown(`# ${folder}\n\n${intro}${usage}\n${a11y}`), outFile);
    }

    // Historias que la ficha no enseña: también son ejemplos de uso
    const others = [...stories.entries()].filter(([key]) => !referenced.has(key));
    let extraStories = '';
    if (others.length) {
      const blocks = others.flatMap(([, s]) => {
        const short = s.snippet && s.snippet.split('\n').length <= 25;
        return storyBlocks({ ...s, snippet: short ? s.snippet : undefined }, seenHelpers);
      });
      extraStories = stringify(
        [{ type: 'heading', depth: 2, children: [{ type: 'text', value: hasMdx ? 'Más ejemplos (historias)' : 'Ejemplos (historias)' }] }, ...blocks],
        outFile,
      );
    }

    const tokensMd = tokensSection(folder, sources);
    const status = {
      docs: hasMdx ? 'completa' : 'parcial (sin ficha en Storybook: solo props, ejemplos y tokens)',
      a11y: pendingA11y.has(folder) ? 'pendiente de auditar' : contract ? 'auditado (contrato APG)' : 'sin contrato',
    };
    const head = frontmatter({
      component: folder,
      exports: comps.map((c) => c.name),
      alias: main.doc?.aliases?.length ? main.doc.aliases : undefined,
      package: pkg.name,
      version: pkg.version,
      docs: status.docs,
      a11y: status.a11y,
      figma: contract?.figma,
      generated: 'De la ficha de Storybook, el contrato a11y, las props y las historias. No editar.',
    });
    await writeFile(outFile, `${head}${body.trim()}\n\n${extraStories.trim() ? `${extraStories.trim()}\n\n` : ''}${tokensMd}`.trimEnd() + '\n');

    const keyProps = Object.entries(main.doc?.props ?? {})
      .map(([name, p]) => [name, literalValues(p.tsType)])
      .filter(([, values]) => values && values.length <= 10);
    manifest.push({
      name: folder,
      exports: comps.map((c) => c.name),
      import: `import { ${comps.map((c) => c.name).join(', ')} } from '${pkg.name}';`,
      doc: `components/${folder}.md`,
      aliases: main.doc?.aliases ?? [],
      element: comps.map((c) => ({ name: c.name, element: htmlElementOf(c.doc?.extendsFrom) })),
      summary: firstSentence(main.doc?.description ?? ''),
      status,
      keyProps: Object.fromEntries(keyProps),
      props: Object.fromEntries(
        comps.map((c) => [
          c.name,
          Object.fromEntries(
            Object.entries(c.doc?.props ?? {}).map(([n, p]) => [
              n,
              { type: typeText(p.tsType), required: p.required, default: p.defaultValue?.value, description: p.description },
            ]),
          ),
        ]),
      ),
      stories: [...stories.values()].map((s) => ({ name: s.name, description: s.description, snippet: s.snippet })),
      a11y: contract ?? null,
      tokens: tokensOfComponent(folder, sources),
    });
  }

  // ---------- 3. fundamentos e introducción ----------
  for (const f of foundations) {
    const { children } = await convertMdx(f.file);
    const md = stringify(children, f.out);
    await writeFile(f.out, `${frontmatter({ foundation: f.name, package: pkg.name, version: pkg.version })}${md}`);
  }
  const intro = await convertMdx(path.join(root, 'src/docs/Introduccion.mdx'));
  const indexFile = path.join(outDir, 'index.md');
  await writeFile(indexFile, `${frontmatter({ package: pkg.name, version: pkg.version })}${stringify(intro.children, indexFile)}`);

  // Reglas del sistema: los apartados de la Introducción que dicen cómo se usa
  function section(children, heading) {
    const start = children.findIndex((n) => n.type === 'heading' && phrasingText(n.children) === heading);
    if (start === -1) throw new Error(`Introduccion.mdx no tiene el apartado «${heading}»`);
    const end = children.findIndex((n, i) => i > start && n.type === 'heading' && n.depth <= children[start].depth);
    return children.slice(start + 1, end === -1 ? undefined : end).filter((n) => n.type === 'list');
  }
  // Al proyecto que usa la librería le sirven las reglas de uso, no las de quien la mantiene
  const rulesMd = stringify(section(intro.children, 'Cómo se usa en un proyecto'), indexFile).trim();

  // ---------- 4. tokens ----------
  await writeFile(path.join(outDir, 'tokens.json'), `${JSON.stringify({ package: pkg.name, version: pkg.version, figmaSource, tokens, textStyles, effectStyles }, null, 2)}\n`);
  const byCollection = Map.groupBy(tokens, (t) => t.collection);
  const tokenLines = [
    frontmatter({ package: pkg.name, version: pkg.version }).trimEnd(),
    '',
    '# Tokens',
    '',
    'Todas las variables de Figma como variables CSS (`var(--…)`), con su valor final. Vienen en `styles.css` y, solas, en `tokens.css`. El nombre CSS sale de la ruta de Figma en minúsculas, cambiando `/` y los espacios por `-`.',
    '',
  ];
  for (const [collection, list] of byCollection) {
    tokenLines.push(`## ${collection}`, '', '| Figma | Variable CSS | Valor | Alias de |', '|---|---|---|---|');
    for (const t of list) tokenLines.push(`| ${t.name} | \`var(${t.cssVar})\` | ${t.value} | ${t.alias ?? '—'} |`);
    tokenLines.push('');
  }
  tokenLines.push(
    '## Estilos de texto',
    '',
    'Un estilo de texto no es una sola variable: no hay ninguna para el estilo entero (el nombre de Figma «Text/S Regular» no da una variable). Son tres, una por propiedad: `font-size: var(--text-s-regular-fontsize)`, `line-height: var(--text-s-regular-lineheight)` y `font-weight: var(--text-s-regular-fontweight)`.',
    '',
    '| Figma | font-size | line-height | font-weight | Valor |',
    '|---|---|---|---|---|',
  );
  for (const s of textStyles) {
    const prefix = `--${s.name.toLowerCase().replace(/[\s/]+/g, '-')}`;
    tokenLines.push(`| ${s.name} | \`var(${prefix}-fontsize)\` | \`var(${prefix}-lineheight)\` | \`var(${prefix}-fontweight)\` | ${s.figma.fontStyle} ${s.figma.fontSize}/${s.figma.lineHeight} |`);
  }
  tokenLines.push('', '## Estilos de efecto', '', '| Figma | Variable CSS | Valor |', '|---|---|---|');
  for (const e of effectStyles) tokenLines.push(`| ${e.name} | \`var(${e.cssVar})\` | \`${e.css.replace(/\|/g, '\\|')}\` |`);
  await writeFile(path.join(outDir, 'tokens.md'), `${tokenLines.join('\n')}\n`);

  /**
   * Reglas de `npx weaaare-ds check`, sacadas de las mismas fuentes que la documentación:
   * valores de las props (tipos), alias (JSDoc), elemento nativo de cada componente (tipos),
   * atributos obligatorios según una prop (contratos a11y: «Solo icono (Type=Icon)» + aria-label) y tokens.
   */
  async function checkRules(manifest) {
    const { icons } = await loadModule(path.join(componentsDir, 'Icon/icons.ts'));
    const camel = (s) => s.trim().toLowerCase().replace(/\s+(\w)/g, (_, c) => c.toUpperCase());
    const components = {};
    const natives = {};
    const aliases = {};
    const requires = [];
    for (const c of manifest) {
      for (const a of c.aliases) aliases[a] = c.exports[0];
      for (const [name, props] of Object.entries(c.props)) {
        const values = {};
        for (const [prop, p] of Object.entries(props)) {
          const type = (p.type ?? '').trim();
          if (/^'[^']*'(\s*\|\s*'[^']*')*$/.test(type)) values[prop] = [...type.matchAll(/'([^']*)'/g)].map((m) => m[1]);
          else if (type === 'IconName') values[prop] = Object.keys(icons);
        }
        const element = c.element.find((e) => e.name === name)?.element;
        components[name] = { doc: c.doc, element, values, required: Object.entries(props).filter(([, p]) => p.required).map(([n]) => n) };
        if (['button', 'input', 'select', 'textarea'].includes(element)) (natives[element] ??= []).push(name);
      }
      const own = c.element.find((e) => e.name === c.name)?.element;
      for (const r of c.a11y?.roles ?? []) {
        const when = r.part.match(/\((\w[\w ]*)=([^)]+)\)/);
        const label = (r.attrs ?? []).some((a) => a === 'aria-label' || a === 'aria-labelledby');
        if (!when || !label || r.element !== own) continue;
        requires.push({ component: c.name, when: { [camel(when[1])]: when[2].trim() }, anyOf: ['aria-label', 'aria-labelledby'], why: r.notes ?? r.part, doc: c.doc });
      }
    }
    const cssVars = [...tokens, ...effectStyles].map((t) => t.cssVar);
    for (const style of textStyles) {
      const prefix = `--${style.name.toLowerCase().replace(/[\s/]+/g, '-')}`;
      cssVars.push(...['fontsize', 'lineheight', 'fontweight'].map((part) => `${prefix}-${part}`));
    }
    return {
      package: pkg.name,
      version: pkg.version,
      styles: `${pkg.name}/styles.css`,
      components,
      aliases,
      natives,
      requires,
      tokens: cssVars,
      primitives: tokens.filter((t) => /primitiv/i.test(t.collection)).map((t) => t.cssVar),
    };
  }

  // ---------- 5. manifiesto, reglas de `check`, índice y bloque de AGENTS.md ----------
  await writeFile(path.join(outDir, 'components.json'), `${JSON.stringify({ package: pkg.name, version: pkg.version, components: manifest }, null, 2)}\n`);
  await writeFile(path.join(outDir, 'rules.json'), `${JSON.stringify(await checkRules(manifest), null, 2)}\n`);

  const componentIndex = manifest
    .map((c) => {
      const props = Object.entries(c.keyProps).map(([k, v]) => `${k}: ${v.join(' | ')}`).join('; ');
      const aka = c.aliases.length ? ` (también: ${c.aliases.join(', ')})` : '';
      return `- **${c.exports.join(', ')}**${aka}: ${c.summary}${props ? ` _${props}_` : ''}`;
    })
    .join('\n');
  const foundationIndex = foundations.map((f) => `\`foundations/${path.basename(f.out)}\``).join(' · ');

  const fill = (template) =>
    template
      .replaceAll('{{package}}', pkg.name)
      .replaceAll('{{version}}', pkg.version)
      .replaceAll('{{docsRoot}}', docsRoot)
      .replaceAll('{{rules}}', rulesMd)
      .replaceAll('{{components}}', componentIndex)
      .replaceAll('{{foundations}}', foundationIndex);
  await writeFile(path.join(outDir, 'agents-block.md'), fill(await readFile(path.join(root, 'scripts/agent-docs/agents-block.template.md'), 'utf8')));

  const llms = [
    `# ${pkg.name} ${pkg.version}`,
    '',
    `> ${pkg.description} Documentación de la versión instalada, generada de la misma fuente que Storybook. Lee la ficha de un componente antes de usarlo: no supongas props de memoria.`,
    '',
    '## Empieza aquí',
    '',
    '- [Introducción, instalación y reglas](index.md)',
    '- [Tokens](tokens.md): todas las variables CSS (máquina: [tokens.json](tokens.json))',
    '- [Manifiesto de componentes](components.json): props, historias, contrato de accesibilidad y tokens en JSON',
    '- `npx weaaare-ds check`: comprueba el código del proyecto con estas reglas ([rules.json](rules.json))',
    '',
    '## Componentes',
    '',
    ...manifest.map((c) => `- [${c.exports.join(', ')}](${c.doc}): ${c.summary}${c.aliases.length ? ` También: ${c.aliases.join(', ')}.` : ''}`),
    '',
    '## Fundamentos',
    '',
    ...foundations.map((f) => `- [${f.name}](foundations/${path.basename(f.out)})`),
    '',
  ].join('\n');
  await writeFile(path.join(outDir, 'llms.txt'), llms);

  console.log(`build-agent-docs: ${manifest.length} componentes, ${foundations.length} fundamentos → ${rel(outDir)}`);
} finally {
  await vite.close();
}
