// build-section-anatomy.js — 2. Anatomía
// SPEC.anatomy = {
//   subtitle?: 'Cada instancia del componente consta de los siguientes elementos estructurales:',
//   instance: { props: {Size:'M'}, texts: {Label:'Código'} },
//   parts: [ { node: 'Label', side: 'top'|'bottom'|'left'|'right', title: 'Etiqueta (Label)', desc: 'Texto visible… (Text/S/Regular).' } ],
//   notes?: { title: 'Propiedades de texto:', items: ['**Label**, **Placeholder**… son propiedades de texto.'] }
// }   `node` = nombre de la capa dentro de la instancia a la que apunta el marcador (o '' para el contenedor).
if (typeof H === 'undefined' || !H.VERSION) throw new Error('H no está cargado: ejecuta antes scripts/helpers.js en figma_execute');
await H.init(SPEC);
const sec = await H.section0();
const doc = H.requireDoc(sec, SPEC.name);
const set = H.requireSet(sec, SPEC.name);
const A = SPEC.anatomy;
const s = H.section(doc, 'Anatomy');
await H.header(s, 'Anatomía', A.subtitle || 'Cada instancia del componente consta de los siguientes elementos estructurales:');
const wrap = H.frame(s, 'Anatomía', { gap: 24, w: 'FILL' });
// Lienzo sin auto layout para poder colocar marcadores libremente.
const cv = H.frame(wrap, 'Canvas anatomía', { dir: 'NONE', w: H.INNER_W, h: A.height || 334, fill: 'Grey/50', radius: '2XL' });
cv.layoutSizingHorizontal = 'FILL';
const inst = await H.instance(cv, set, A.instance.props, A.instance.texts);
inst.x = Math.round((cv.width - inst.width) / 2);
inst.y = Math.round((cv.height - inst.height) / 2);
const L = 56; // largo del puntero
const used = { top: 0, bottom: 0, left: 0, right: 0 };
for (let i = 0; i < A.parts.length; i++) {
  const p = A.parts[i];
  const n = i + 1;
  const target = p.node ? inst.findOne(x => x.name === p.node) : inst;
  if (!target) throw new Error('No hay ninguna capa "' + p.node + '" en la instancia');
  const tb = target.absoluteBoundingBox, cb = cv.absoluteBoundingBox;
  const tx = tb.x - cb.x, ty = tb.y - cb.y;
  const m = await H.marker(cv, n);
  const side = p.side || (i % 2 ? 'bottom' : 'top');
  const off = used[side]++ * 40; // desplaza si hay varios en el mismo lado
  if (side === 'top')    { const cx = tx + tb.width / 2 + off; H.pointer(cv, cx - 1, ty - L, 2, L); m.x = cx - 16; m.y = ty - L - 32; }
  if (side === 'bottom') { const cx = tx + tb.width / 2 + off; H.pointer(cv, cx - 1, ty + tb.height, 2, L); m.x = cx - 16; m.y = ty + tb.height + L; }
  if (side === 'left')   { const cy = ty + tb.height / 2 + off; H.pointer(cv, tx - L, cy - 1, L, 2); m.x = tx - L - 32; m.y = cy - 16; }
  if (side === 'right')  { const cy = ty + tb.height / 2 + off; H.pointer(cv, tx + tb.width, cy - 1, L, 2); m.x = tx + tb.width + L; m.y = cy - 16; }
}
const leg = H.frame(wrap, 'Leyenda', { gap: 12, w: 'FILL' });
for (let i = 0; i < A.parts.length; i++) await H.md(leg, (i + 1) + '. **' + A.parts[i].title + ':** ' + A.parts[i].desc);
if (A.notes) {
  const nt = H.frame(wrap, 'Nota', { gap: 8, w: 'FILL' });
  await H.text(nt, A.notes.title, 'Text/S/Bold', 'Text/Primary', { w: 'FILL' });
  await H.bullets(nt, A.notes.items);
}
H.line(s);
return { section: s.id, canvas: cv.id };
