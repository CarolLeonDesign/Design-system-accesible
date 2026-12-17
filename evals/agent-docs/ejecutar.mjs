#!/usr/bin/env node
/**
 * Evaluación: ¿un agente usa bien la librería en un proyecto que la instala?
 *
 *   node evals/agent-docs/ejecutar.mjs --paquete <.tgz> --variantes tipos,docs,bloque \
 *     --modelos haiku,sonnet --repeticiones 3 [--tareas dialogo,zoom] [--trabajo <carpeta>] [--paralelo 6]
 *
 * Variantes (qué encuentra el agente en el proyecto):
 *   tipos   solo el JS y los .d.ts, como un paquete sin documentación (sin lib/docs, README ni @see)
 *   docs    el paquete tal cual, sin bloque en AGENTS.md
 *   bloque  el paquete + `npx weaaare-ds agents-md` (AGENTS.md, y CLAUDE.md que lo importa)
 *
 * --etiqueta nombra el archivo de resultados (por defecto, v<versión del paquete>).
 *
 * Cada ejecución es una copia aislada del proyecto en --trabajo (por defecto, la carpeta temporal del sistema).
 * El agente es `claude -p` sin ajustes de usuario ni MCP. Se corrige con corregir.mjs.
 * Los resultados se añaden a evals/agent-docs/resultados/<etiqueta>.jsonl.
 */
import { execFile, execFileSync } from 'node:child_process';
import { appendFileSync, cpSync, existsSync, mkdirSync, readFileSync, readdirSync, rmSync, statSync, writeFileSync } from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const PKG = '@carolleondesign/design-system';
const args = Object.fromEntries(
  process.argv.slice(2).reduce((acc, a, i, all) => (a.startsWith('--') ? [...acc, [a.slice(2), all[i + 1]]] : acc), []),
);
const paquete = path.resolve(args.paquete ?? '');
if (!existsSync(paquete)) throw new Error('Falta --paquete <ruta al .tgz>');
const variantes = (args.variantes ?? 'tipos,docs,bloque').split(',');
const modelos = (args.modelos ?? 'haiku,sonnet').split(',');
const repeticiones = Number(args.repeticiones ?? 3);
const paralelo = Number(args.paralelo ?? 6);
const trabajo = path.resolve(args.trabajo ?? path.join(os.tmpdir(), 'weaaare-agent-eval'));
const { contexto, tareas: todas } = JSON.parse(readFileSync(path.join(HERE, 'tareas.json'), 'utf8'));
const tareas = args.tareas ? todas.filter((t) => args.tareas.split(',').includes(t.id)) : todas;
const version = JSON.parse(execFileSync('tar', ['-xOf', paquete, 'package/package.json'], { encoding: 'utf8' })).version;
const etiqueta = args.etiqueta ?? `v${version}`;
const salida = path.join(HERE, 'resultados', `${etiqueta}.jsonl`);
mkdirSync(path.dirname(salida), { recursive: true });

/* ---------- Proyecto base: Vite + React + TS con el paquete instalado ---------- */

const base = path.join(trabajo, `base-${path.basename(paquete, '.tgz')}`);
if (!existsSync(path.join(base, 'node_modules', PKG))) {
  rmSync(base, { recursive: true, force: true });
  cpSync(path.join(HERE, 'proyecto'), base, { recursive: true });
  console.log(`Instalando el proyecto base en ${base}…`);
  execFileSync('npm', ['install', '--no-audit', '--no-fund', '--loglevel=error'], { cwd: base, stdio: 'inherit' });
  execFileSync('npm', ['install', '--no-audit', '--no-fund', '--loglevel=error', paquete], { cwd: base, stdio: 'inherit' });
}

const walk = (d) => readdirSync(d).flatMap((f) => (statSync(path.join(d, f)).isDirectory() ? walk(path.join(d, f)) : [path.join(d, f)]));

function prepararVariante(dir, variante) {
  const pkgDir = path.join(dir, 'node_modules', PKG);
  if (variante === 'tipos') {
    for (const p of ['lib/docs', 'skills', 'README.md']) rmSync(path.join(pkgDir, p), { recursive: true, force: true });
    for (const f of walk(path.join(pkgDir, 'lib')).filter((f) => f.endsWith('.d.ts'))) {
      writeFileSync(f, readFileSync(f, 'utf8').replace(/^\s*\*\s*@see Documentación completa.*\n/gm, ''));
    }
  }
  if (variante === 'bloque') {
    execFileSync(path.join(dir, 'node_modules/.bin/weaaare-ds'), ['agents-md'], { cwd: dir, stdio: 'pipe' });
    if (!existsSync(path.join(dir, 'CLAUDE.md'))) writeFileSync(path.join(dir, 'CLAUDE.md'), '@AGENTS.md\n');
  }
}

/* ---------- Una ejecución ---------- */

const PERMITIDAS = ['Read', 'Write', 'Edit', 'Glob', 'Grep', 'Bash(npx tsc:*)', 'Bash(npx weaaare-ds:*)', 'Bash(ls:*)', 'Bash(cat:*)', 'Bash(grep:*)', 'Bash(find:*)', 'Bash(head:*)', 'Bash(npm run typecheck)'];

function claude(dir, modelo, prompt) {
  return new Promise((resolve) => {
    execFile(
      'claude',
      ['-p', prompt, '--model', modelo, '--output-format', 'json', '--permission-mode', 'acceptEdits', '--allowedTools', ...PERMITIDAS,
        '--setting-sources', 'project', '--strict-mcp-config', '--no-session-persistence', '--max-budget-usd', '1'],
      { cwd: dir, timeout: 15 * 60_000, maxBuffer: 64 * 1024 * 1024 },
      (err, stdout) => {
        try { resolve(JSON.parse(stdout)); } catch { resolve({ is_error: true, result: String(err?.message ?? stdout).slice(0, 300) }); }
      },
    );
  });
}

async function ejecutar({ tarea, variante, modelo, n }) {
  const dir = path.join(trabajo, etiqueta, `${tarea.id}-${variante}-${modelo}-${n}`);
  rmSync(dir, { recursive: true, force: true });
  mkdirSync(path.dirname(dir), { recursive: true });
  execFileSync('cp', ['-cR', base, dir]); // clon APFS: no copia los bytes de node_modules
  prepararVariante(dir, variante);
  const inicio = Date.now();
  const r = await claude(dir, modelo, `${contexto}\n\n${tarea.prompt}`);
  const nota = JSON.parse(execFileSync('node', [path.join(HERE, 'corregir.mjs'), dir, tarea.id], { encoding: 'utf8' }));
  const fila = {
    etiqueta, version, tarea: tarea.id, variante, modelo, n, ok: nota.ok, checks: nota.checks,
    turnos: r.num_turns ?? null, coste: r.total_cost_usd ?? null, segundos: Math.round((Date.now() - inicio) / 1000), error: r.is_error ? r.result : null,
  };
  appendFileSync(salida, JSON.stringify(fila) + '\n');
  console.log(`${fila.ok ? '✔' : '✘'} ${tarea.id} · ${variante} · ${modelo} · #${n}  ${fila.ok ? '' : Object.entries(nota.checks).filter(([, v]) => v !== true).map(([k]) => k).join(', ')}`);
}

const cola = [];
for (let n = 1; n <= repeticiones; n++) for (const modelo of modelos) for (const variante of variantes) for (const tarea of tareas) cola.push({ tarea, variante, modelo, n });
console.log(`${cola.length} ejecuciones (${paralelo} a la vez) → ${path.relative(process.cwd(), salida)}`);
await Promise.all(Array.from({ length: paralelo }, async () => { while (cola.length) await ejecutar(cola.shift()); }));
