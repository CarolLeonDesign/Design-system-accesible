/**
 * Componentes que publica el paquete, leyendo src/index.ts con @babel/parser (no con una regex,
 * para que un export en varias líneas no se pierda en silencio).
 * @returns {Map<string, { name: string, file: string }[]>} carpeta de src/components → componentes
 */
import { readFile } from 'node:fs/promises';
import path from 'node:path';
import { parse } from '@babel/parser';

export async function exportedComponents(root) {
  const source = await readFile(path.join(root, 'src/index.ts'), 'utf8');
  const ast = parse(source, { sourceType: 'module', plugins: ['typescript'] });
  const out = new Map();
  for (const node of ast.program.body) {
    if (node.type !== 'ExportNamedDeclaration' || node.exportKind === 'type' || !node.source) continue;
    const spec = node.source.value.match(/^\.\/components\/(.+)$/)?.[1];
    if (!spec) continue;
    const folder = spec.split('/')[0];
    for (const s of node.specifiers) {
      const name = s.exported.name;
      if (s.exportKind === 'type' || !/^[A-Z]/.test(name)) continue;
      if (!out.has(folder)) out.set(folder, []);
      out.get(folder).push({ name, file: path.join(root, 'src/components', `${spec}.tsx`) });
    }
  }
  return out;
}
