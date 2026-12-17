#!/usr/bin/env node
/**
 * Comprueba la documentación para agentes que genera scripts/build-agent-docs.mjs antes de publicarla:
 *  - cada componente exportado en src/index.ts tiene su ficha, y el índice y el bloque de AGENTS.md los listan todos;
 *  - ningún .md tiene JSX sin convertir, `[object Object]` ni `undefined` fuera de los bloques de código;
 *  - los enlaces relativos llevan a archivos que existen;
 *  - cada `--token` citado existe en src/tokens/tokens.ts;
 *  - la versión de todos los archivos es la de package.json;
 *  - los ejemplos de código usan valores de props que existen (con las reglas de `npx weaaare-ds check`),
 *    para que la ficha no enseñe un valor que el componente ya no acepta;
 *  - el índice (llms.txt) cabe en su presupuesto y el bloque de AGENTS.md tiene menos de 60 líneas
 *    y la orden de comprobar con `npx weaaare-ds check`.
 *
 * Uso: npm run check:agent-docs   (después de npm run build:lib)
 */
import { readdir, readFile, access } from 'node:fs/promises';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import { exportedComponents } from './agent-docs/exports.mjs';
import { check } from './cli/check.mjs';

const root = path.resolve(import.meta.dirname, '..');
const docsDir = path.join(root, 'lib/docs');
const pkg = JSON.parse(await readFile(path.join(root, 'package.json'), 'utf8'));
const exists = (p) => access(p).then(() => true, () => false);
const rel = (p) => path.relative(root, p);

/** Tamaño máximo en bytes: son índices que el agente carga enteros, no documentación. */
const BUDGET = { 'llms.txt': 8_000, 'agents-block.md': 6_000 };
/** El bloque de AGENTS.md se lee en cada tarea: es un índice que cabe en una pantalla. */
const BLOCK_MAX_LINES = 60;

const errors = [];
const fail = (file, message) => errors.push(`${rel(file)}: ${message}`);

if (!(await exists(docsDir))) {
  console.error('No hay lib/docs: ejecuta antes npm run build:lib.');
  process.exit(1);
}

// Componentes publicados (las carpetas que exporta src/index.ts)
const folders = new Set((await exportedComponents(root)).keys());

// tokens.ts no importa nada: Node lo lee directamente (type stripping)
const { tokens, textStyles, effectStyles } = await import(pathToFileURL(path.join(root, 'src/tokens/tokens.ts')).href);
const knownVars = new Set([...tokens, ...effectStyles].map((t) => t.cssVar));
// Los estilos de texto son tres variables por estilo (`--text-s-bold-fontsize`…); `--text-s-bold` no existe
for (const style of textStyles) {
  const prefix = `--${style.name.toLowerCase().replace(/[\s/]+/g, '-')}`;
  for (const part of ['fontsize', 'lineheight', 'fontweight']) knownVars.add(`${prefix}-${part}`);
}

const files = (await readdir(docsDir, { recursive: true })).map((f) => path.join(docsDir, f)).filter((f) => /\.(md|txt)$/.test(f));
const rules = JSON.parse(await readFile(path.join(docsDir, 'rules.json'), 'utf8').catch(() => '{}'));
if (rules.version !== pkg.version) fail(path.join(docsDir, 'rules.json'), `versión ${rules.version} y package.json dice ${pkg.version}`);
const snippets = [];

for (const folder of folders) {
  if (!(await exists(path.join(docsDir, 'components', `${folder}.md`)))) fail(path.join(docsDir, 'components'), `falta ${folder}.md`);
}

/** Quita los bloques de código y el código en línea, donde el JSX y los nombres sí van. */
const prose = (md) => md.replace(/```[\s\S]*?```/g, '').replace(/`[^`\n]*`/g, '');

for (const file of files) {
  if (!(await exists(file))) {
    fail(file, 'no existe');
    continue;
  }
  const md = await readFile(file, 'utf8');
  const text = prose(md);
  const name = path.basename(file);

  if (/<[A-Z][A-Za-z]*[\s/>]/.test(text)) fail(file, `JSX sin convertir: ${text.match(/<[A-Z][A-Za-z]*[\s/>][^\n]{0,40}/)[0]}`);
  if (text.includes('[object Object]')) fail(file, 'contiene [object Object]');
  if (/\bundefined\b/.test(text)) fail(file, 'contiene «undefined»');

  // Versión
  if (name.endsWith('.md') && name !== 'agents-block.md') {
    const version = md.match(/^version: "([^"]+)"$/m)?.[1];
    if (version !== pkg.version) fail(file, `versión ${version} y package.json dice ${pkg.version}`);
  }
  if ((name === 'agents-block.md' || name === 'llms.txt') && !md.includes(pkg.version)) {
    fail(file, `no dice la versión ${pkg.version}`);
  }

  // Enlaces relativos
  for (const [, url] of md.matchAll(/\]\(([^)\s]+)\)/g)) {
    if (/^(https?:|mailto:|#)/.test(url)) continue;
    const target = url.startsWith('node_modules/')
      ? path.join(root, url.replace(`node_modules/${pkg.name}/`, ''))
      : path.resolve(path.dirname(file), url.split('#')[0]);
    if (!(await exists(target))) fail(file, `enlace roto: ${url}`);
  }
  // Rutas de la documentación citadas en código (`components/Button.md`, `node_modules/…`)
  for (const [, p] of md.matchAll(/`((?:node_modules\/[^`]+\/lib\/docs\/)?(?:components|foundations)\/[\w-]+\.md)`/g)) {
    const target = path.join(docsDir, p.replace(/^node_modules\/[^`]+\/lib\/docs\//, ''));
    if (!(await exists(target))) fail(file, `ruta citada que no existe: ${p}`);
  }

  // Tokens
  // (`--icon-*` es una familia y `--token`, un marcador de ejemplo)
  for (const [, cssVar] of md.matchAll(/(?<![\w-])(--[a-z][a-z0-9-]*[a-z0-9])\b(?!-\*)/g)) {
    if (!knownVars.has(cssVar) && !/^--(token|docs|swatch|check|help|file)$/.test(cssVar)) fail(file, `token que no existe: ${cssVar}`);
  }

  // Ejemplos de código: se comprueban después, todos juntos
  for (const m of md.matchAll(/```(?:tsx|jsx)\n([\s\S]*?)```/g)) {
    snippets.push({ file: `${file}#L${md.slice(0, m.index).split('\n').length}.tsx`, text: m[1] });
  }

  if (BUDGET[name] && Buffer.byteLength(md) > BUDGET[name]) fail(file, `${Buffer.byteLength(md)} bytes; el máximo es ${BUDGET[name]}`);
}

// El índice y el bloque de AGENTS.md listan exactamente los componentes publicados
const blockFile = path.join(docsDir, 'agents-block.md');
const lists = {
  [path.join(docsDir, 'llms.txt')]: (md) => [...md.matchAll(/components\/(\w+)\.md/g)].map((m) => m[1]),
  [blockFile]: (md) => [...md.slice(md.indexOf('## Componentes')).matchAll(/^- \*\*(\w+)/gm)].map((m) => m[1]),
};
for (const [file, listedIn] of Object.entries(lists)) {
  const md = await readFile(file, 'utf8').catch(() => '');
  const listed = new Set(listedIn(md));
  for (const folder of folders) if (!listed.has(folder)) fail(file, `no lista ${folder}`);
  for (const folder of listed) if (!folders.has(folder)) fail(file, `lista ${folder}, que no se publica`);
}

const block = await readFile(blockFile, 'utf8').catch(() => '');
if (!/^<!-- BEGIN:weaaare-ds-agent-rules v[\d.]+[^>]*-->[\s\S]*<!-- END:weaaare-ds-agent-rules -->\s*$/.test(block)) {
  fail(blockFile, 'no tiene los marcadores BEGIN/END');
}
const blockLines = block.trimEnd().split('\n').length;
if (blockLines >= BLOCK_MAX_LINES) fail(blockFile, `${blockLines} líneas; tiene que caber en menos de ${BLOCK_MAX_LINES}`);
if (!block.includes('no está terminada hasta que `npx weaaare-ds check` pase')) fail(blockFile, 'falta la orden de comprobar con `npx weaaare-ds check`');

// Valores de props en los ejemplos (los do's y don'ts también: los valores tienen que existir)
const { problems } = check({ cwd: root, rules, sources: snippets });
for (const p of problems.filter((x) => x.kind === 'prop' || x.kind === 'import')) fail(path.join(root, p.file), `línea ${p.line} del ejemplo: ${p.message}`);

if (errors.length) {
  console.error(`Documentación para agentes: ${errors.length} problema(s)\n${errors.map((e) => `  - ${e}`).join('\n')}`);
  process.exit(1);
}
console.log(`Documentación para agentes: OK (${files.length} archivos, ${snippets.length} ejemplos, ${folders.size} componentes, versión ${pkg.version}).`);
