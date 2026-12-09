// inspect-reference.js — vuelca la estructura de una ficha existente para compararla con
// references/ficha-structure.md antes de construir. Por defecto la ficha más reciente (TextField).
// Uso: const SPEC = { reference: 'TextField' }; + helpers.js + inspect-reference.js
if (typeof H === 'undefined' || !H.VERSION) throw new Error('H no está cargado: ejecuta antes scripts/helpers.js en figma_execute');
await H.init(SPEC);
const sec = await H.section0();
const docs = sec.children.filter(n => n.type === 'FRAME' && n.name.startsWith('Documentation '));
const ref = H.findDoc(sec, (SPEC && SPEC.reference) || 'TextField') || docs[docs.length - 1];
const styleName = async (t) => {
  const segs = t.getStyledTextSegments(['textStyleId']);
  const s = segs.find(x => x.textStyleId);
  return s ? (await figma.getStyleByIdAsync(s.textStyleId)).name : '(sin estilo)';
};
const al = n => ('layoutMode' in n && n.layoutMode !== 'NONE')
  ? n.layoutMode[0] + ' gap' + n.itemSpacing + ' pad ' + [n.paddingTop, n.paddingRight, n.paddingBottom, n.paddingLeft].join('/') + ' w' + Math.round(n.width) : 'w' + Math.round(n.width);
const out = [];
for (const s of ref.children) {
  const kids = [];
  for (const k of s.children) {
    let d = k.type + ' ' + k.name + ' [' + al(k) + ']';
    if (k.type === 'TEXT') d += ' {' + await styleName(k) + '} «' + k.characters.slice(0, 40) + '»';
    else if ('children' in k) {
      const t = k.findOne(x => x.type === 'TEXT');
      if (t) d += ' → «' + t.characters.slice(0, 40) + '» {' + await styleName(t) + '}';
    }
    kids.push(d);
  }
  out.push({ section: s.name, layout: al(s), children: kids });
}
return {
  reference: ref.name,
  allDocs: docs.map(d => d.name),
  sectionOrderMatches: JSON.stringify(ref.children.map(c => c.name)) === JSON.stringify(H.SECTIONS),
  sections: out,
};
