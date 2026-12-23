#!/usr/bin/env node
/**
 * Comprueba que cada componente cumple su contrato de accesibilidad (skill /figma-to-code):
 *  - tiene <Nombre>.a11y.ts, <Nombre>.stories.tsx y <Nombre>.mdx;
 *  - el contrato está aprobado (`approval`);
 *  - el contrato cita una página de la ARIA APG (o explica por qué no hay patrón);
 *  - cada fila de teclado apunta a una historia que existe y tiene `play`;
 *  - esas historias comprueban también lo que anuncia el lector de pantalla (`withScreenReader`),
 *    y si el componente no tiene teclado, al menos una historia lo hace;
 *  - las desviaciones están aprobadas;
 *  - la ficha MDX pinta el contrato con <A11yContractDoc>.
 *
 * Los componentes de scripts/a11y-pending.mjs aún no tienen contrato. Comparando con la rama base:
 *  - la lista no puede crecer;
 *  - no se puede cambiar el código de un pendiente sin darle contrato (CSS, historias y fichas sí).
 *
 * Las carpetas de `foundations` (mismo archivo) son fundamentos, no componentes: no se comprueban.
 * Las de `parts` son piezas de otro componente: se auditan con él, que tiene que tener contrato.
 *
 * Uso: npm run a11y:check
 * La rama base es `origin/main`; se puede cambiar con la variable A11Y_BASE.
 */
import { execFileSync } from 'node:child_process';
import { readdir, readFile, access } from 'node:fs/promises';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import { foundations, parts, pendingA11y as pending } from './a11y-pending.mjs';

const root = path.resolve(import.meta.dirname, '..');
const componentsDir = path.join(root, 'src/components');


const exists = (p) => access(p).then(() => true, () => false);

const git = (...args) =>
  execFileSync('git', args, { cwd: root, encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'] });

/** Commit en el que la rama se separó de la base. Sin él no se puede comprobar nada: es un fallo. */
function baseCommit() {
  const base = process.env.A11Y_BASE || 'origin/main';
  try {
    return git('merge-base', base, 'HEAD').trim();
  } catch {
    console.error(`No se encuentra la rama base "${base}". Ejecuta \`git fetch origin\` (en CI, fetch-depth: 0).`);
    process.exit(1);
  }
}

/** La lista de pendientes tal como estaba en la base, o `null` si el archivo aún no existía. */
function basePending(commit) {
  if (!git('ls-tree', '--name-only', commit, '--', 'scripts/a11y-pending.mjs').trim()) return null;
  const source = git('show', `${commit}:scripts/a11y-pending.mjs`);
  const list = source.match(/new Set\(\[([\s\S]*?)\]\)/)?.[1] ?? '';
  return new Set([...list.matchAll(/['"](\w+)['"]/g)].map((m) => m[1]));
}

/** Archivos que cambian respecto a la base, incluidos los que aún no están en un commit. */
function changedFiles(commit) {
  const lines = (output) => output.split('\0').filter(Boolean);
  return [
    ...lines(git('diff', '--name-only', '--no-renames', '-z', commit, '--', 'src/components')),
    ...lines(git('ls-files', '--others', '--exclude-standard', '-z', '--', 'src/components')),
  ];
}

/** Código del componente: .ts y .tsx, salvo historias, material de la ficha y el propio contrato. */
const isCode = (file) => /\.tsx?$/.test(file) && !/\.(stories|docs|a11y)\.tsx?$/.test(file);

/**
 * Historias exportadas, si tienen `play` y si ese `play` comprueba el lector de pantalla,
 * leyendo el archivo de historias como texto.
 */
function parseStories(source) {
  const re = /^export const (\w+)\s*=\s*meta\.story\(/gm;
  const marks = [...source.matchAll(re)].map((m) => ({ name: m[1], index: m.index }));
  return new Map(
    marks.map((m, i) => {
      const body = source.slice(m.index, marks[i + 1]?.index ?? source.length);
      return [m.name, { play: /\bplay\s*:/.test(body), screenReader: /\bwithScreenReader\(/.test(body) }];
    }),
  );
}

async function checkComponent(name) {
  const dir = path.join(componentsDir, name);
  const file = (ext) => path.join(dir, `${name}${ext}`);
  const errors = [];

  for (const ext of ['.a11y.ts', '.stories.tsx', '.mdx']) {
    if (!(await exists(file(ext)))) errors.push(`falta ${name}${ext}`);
  }
  if (errors.length) return errors;

  const contract = (await import(pathToFileURL(file('.a11y.ts')).href)).default;
  if (!contract || typeof contract !== 'object') return [`${name}.a11y.ts no exporta el contrato por defecto`];
  if (contract.component !== name) errors.push(`component es "${contract.component}" y la carpeta "${name}"`);

  const { approval } = contract;
  if (!approval?.approvedBy || !/^\d{4}-\d{2}-\d{2}$/.test(approval.date ?? '')) {
    errors.push('contrato sin aprobar: falta approval con approvedBy y date (AAAA-MM-DD)');
  }

  const { apg } = contract;
  if (!apg?.consultedOn) errors.push('apg.consultedOn vacío: ¿se consultó la APG?');
  if (apg?.pattern) {
    if (!/^https:\/\/www\.w3\.org\/WAI\/ARIA\/apg\/patterns\/[\w-]+\/$/.test(apg.url ?? '')) {
      errors.push(`apg.url no es una página de patrón de la APG: ${apg.url}`);
    }
  } else if (!apg?.reason) {
    errors.push('sin patrón APG y sin apg.reason que lo explique');
  }
  for (const field of ['nativeElement']) if (!contract[field]) errors.push(`falta ${field}`);
  for (const field of ['roles', 'states', 'keyboard', 'focus', 'wcag', 'deviations', 'manualChecks']) {
    if (!Array.isArray(contract[field])) errors.push(`${field} debe ser una lista`);
  }
  if (errors.length) return errors;
  if (contract.wcag.length === 0) errors.push('wcag vacío');
  if (contract.manualChecks.length === 0) errors.push('manualChecks vacío');

  const stories = parseStories(await readFile(file('.stories.tsx'), 'utf8'));
  const withoutReader = new Set();
  for (const k of contract.keyboard) {
    const label = `tecla ${k.keys.map((key) => (key === ' ' ? 'Espacio' : key)).join(' / ')}`;
    const story = stories.get(k.story);
    if (!story) errors.push(`${label}: no existe la historia "${k.story}"`);
    else if (!story.play) errors.push(`${label}: la historia "${k.story}" no tiene play`);
    else if (!story.screenReader) withoutReader.add(k.story);
  }
  for (const story of withoutReader) {
    errors.push(`la historia de teclado "${story}" no comprueba lo que anuncia el lector (withScreenReader)`);
  }
  if (![...stories.values()].some((story) => story.screenReader)) {
    errors.push('ninguna historia comprueba lo que anuncia el lector de pantalla (withScreenReader)');
  }
  if (apg.pattern && contract.keyboard.length === 0) errors.push(`patrón ${apg.pattern} sin teclado en el contrato`);

  for (const d of contract.deviations) {
    if (!d.approvedBy || !d.date) errors.push(`desviación sin aprobar: "${d.apg}"`);
  }

  const mdx = await readFile(file('.mdx'), 'utf8');
  if (!/<A11yContractDoc\b/.test(mdx)) errors.push(`${name}.mdx no pinta el contrato con <A11yContractDoc>`);

  return errors;
}

const entries = await readdir(componentsDir, { withFileTypes: true });
const names = entries.filter((e) => e.isDirectory() && !e.name.startsWith('_')).map((e) => e.name).sort();

const base = baseCommit();
const before = basePending(base);
const changed = changedFiles(base);

let failed = 0;
for (const name of names) {
  if (foundations.has(name)) {
    console.log(`· ${name}: fundamento, sin contrato`);
    continue;
  }
  if (parts.has(name)) {
    const parent = parts.get(name);
    if (!names.includes(parent) || pending.has(parent)) {
      failed++;
      console.log(`✗ ${name}\n    - es una pieza de ${parent}, que no tiene contrato`);
    } else {
      console.log(`· ${name}: pieza de ${parent}, se audita con él`);
    }
    continue;
  }
  if (pending.has(name)) {
    const touched = changed.filter((file) => file.startsWith(`src/components/${name}/`));
    const code = touched.filter(isCode);
    const errors = [];
    if (before && !before.has(name)) {
      errors.push('se ha añadido a la lista de pendientes: no puede crecer. Redacta su contrato con /figma-to-code');
    }
    if (code.length) {
      errors.push(`cambia código sin contrato (${code.map((file) => path.basename(file)).join(', ')}): audítalo con /figma-to-code`);
    }
    if (errors.length) {
      failed++;
      console.log(`✗ ${name}`);
      for (const e of errors) console.log(`    - ${e}`);
    } else {
      console.log(`… ${name}: sin contrato, pendiente de auditar con /figma-to-code`);
      if (touched.length) console.log(`    ! tiene cambios que nadie comprueba: ${touched.map((file) => path.basename(file)).join(', ')}`);
    }
    continue;
  }
  const errors = await checkComponent(name);
  if (errors.length) {
    failed++;
    console.log(`✗ ${name}`);
    for (const e of errors) console.log(`    - ${e}`);
  } else {
    console.log(`✓ ${name}`);
  }
}
for (const name of pending) {
  if (!names.includes(name)) console.log(`! "${name}" está en pending pero no existe: quítalo de la lista`);
}

const withoutContract = names.filter((name) => pending.has(name)).length;
if (failed) {
  console.error(`\n${failed} componente(s) no cumplen las reglas de accesibilidad.`);
  process.exit(1);
}
console.log(`\nContratos de accesibilidad: ${names.filter((name) => !foundations.has(name) && !parts.has(name)).length - withoutContract} cumplen, ${withoutContract} SIN CONTRATO (no se comprueban).`);
