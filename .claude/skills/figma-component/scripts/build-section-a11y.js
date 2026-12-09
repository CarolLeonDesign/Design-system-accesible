// build-section-a11y.js — 6. Guías de accesibilidad (nodo "Accessibility Guidelines")
// SPEC.a11y = {
//   groups: [ { title: 'Etiqueta e instrucciones (1.3.1 · 3.3.2):', items: ['Usa <label for="codigo"> visible…'] } ],
//   examples: [ { props:{State:'Default'}, texts:{…} } ],
//   annotations: ['<label for="codigo">', 'aria-invalid="true"']        // chips bajo los ejemplos
// }
if (typeof H === 'undefined' || !H.VERSION) throw new Error('H no está cargado: ejecuta antes scripts/helpers.js en figma_execute');
await H.init(SPEC);
const sec = await H.section0();
const doc = H.requireDoc(sec, SPEC.name);
const set = H.requireSet(sec, SPEC.name);
const A = SPEC.a11y;
const s = H.section(doc, 'Accessibility Guidelines');
const row = H.row(s);
const hd = H.frame(row, 'Header', { gap: 16, w: 500 });
await H.text(hd, 'Guías de accesibilidad', 'Heading/L', 'Text/Primary', { w: 'FILL' });
for (const g of A.groups) {
  const gr = H.frame(hd, 'Group', { gap: 8, w: 'FILL' });
  await H.text(gr, g.title, 'Text/S/Bold', 'Text/Primary', { w: 'FILL' });
  await H.bullets(gr, g.items);
}
const cv = H.canvas(row, 'Canvas', { variant: 'white', gap: 24, pad: [40, 32, 40, 32] });
for (const e of A.examples || []) await H.instance(cv, set, e.props, e.texts);
if (A.annotations && A.annotations.length) {
  const an = H.frame(cv, 'Annotations', { dir: 'H', gap: 8, w: 'FILL' });
  an.layoutWrap = 'WRAP';
  H.gap(an, 8); an.setBoundVariable('counterAxisSpacing', H.sp(8));
  for (const a of A.annotations) await H.chip(an, a);
}
H.line(s);
return { section: s.id };
