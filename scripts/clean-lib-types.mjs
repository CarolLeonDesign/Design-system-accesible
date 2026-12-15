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
  let result = source
    .replace(cssImport, '')
    .replace(relativeSpecifier, (_, keyword, quote, specifier) => `${keyword}${quote}${specifier}.js${quote}`);
  const folder = entry.match(/^components[\\/]([^\\/]+)[\\/]/)?.[1];
  if (folder) {
    const doc = path.relative(path.dirname(file), path.join(outDir, 'docs/components', `${folder}.md`)).split(path.sep).join('/');
    const see = ` * @see Documentación completa (props, ejemplos, accesibilidad, tokens): ${doc}`;
    // JSDoc de una línea (`/** Campo de texto… */`) → varias líneas, para poder añadir el @see
    result = result.replace(/\/\*\* (.+?) \*\/\n(export declare function [A-Z])/g, '/**\n * $1\n */\n$2');
    result = result.replace(/(\/\*\*[\s\S]*?)\n \*\/\n(export declare function [A-Z])/g, (match, doc_, decl) =>
      match.includes('@see Documentación') ? match : `${doc_}\n${see}\n */\n${decl}`,
    );
    result = result.replace(/(^|\n)(export declare function [A-Z])/g, (match, nl, decl, offset, all) =>
      all.slice(Math.max(0, offset - 4), offset + nl.length).includes('*/') ? match : `${nl}/**\n${see}\n */\n${decl}`,
    );
  }
  if (result !== source) {
    await writeFile(file, result);
    changed++;
  }
}
console.log(`clean-lib-types: ${changed} archivos .d.ts ajustados`);
