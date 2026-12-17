#!/usr/bin/env node
/**
 * Resume en Markdown los resultados de evals/agent-docs/resultados/*.jsonl.
 *
 *   node evals/agent-docs/resumen.mjs                    tablas de todas las etiquetas
 *   node evals/agent-docs/resumen.mjs --base v0.2.0      y marca las bajadas respecto a esa etiqueta
 *
 * «Aprobadas» exige todas las comprobaciones. «Sin estilos» no cuenta la de importar styles.css,
 * que depende de que el agente toque otro archivo (src/main.tsx) además del que pide la tarea.
 */
import { readFileSync, readdirSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const dir = path.join(path.dirname(fileURLToPath(import.meta.url)), 'resultados');
const base = process.argv.includes('--base') ? process.argv[process.argv.indexOf('--base') + 1] : null;
const rows = readdirSync(dir)
  .filter((f) => f.endsWith('.jsonl'))
  .flatMap((f) => readFileSync(path.join(dir, f), 'utf8').trim().split('\n').map((l) => JSON.parse(l)));

const group = (keyOf) => Map.groupBy(rows, keyOf);
const pct = (n, d) => `${n}/${d} (${Math.round((100 * n) / d)} %)`;
const okWithout = (r, skip) => Object.entries(r.checks).every(([k, v]) => v === true || k === skip);

console.log('| Versión | Modelo | Variante | Aprobadas | Sin estilos | Turnos (media) | Coste |');
console.log('|---|---|---|---|---|---|---|');
const summary = new Map();
for (const [key, list] of [...group((r) => `${r.etiqueta}|${r.modelo}|${r.variante}`)].sort()) {
  const [etiqueta, modelo, variante] = key.split('|');
  const ok = list.filter((r) => r.ok).length;
  const ok2 = list.filter((r) => okWithout(r, 'estilos')).length;
  summary.set(key, ok / list.length);
  const turns = list.reduce((s, r) => s + (r.turnos ?? 0), 0) / list.length;
  const cost = list.reduce((s, r) => s + (r.coste ?? 0), 0);
  let flag = '';
  if (base && etiqueta !== base) {
    const before = summary.get(`${base}|${modelo}|${variante}`);
    // Más de una ejecución de diferencia = bajada (con 18 ejecuciones, ~5,5 puntos)
    if (before != null && ok / list.length < before - 1 / list.length - 1e-9) flag = ' ⚠ baja';
  }
  console.log(`| ${etiqueta} | ${modelo} | ${variante} | ${pct(ok, list.length)}${flag} | ${pct(ok2, list.length)} | ${turns.toFixed(1)} | $${cost.toFixed(2)} |`);
}

console.log('\n**Fallos por comprobación** (ejecuciones que la suspenden)\n');
const checks = [...new Set(rows.flatMap((r) => Object.keys(r.checks)))];
const cols = [...group((r) => `${r.etiqueta} · ${r.variante}`).keys()].sort();
console.log(`| Comprobación | ${cols.join(' | ')} |`);
console.log(`|---|${cols.map(() => '---').join('|')}|`);
for (const c of checks) {
  const cells = cols.map((col) => rows.filter((r) => `${r.etiqueta} · ${r.variante}` === col && r.checks[c] !== undefined && r.checks[c] !== true).length);
  if (cells.some(Boolean)) console.log(`| ${c} | ${cells.join(' | ')} |`);
}

console.log('\n**Por tarea** (aprobadas, los dos modelos juntos)\n');
console.log(`| Tarea | ${cols.join(' | ')} |`);
console.log(`|---|${cols.map(() => '---').join('|')}|`);
for (const t of [...new Set(rows.map((r) => r.tarea))]) {
  const cells = cols.map((col) => {
    const list = rows.filter((r) => `${r.etiqueta} · ${r.variante}` === col && r.tarea === t);
    return `${list.filter((r) => r.ok).length}/${list.length}`;
  });
  console.log(`| ${t} | ${cells.join(' | ')} |`);
}
