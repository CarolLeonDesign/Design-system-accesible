// build-section-spacing.js — 4. Espaciado y dimensiones (nodo "Tamaños")
// SPEC.spacing = {
//   subtitle: 'El componente ocupa el ancho del contenedor padre…',
//   specs: [ { text: 'Gap etiqueta – campo – ayuda: 4px.', tokens: ['Spacing/4'] } ],   // chips con el nombre del token
//   examples: [ { props:{Size:'S'}, texts:{…}, redlines: true, zoom?: 2 } ]   // zoom automático en componentes pequeños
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
  // Con WRAP, los chips que no caben bajan a la línea siguiente en lugar de salirse de la columna.
  const line = H.frame(tc, 'Spec', { dir: 'H', gap: 12, w: 'FILL', cross: 'CENTER' });
  line.layoutWrap = 'WRAP';
  line.setBoundVariable('counterAxisSpacing', H.sp(8));
  await H.md(line, sp.text, { color: 'Text/Primary', w: 'HUG' });
  for (const t of sp.tokens || []) await H.chip(line, t);
}
const cv = H.canvas(row, 'Canvas', { gap: 48, pad: [64, 24, 32, 24] });
for (const ex of S.examples || []) {
  // Contenedor sin auto layout con margen para las cotas
  const holder = H.frame(cv, 'Ejemplo', { dir: 'NONE', w: 100, h: 100 });
  const inst = await H.instance(holder, set, ex.props, ex.texts);
  // Componentes pequeños: se dibujan a x2 para que las cotas se lean (las cifras siguen siendo las reales).
  const zoom = ex.zoom || H.redlineZoom(inst);
  if (zoom !== 1) inst.rescale(zoom);
  inst.x = 40; inst.y = 24;
  holder.resize(inst.width + 80, inst.height + 56);
  if (ex.redlines !== false) await H.redlines(holder, inst, zoom);
}
H.line(s);
return { section: s.id };
