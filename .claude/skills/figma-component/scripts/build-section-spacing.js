// build-section-spacing.js — 4. Espaciado y dimensiones (nodo "Tamaños")
// SPEC.spacing = {
//   subtitle: 'El componente ocupa el ancho del contenedor padre…',
//   specs: [ { text: 'Gap etiqueta – campo – ayuda: 4px.', tokens: ['Spacing/4'] } ],   // chips con el nombre del token
//   examples: [ { props:{Size:'S'}, texts:{…}, redlines: true } ]
// }
if (typeof H === 'undefined' || !H.VERSION) throw new Error('H no está cargado: ejecuta antes scripts/helpers.js en figma_execute');
await H.init(SPEC);
const sec = await H.section0();
const doc = H.requireDoc(sec, SPEC.name);
const set = H.requireSet(sec, SPEC.name);
const S = SPEC.spacing;
const s = H.section(doc, 'Tamaños');
await H.header(s, 'Espaciado y dimensiones', S.subtitle);
const row = H.row(s);
const tc = H.textCol(row, 444);
for (const sp of S.specs) {
  const line = H.frame(tc, 'Spec', { dir: 'H', gap: 12, w: 'FILL', cross: 'CENTER' });
  await H.md(line, sp.text, { color: 'Text/Primary', w: 'HUG' });
  for (const t of sp.tokens || []) await H.chip(line, t);
}
const cv = H.canvas(row, 'Canvas', { gap: 48, pad: [64, 24, 32, 24] });
for (const ex of S.examples || []) {
  // Contenedor sin auto layout con margen para las cotas
  const holder = H.frame(cv, 'Ejemplo', { dir: 'NONE', w: 100, h: 100 });
  const inst = await H.instance(holder, set, ex.props, ex.texts);
  inst.x = 40; inst.y = 24;
  holder.resize(inst.width + 80, inst.height + 56);
  if (ex.redlines !== false) await H.redlines(holder, inst);
}
H.line(s);
return { section: s.id };
