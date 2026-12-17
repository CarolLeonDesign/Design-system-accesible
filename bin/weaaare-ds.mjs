#!/usr/bin/env node
/**
 * CLI de @carolleondesign/design-system para los proyectos que lo instalan (y sus agentes de IA).
 *
 *   npx weaaare-ds check [archivos…] [--json]  Revisa el código con las reglas del sistema (ver lib/cli/check.mjs).
 *   npx weaaare-ds docs <Componente>           Imprime la ficha de un componente (acepta alias: Input → TextField).
 *   npx weaaare-ds docs                        Lista la documentación instalada y dónde está.
 *   npx weaaare-ds search <texto>              Busca en toda la documentación.
 *   npx weaaare-ds tokens [filtro]             Lista los tokens (variables CSS) con su valor.
 *   npx weaaare-ds exports                     Lista lo que exporta la librería.
 *   npx weaaare-ds agents-md [--check] [--file AGENTS.md]
 *                                              Escribe o actualiza en AGENTS.md el bloque para agentes de IA
 *                                              (y crea CLAUDE.md con «@AGENTS.md» si no existe).
 *
 * Todo sale de lib/docs/, que se genera con la documentación de Storybook en cada versión.
 * Sin dependencias: el analizador de `check` va empaquetado en lib/cli/check.mjs.
 */
import { existsSync, readFileSync, readdirSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

// fileURLToPath y no import.meta.dirname: funciona también en Node < 20.11
const pkgDir = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const pkg = JSON.parse(readFileSync(path.join(pkgDir, 'package.json'), 'utf8'));
const docsDir = path.join(pkgDir, 'lib/docs');
const BEGIN = /<!-- BEGIN:weaaare-ds-agent-rules(?: v([^ ]+))?[^>]*-->/;
const END = '<!-- END:weaaare-ds-agent-rules -->';

const [command, ...args] = process.argv.slice(2);
const flag = (name) => args.includes(name);
const option = (name) => {
  const i = args.indexOf(name);
  return i === -1 ? undefined : args[i + 1];
};
const positional = args.filter((a, i) => !a.startsWith('--') && !(i > 0 && args[i - 1] === '--file'));
const rel = (p) => path.relative(process.cwd(), p) || '.';

function help(code = 0) {
  console.log(`${pkg.name} ${pkg.version}

Uso:
  npx weaaare-ds check [archivos…] [--json]   revisa el código (valores a mano, tokens, props, accesibilidad)
  npx weaaare-ds docs [Componente]            ficha de un componente (o la lista de fichas)
  npx weaaare-ds search <texto>               busca en la documentación
  npx weaaare-ds tokens [filtro]              tokens con su valor
  npx weaaare-ds exports                      lo que exporta la librería
  npx weaaare-ds agents-md [--check] [--file AGENTS.md]`);
  process.exit(code);
}

function readDocs(file) {
  const p = path.join(docsDir, file);
  if (!existsSync(p)) {
    console.error(`No está ${rel(p)}: el paquete está incompleto. Reinstálalo.`);
    process.exit(1);
  }
  return readFileSync(p, 'utf8');
}
const rules = () => JSON.parse(readDocs('rules.json'));
const norm = (s) => s.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase().replace(/[\s_-]+/g, '');

const commands = {
  async check() {
    const { check } = await import(pathToFileURL(path.join(pkgDir, 'lib/cli/check.mjs')).href);
    const r = rules();
    const { files, problems } = check({ cwd: process.cwd(), args: positional, rules: r });
    const block = agentsBlockVersion();
    if (block && block !== pkg.version) {
      problems.push({ level: 'aviso', kind: 'agents-md', file: 'AGENTS.md', line: 0, message: `el bloque de ${pkg.name} es de la versión ${block} y está instalada la ${pkg.version}. Ejecuta: npx weaaare-ds agents-md` });
    }
    problems.sort((a, b) => a.file.localeCompare(b.file) || a.line - b.line);
    const errors = problems.filter((p) => p.level === 'error');
    if (flag('--json')) {
      console.log(JSON.stringify({ package: pkg.name, version: pkg.version, files, problems }, null, 2));
    } else {
      for (const p of problems) console.log(`${p.file}${p.line ? `:${p.line}` : ''}  ${p.level}  ${p.message}`);
      const warnings = problems.length - errors.length;
      console.log(
        problems.length
          ? `\n${errors.length} ${errors.length === 1 ? 'error' : 'errores'} y ${warnings} ${warnings === 1 ? 'aviso' : 'avisos'} en ${files} archivos (${pkg.name} ${pkg.version}).`
          : `${files} archivos revisados: sin problemas (${pkg.name} ${pkg.version}).`,
      );
    }
    process.exit(errors.length ? 1 : 0);
  },

  docs() {
    const name = positional[0];
    if (!name) {
      console.log(`Documentación de ${pkg.name} ${pkg.version} en ${rel(docsDir)}\n`);
      console.log(readDocs('llms.txt'));
      return;
    }
    const r = rules();
    const manifest = JSON.parse(readDocs('components.json')).components;
    const n = norm(name.replace(/\.md$/, ''));
    const byComponent = manifest.find((c) => norm(c.name) === n || c.exports.some((e) => norm(e) === n));
    const aliased = !byComponent && Object.entries(r.aliases).find(([a]) => norm(a) === n);
    const component = byComponent ?? (aliased && manifest.find((c) => c.exports.includes(aliased[1])));
    if (component) {
      if (aliased) console.log(`«${name}» en esta librería es ${aliased[1]}.\n`);
      console.log(readDocs(component.doc));
      return;
    }
    const pages = ['index.md', 'tokens.md', ...readdirSync(path.join(docsDir, 'foundations')).map((f) => `foundations/${f}`)];
    const page = pages.find((p) => norm(path.basename(p, '.md')) === n || (n === 'introduccion' && p === 'index.md'));
    if (page) {
      console.log(readDocs(page));
      return;
    }
    console.error(`«${name}» no existe en ${pkg.name} ${pkg.version}. Componentes: ${manifest.flatMap((c) => c.exports).join(', ')}.`);
    console.error('Si la librería no lo tiene, usa el elemento HTML nativo con tokens y avisa al equipo del sistema de diseño.');
    process.exit(1);
  },

  search() {
    const terms = positional.map(norm).filter(Boolean);
    if (!terms.length) help(1);
    const files = readdirSync(docsDir, { recursive: true }).filter((f) => f.endsWith('.md') && f !== 'agents-block.md');
    // Primero las líneas con todas las palabras; si no hay, las que tienen más
    const hits = files.sort().flatMap((f) =>
      readFileSync(path.join(docsDir, f), 'utf8')
        .split('\n')
        .map((line, i) => ({ f, i, line, score: terms.filter((term) => norm(line).includes(term)).length }))
        .filter((h) => h.score > 0),
    );
    const best = Math.max(0, ...hits.map((h) => h.score));
    const shown = hits.filter((h) => h.score === best).slice(0, 60);
    if (!shown.length) {
      console.log(`Nada para «${positional.join(' ')}». Prueba con otra palabra o mira el índice: npx weaaare-ds docs`);
      process.exit(1);
    }
    if (best < terms.length) console.log(`Ninguna línea tiene todas las palabras; estas tienen ${best} de ${terms.length}:\n`);
    for (const h of shown) console.log(`${h.f}:${h.i + 1}: ${h.line.trim().slice(0, 200)}`);
    if (shown.length === 60) console.log('… (hay más: afina la búsqueda)');
    console.log(`\nLas rutas son relativas a ${rel(docsDir)}. Para una ficha entera: npx weaaare-ds docs <Componente>`);
  },

  tokens() {
    const { tokens, effectStyles, textStyles } = JSON.parse(readDocs('tokens.json'));
    const primitives = new Set(rules().primitives);
    const f = norm(positional.join(' '));
    const rows = [
      ...tokens.map((t) => [t.cssVar, t.value, t.name, t.collection]),
      ...effectStyles.map((e) => [e.cssVar, e.css, e.name, 'Efectos']),
      ...textStyles.flatMap((s) => {
        const prefix = `--${s.name.toLowerCase().replace(/[\s/]+/g, '-')}`;
        return [['fontsize', s.figma.fontSize], ['lineheight', s.figma.lineHeight], ['fontweight', s.figma.fontStyle]].map(([part, v]) => [`${prefix}-${part}`, String(v), s.name, 'Estilos de texto']);
      }),
    ].filter((row) => !f || row.some((cell) => norm(String(cell)).includes(f)));
    for (const [cssVar, value, name, collection] of rows) {
      console.log(`var(${cssVar})  ${value}  · ${name} [${collection}]${primitives.has(cssVar) ? ' · primitivo: mejor el semántico' : ''}`);
    }
    console.log(`\n${rows.length} tokens${f ? ` con «${positional.join(' ')}»` : ''} (${pkg.name} ${pkg.version}).`);
  },

  exports() {
    const r = rules();
    for (const [name, c] of Object.entries(r.components)) console.log(`${name}  →  ${c.doc}`);
    console.log(`\nimport { … } from '${pkg.name}';  ·  import '${r.styles}'; (una vez)`);
  },

  'agents-md'() {
    const blockText = readDocs('agents-block.md');
    const target = path.resolve(option('--file') ?? 'AGENTS.md');
    // El bloque viene con la ruta de un proyecto normal (node_modules/<paquete>/lib/docs). Se cambia por
    // la ruta real desde la carpeta del archivo, que en un monorepo puede ser otra (apps/web/node_modules/…).
    // Si existe la ruta habitual se usa esa (con pnpm, import.meta.url apunta al almacén .pnpm).
    const usual = `node_modules/${pkg.name}/lib/docs`;
    // Si no, la del node_modules desde el que se ejecuta (`cd apps/web && npx weaaare-ds agents-md --file ../../AGENTS.md`).
    const fromCwd = path.join(process.cwd(), usual);
    const docsFromTarget = existsSync(path.join(path.dirname(target), usual))
      ? usual
      : path.relative(path.dirname(target), existsSync(fromCwd) ? fromCwd : docsDir).split(path.sep).join('/');
    const block = blockText.trim().replaceAll(usual, docsFromTarget);
    const name = rel(target);
    const current = existsSync(target) ? readFileSync(target, 'utf8') : '';

    const start = current.search(BEGIN);
    let next;
    if (start === -1) next = current.trim() ? `${current.trimEnd()}\n\n${block}\n` : `${block}\n`;
    else {
      const endAt = current.indexOf(END, start);
      if (endAt === -1) {
        console.error(`${name}: hay un BEGIN:weaaare-ds-agent-rules sin su END. Arréglalo a mano.`);
        process.exit(1);
      }
      next = `${current.slice(0, start)}${block}${current.slice(endAt + END.length)}`;
    }

    if (flag('--check')) {
      if (next !== current) {
        console.error(`${name}: el bloque de ${pkg.name} falta o no es de la versión ${pkg.version}. Ejecuta: npx weaaare-ds agents-md`);
        process.exit(1);
      }
      console.log(`${name}: bloque de ${pkg.name} ${pkg.version} al día.`);
      return;
    }
    if (next === current) console.log(`${name}: ya estaba al día (${pkg.name} ${pkg.version}).`);
    else {
      writeFileSync(target, next);
      console.log(`${name}: ${current ? 'actualizado' : 'creado'} el bloque de ${pkg.name} ${pkg.version}.`);
    }

    // Claude Code lee CLAUDE.md, no AGENTS.md: se crea importándolo, o se avisa si ya existe sin importarlo
    if (path.basename(target) !== 'AGENTS.md') return;
    const claude = path.join(path.dirname(target), 'CLAUDE.md');
    if (!existsSync(claude)) {
      writeFileSync(claude, '@AGENTS.md\n');
      console.log(`${rel(claude)}: creado con «@AGENTS.md», para que Claude Code lea AGENTS.md.`);
    } else if (!readFileSync(claude, 'utf8').includes('@AGENTS.md')) {
      console.log('Aviso: CLAUDE.md no importa AGENTS.md. Añade la línea «@AGENTS.md» a CLAUDE.md para que Claude Code lo lea.');
    }
  },
};

/** Versión del bloque de AGENTS.md del proyecto, si lo tiene. */
function agentsBlockVersion() {
  const file = path.resolve('AGENTS.md');
  if (!existsSync(file)) return null;
  return readFileSync(file, 'utf8').match(BEGIN)?.[1] ?? null;
}

if (!command || command === '--help' || command === '-h') help(0);
if (!commands[command]) help(1);
await commands[command]();
