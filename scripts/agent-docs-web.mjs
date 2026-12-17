#!/usr/bin/env node
/**
 * Publica la documentación para agentes también en el Storybook desplegado (Vercel), para los
 * agentes que no tienen el paquete instalado (lo consultan por URL o están decidiendo si usarlo).
 *
 *   storybook-static/llms.txt     el índice, en la raíz, como pide el formato llms.txt
 *   storybook-static/docs/…       las fichas, los fundamentos, los tokens y los JSON (lib/docs sin el bloque de AGENTS.md)
 *
 * Es la misma documentación que va en el paquete, de la versión de package.json. Quien tiene el
 * paquete instalado debe leer la suya, en node_modules: por eso el índice web lo dice al principio.
 *
 * Uso: node scripts/agent-docs-web.mjs   (después de build-storybook y build:agent-docs; lo llama `npm run build:web`)
 */
import { cp, readFile, rm, writeFile, access } from 'node:fs/promises';
import path from 'node:path';

const root = path.resolve(import.meta.dirname, '..');
const pkg = JSON.parse(await readFile(path.join(root, 'package.json'), 'utf8'));
const docsDir = path.join(root, 'lib/docs');
const outDir = path.join(root, 'storybook-static');
const exists = (p) => access(p).then(() => true, () => false);

for (const [dir, how] of [[docsDir, 'npm run build:agent-docs'], [outDir, 'npm run build-storybook']]) {
  if (!(await exists(dir))) {
    console.error(`No está ${path.relative(root, dir)}: ejecuta antes ${how}.`);
    process.exit(1);
  }
}

const webDocs = path.join(outDir, 'docs');
await rm(webDocs, { recursive: true, force: true });
// El bloque de AGENTS.md lleva rutas de node_modules: en la web no sirve
await cp(docsDir, webDocs, { recursive: true, filter: (src) => path.basename(src) !== 'agents-block.md' });

const llms = await readFile(path.join(docsDir, 'llms.txt'), 'utf8');
const note = [
  `> Esta es la documentación de la versión ${pkg.version}, publicada con el Storybook. Si tu proyecto ya instala ${pkg.name}, lee la de tu versión en \`node_modules/${pkg.name}/lib/docs/\` y añádela a tu AGENTS.md con \`npx weaaare-ds agents-md\`.`,
].join('\n');
// Tras el título y la descripción (las dos primeras líneas con contenido) va la nota
const [title, blank, summary, ...rest] = llms.split('\n');
const withNote = [title, blank, summary, '', note, ...rest].join('\n');
await writeFile(path.join(webDocs, 'llms.txt'), withNote);
// En la raíz, los enlaces relativos apuntan a docs/
await writeFile(path.join(outDir, 'llms.txt'), withNote.replace(/\]\((?!https?:|#|\/)([^)]+)\)/g, '](docs/$1)'));

console.log(`agent-docs-web: ${path.relative(root, outDir)}/llms.txt y ${path.relative(root, webDocs)}/ (${pkg.name} ${pkg.version})`);
