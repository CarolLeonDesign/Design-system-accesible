// Ajusta los tipos de lib/ después de `tsc -p tsconfig.lib.json`, para que funcionen en
// cualquier proyecto que instale la librería:
// - Quita los imports de CSS (`import './Button.css'`): solo tienen sentido para Vite, y esos
//   archivos no se publican (todo el CSS va junto en lib/style.css).
// - Añade `.js` a los imports relativos (`from './Button'` → `from './Button.js'`), que es lo
//   que exige TypeScript con `moduleResolution: node16/nodenext` en paquetes ESM.
import { readdir, readFile, writeFile } from 'node:fs/promises';
import path from 'node:path';

const outDir = path.join(import.meta.dirname, '..', 'lib');
const cssImport = /^import\s+['"][^'"]+\.css['"];?\r?\n/gm;
const relativeSpecifier = /(from\s+|import\()(['"])(\.{1,2}\/[^'"]+?)(?<!\.js)\2/g;

let changed = 0;
for (const entry of await readdir(outDir, { recursive: true })) {
  if (!entry.endsWith('.d.ts')) continue;
  const file = path.join(outDir, entry);
  const source = await readFile(file, 'utf8');
  const result = source
    .replace(cssImport, '')
    .replace(relativeSpecifier, (_, keyword, quote, specifier) => `${keyword}${quote}${specifier}.js${quote}`);
  if (result !== source) {
    await writeFile(file, result);
    changed++;
  }
}
console.log(`clean-lib-types: ${changed} archivos .d.ts ajustados`);
