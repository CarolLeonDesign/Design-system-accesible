// build-section-donts.js — 8. Don'ts
// SPEC.donts = { rows: [ { text: '**No usar el placeholder como etiqueta:** …',
//                          wrong: [ {props, texts} ], right: [ {props, texts} ] } ] }
// `wrong` puede requerir un ejemplo montado a mano (p. ej. sin etiqueta): usa wrongNote para describirlo
// y ajústalo después con una llamada propia.
if (typeof H === 'undefined' || !H.VERSION) throw new Error('H no está cargado: ejecuta antes scripts/helpers.js en figma_execute');
await H.init(SPEC);
const sec = await H.section0();
const doc = H.requireDoc(sec, SPEC.name);
const set = H.requireSet(sec, SPEC.name);
const s = H.section(doc, "Don'ts", { gap: 56 });
const h = H.frame(s, 'Header', { gap: 4, w: 'FILL' });
await H.text(h, "❌ Don'ts", 'Heading/L', 'Text/Primary', { w: 'FILL' });
await H.text(h, 'Evita estos errores comunes cuando usas el componente ' + SPEC.name + ':', 'Text/S/Regular', 'Text/Secondary', { w: 'FILL' });
for (const r of SPEC.donts.rows) {
  const row = H.row(s);
  const tc = H.textCol(row, 480);
  await H.md(tc, r.text);
  const cv = H.canvas(row, 'Canvas', { variant: 'white', pad: [32, 32, 32, 32] });
  for (const [label, mark, list] of [['Incorrecto', '❌', r.wrong], ['Correcto', '✅', r.right]]) {
    if (!list || !list.length) continue;
    const f = H.frame(cv, label, { dir: 'H', gap: 16, cross: 'CENTER' });
    await H.text(f, mark, 'Text/S/Regular', 'Text/Primary');
    const ej = H.frame(f, 'Ejemplo', { gap: 8 });
    for (const e of list) await H.instance(ej, set, e.props, e.texts);
  }
}
H.line(s);
return { section: s.id };
