#!/usr/bin/env node
/**
 * Comprueba que cada componente cumple su contrato de accesibilidad (skill /figma-to-code):
 *  - tiene <Nombre>.a11y.ts, <Nombre>.stories.tsx y <Nombre>.mdx;
 *  - el contrato cita una página de la ARIA APG (o explica por qué no hay patrón);
 *  - cada fila de teclado apunta a una historia que existe y tiene `play`;
 *  - esas historias comprueban también lo que anuncia el lector de pantalla (`withScreenReader`),
 *    y si el componente no tiene teclado, al menos una historia lo hace;
 *  - las desviaciones están aprobadas;
 *  - la ficha MDX pinta el contrato con <A11yContractDoc>.
 *
 * Uso: npm run a11y:check
 */
import { readdir, readFile, access } from 'node:fs/promises';
import path from 'node:path';
import { pathToFileURL } from 'node:url';

const root = path.resolve(import.meta.dirname, '..');
const componentsDir = path.join(root, 'src/components');

/**
 * Componentes que aún no se han adaptado al estándar. Se van quitando a medida que se auditan
 * con /figma-to-code. No añadas componentes nuevos aquí.
 */
const pending = new Set([
  'Availability',
  'Icon',
  'MapSeats',
  'MapZones',
  'NavBar',
  'Notification',
  'SeatsTypes',
  'TextField',
  'Ticket',
  'TimerAdvice',
  'Tooltip',
]);

const exists = (p) => access(p).then(() => true, () => false);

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

let failed = 0;
for (const name of names) {
  if (pending.has(name)) {
    console.log(`… ${name}: pendiente de auditar con /figma-to-code`);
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

if (failed) {
  console.error(`\n${failed} componente(s) no cumplen su contrato de accesibilidad.`);
  process.exit(1);
}
console.log(`\nContratos de accesibilidad: OK (${names.length - pending.size} comprobados, ${pending.size} pendientes).`);
