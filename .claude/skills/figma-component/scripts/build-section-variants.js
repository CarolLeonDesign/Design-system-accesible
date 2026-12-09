// build-section-variants.js — 3. Variantes
// SPEC.variants = {
//   title: 'Variantes y estados' | 'Variantes, tallas y estados' | 'Configuraciones y estados',
//   subtitle: 'El componente combina …',
//   rows: [ { title: 'Talla S y talla M', lines: ['**S (40px):** …'], instances: [ {props:{Size:'S'}, texts:{…}} ] } ],
//   states?: { columns: [ {label:'Talla S', props:{Size:'S'}} ], rows: [ {label:'Default', props:{State:'Default'}, texts?} ],
//              legend: ['**Default:** borde Interactive 1px'] },
//   canvasVariant?: 'grey'|'white'   (usa 'white' si alguna variante es On dark o el fondo gris confunde)
// }
if (typeof H === 'undefined' || !H.VERSION) throw new Error('H no está cargado: ejecuta antes scripts/helpers.js en figma_execute');
await H.init(SPEC);
const sec = await H.section0();
const doc = H.requireDoc(sec, SPEC.name);
const set = H.requireSet(sec, SPEC.name);
const V = SPEC.variants;
const s = H.section(doc, 'Variantes', { gap: 56 });
await H.header(s, V.title || 'Variantes y estados', V.subtitle);
for (const r of V.rows || []) {
  const row = H.row(s);
  const tc = H.textCol(row, 480);
  await H.text(tc, r.title, 'Heading/M', 'Text/Primary', { w: 'FILL' });
  for (const l of r.lines || []) await H.md(tc, l);
  const cv = H.canvas(row, 'Canvas', { variant: r.canvasVariant || V.canvasVariant, dir: r.dir || 'V' });
  for (const i of r.instances || []) await H.instance(cv, set, i.props, i.texts);
}
if (V.states) {
  const st = H.frame(s, 'Estados', { gap: 16, w: 'FILL' });
  await H.text(st, V.states.title || 'Estados', 'Heading/M', 'Text/Primary', { w: 'FILL' });
  const mx = H.canvas(st, 'Matriz de estados', { variant: V.states.canvasVariant || V.canvasVariant, gap: 24, pad: [32, 32, 32, 32] });
  const colW = V.states.colWidth || 340, labW = 90;
  const hr = H.frame(mx, 'Header', { dir: 'H', gap: 24 });
  H.frame(hr, 'sp', { w: labW, h: 8 });
  for (const c of V.states.columns) { const col = H.frame(hr, 'col', { w: colW, cross: 'CENTER' }); await H.text(col, c.label, 'Disclaimer/Bold', 'Text/Primary'); }
  for (const r of V.states.rows) {
    const row = H.frame(mx, 'Row', { dir: 'H', gap: 24, cross: 'CENTER' });
    const lab = H.frame(row, 'label', { w: labW });
    await H.text(lab, r.label, 'Disclaimer/Bold', 'Text/Primary', { w: 'FILL' });
    for (const c of V.states.columns) {
      const cell = H.frame(row, 'cell', { w: colW, cross: 'CENTER' });
      await H.instance(cell, set, Object.assign({}, c.props, r.props), Object.assign({}, c.texts, r.texts));
    }
  }
  if (V.states.legend) await H.bullets(st, V.states.legend);
}
H.line(s);
return { section: s.id };
