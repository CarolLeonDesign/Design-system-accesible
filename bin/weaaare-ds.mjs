#!/usr/bin/env node
/**
 * CLI de @carolleondesign/design-system para los proyectos que lo instalan.
 *
 *   npx weaaare-ds agents-md           Escribe o actualiza en AGENTS.md el bloque que dice a los
 *                                      agentes de IA dónde está la documentación de esta versión.
 *   npx weaaare-ds agents-md --check   Falla si el bloque falta o es de otra versión (para CI).
 *   npx weaaare-ds agents-md --file X  Usa otro archivo en vez de AGENTS.md (p. ej. CLAUDE.md).
 *   npx weaaare-ds docs                Imprime la ruta de la documentación instalada.
 *
 * Solo toca lo que hay entre los marcadores BEGIN/END:weaaare-ds-agent-rules. El texto del bloque
 * viene en el propio paquete (lib/docs/agents-block.md), generado con la documentación.
 * Sin dependencias.
 */
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

// fileURLToPath y no import.meta.dirname: funciona también en Node < 20.11
const pkgDir = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const pkg = JSON.parse(readFileSync(path.join(pkgDir, 'package.json'), 'utf8'));
const docsDir = path.join(pkgDir, 'lib/docs');
const BEGIN = /<!-- BEGIN:weaaare-ds-agent-rules[^>]*-->/;
const END = '<!-- END:weaaare-ds-agent-rules -->';

const [command, ...args] = process.argv.slice(2);
const flag = (name) => args.includes(name);
const option = (name) => {
  const i = args.indexOf(name);
  return i === -1 ? undefined : args[i + 1];
};

function help(code = 0) {
  console.log(`${pkg.name} ${pkg.version}

Uso:
  npx weaaare-ds agents-md [--check] [--file AGENTS.md]
  npx weaaare-ds docs`);
  process.exit(code);
}

if (command === 'docs') {
  console.log(path.relative(process.cwd(), docsDir) || docsDir);
  process.exit(0);
}
if (command !== 'agents-md') help(command && command !== '--help' && command !== '-h' ? 1 : 0);

const blockFile = path.join(docsDir, 'agents-block.md');
if (!existsSync(blockFile)) {
  console.error(`No está ${path.relative(process.cwd(), blockFile)}: el paquete está incompleto. Reinstálalo.`);
  process.exit(1);
}
const target = path.resolve(option('--file') ?? 'AGENTS.md');
// El bloque viene con la ruta de un proyecto normal (node_modules/<paquete>/lib/docs). Se cambia por
// la ruta real desde la carpeta del archivo, que en un monorepo puede ser otra (apps/web/node_modules/…).
// Si existe la ruta habitual se usa esa (con pnpm, import.meta.url apunta al almacén .pnpm).
const usual = `node_modules/${pkg.name}/lib/docs`;
// Si no, la del node_modules desde el que se ejecuta (`cd apps/web && npx weaaare-ds agents-md --file ../../AGENTS.md`).
const fromCwd = path.join(process.cwd(), usual);
const docsFromTarget = existsSync(path.join(path.dirname(target), usual))
  ? usual
  : path
      .relative(path.dirname(target), existsSync(fromCwd) ? fromCwd : docsDir)
      .split(path.sep)
      .join('/');
const block = readFileSync(blockFile, 'utf8').trim().replaceAll(`node_modules/${pkg.name}/lib/docs`, docsFromTarget);
const name = path.relative(process.cwd(), target);
const current = existsSync(target) ? readFileSync(target, 'utf8') : '';

/** Contenido de `current` con el bloque puesto o cambiado. */
function withBlock(text) {
  const start = text.search(BEGIN);
  if (start === -1) return text.trim() ? `${text.trimEnd()}\n\n${block}\n` : `${block}\n`;
  const endAt = text.indexOf(END, start);
  if (endAt === -1) {
    console.error(`${name}: hay un BEGIN:weaaare-ds-agent-rules sin su END. Arréglalo a mano.`);
    process.exit(1);
  }
  return `${text.slice(0, start)}${block}${text.slice(endAt + END.length)}`;
}

const next = withBlock(current);

if (flag('--check')) {
  if (next !== current) {
    console.error(`${name}: el bloque de ${pkg.name} falta o no es de la versión ${pkg.version}. Ejecuta: npx weaaare-ds agents-md`);
    process.exit(1);
  }
  console.log(`${name}: bloque de ${pkg.name} ${pkg.version} al día.`);
  process.exit(0);
}

if (next === current) {
  console.log(`${name}: ya estaba al día (${pkg.name} ${pkg.version}).`);
} else {
  writeFileSync(target, next);
  console.log(`${name}: ${current ? 'actualizado' : 'creado'} el bloque de ${pkg.name} ${pkg.version}.`);
}

// Claude Code lee CLAUDE.md, no AGENTS.md: avisa si no lo importa
const claude = path.join(path.dirname(target), 'CLAUDE.md');
if (path.basename(target) === 'AGENTS.md' && existsSync(claude) && !readFileSync(claude, 'utf8').includes('@AGENTS.md')) {
  console.log('Aviso: CLAUDE.md no importa AGENTS.md. Añade la línea «@AGENTS.md» a CLAUDE.md para que Claude Code lo lea.');
}
