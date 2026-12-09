// build-section-doc.js — 1. Doc (cabecera). Crea la ficha si no existe.
// SPEC.name; SPEC.doc = { description: 'El componente **X** …', context: 'En el proceso de compra se usa …' }
if (typeof H === 'undefined' || !H.VERSION) throw new Error('H no está cargado: ejecuta antes scripts/helpers.js en figma_execute');
await H.init(SPEC);
const sec = await H.section0();
let doc = H.findDoc(sec, SPEC.name);
if (!doc) {
  doc = figma.createFrame();
  doc.name = 'Documentation ' + SPEC.name;
  sec.appendChild(doc);
  doc.layoutMode = 'VERTICAL';
  doc.itemSpacing = 0;
  doc.resize(H.DOC_W, 100);
  doc.primaryAxisSizingMode = 'AUTO';
  doc.counterAxisSizingMode = 'FIXED';
  H.fill(doc, 'Surface/Default');
  const set = H.findSet(sec, SPEC.name);
  if (set) { doc.x = Math.round(set.x - H.SET_GAP - H.DOC_W); doc.y = set.y; }
  else { doc.x = H.nextColumnX(sec); doc.y = H.TOP_Y; }
}
const s = H.section(doc, 'Doc', { first: true });
const h = H.frame(s, 'Header', { gap: 8, w: 'FILL' });
await H.text(h, SPEC.name, 'Heading/XL', 'Text/Primary', { w: 'FILL' });
await H.md(h, SPEC.doc.description, { base: 'Text/M/Regular', bold: 'Text/M/Bold', w: 'FILL' });
if (SPEC.doc.context) await H.md(h, SPEC.doc.context, { base: 'Text/M/Regular', bold: 'Text/M/Bold', w: 'FILL' });
H.line(s);
return { doc: doc.id, section: s.id, x: doc.x, y: doc.y };
