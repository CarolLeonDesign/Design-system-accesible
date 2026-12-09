// build-section-qa.js — 9. Criterios de aceptación (QA)
// SPEC.qa = { groups: [ { title: 'Estructura y semántica', items: [ { title: 'Etiqueta asociada', text: 'Al hacer clic…' } ] } ] }
if (typeof H === 'undefined' || !H.VERSION) throw new Error('H no está cargado: ejecuta antes scripts/helpers.js en figma_execute');
await H.init(SPEC);
const sec = await H.section0();
const doc = H.requireDoc(sec, SPEC.name);
const s = H.section(doc, 'Criterios de aceptación', { gap: 24, bottom: 80 });
await H.text(s, '📋 Criterios de aceptación (QA)', 'Heading/L', 'Text/Primary', { w: 'FILL' });
for (const g of SPEC.qa.groups) {
  const gr = H.frame(s, 'QA group', { gap: 16, w: 'FILL' });
  await H.text(gr, g.title, 'Heading/S', 'Text/Primary', { w: 'FILL' });
  for (const it of g.items) {
    const c = H.frame(gr, 'Criterio', { pad: [0, 0, 0, 32], w: 'FILL' });
    await H.md(c, '**' + it.title + '**\n' + it.text);
  }
}
return { section: s.id };
