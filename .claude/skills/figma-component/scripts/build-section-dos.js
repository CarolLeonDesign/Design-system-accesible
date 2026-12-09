// build-section-dos.js — 7. Do's
// SPEC.dos = { rows: [ { text: '**Etiqueta siempre visible:** Mantén…', examples: [ {props, texts} ] } ] }
if (typeof H === 'undefined' || !H.VERSION) throw new Error('H no está cargado: ejecuta antes scripts/helpers.js en figma_execute');
await H.init(SPEC);
const sec = await H.section0();
const doc = H.requireDoc(sec, SPEC.name);
const set = H.requireSet(sec, SPEC.name);
const s = H.section(doc, "Do's", { gap: 56 });
const h = H.frame(s, 'Header', { gap: 4, w: 'FILL' });
await H.text(h, "✅ Do's", 'Heading/L', 'Text/Primary', { w: 'FILL' });
await H.text(h, 'Guía de recomendaciones para el uso del componente ' + SPEC.name + ':', 'Text/S/Regular', 'Text/Secondary', { w: 'FILL' });
for (const r of SPEC.dos.rows) {
  const row = H.row(s);
  const tc = H.textCol(row, 480);
  await H.md(tc, r.text);
  const cv = H.canvas(row, 'Canvas', { variant: r.canvasVariant });
  for (const e of r.examples || []) await H.instance(cv, set, e.props, e.texts);
}
H.line(s);
return { section: s.id };
