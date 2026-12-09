// audit.js — comprueba la ficha y el component set de SPEC.name.
// Uso: const SPEC = { name: 'TextField' }; + helpers.js + audit.js
// Devuelve { ok, problems: [...] }. Excepciones permitidas: la capa "Redlines" y el propio nodo COMPONENT_SET
// (su borde violeta discontinuo es el de Figma). No se entra en instancias: heredan de su componente.
if (typeof H === 'undefined' || !H.VERSION) throw new Error('H no está cargado: ejecuta antes scripts/helpers.js en figma_execute');
await H.init(SPEC);
const sec = await H.section0();
const problems = [];
const path = n => { const p = []; let x = n; while (x && x.type !== 'SECTION') { p.unshift(x.name); x = x.parent; } return p.slice(-4).join(' › '); };
const skip = n => { let x = n; while (x && x.type !== 'SECTION') { if (x.name === 'Redlines') return true; x = x.parent; } return false; };
const unboundPaint = (arr) => Array.isArray(arr) && arr.some(p => p.visible !== false && p.type === 'SOLID' && !(p.boundVariables && p.boundVariables.color));

function walk(n, inComponent) {
  if (skip(n)) return;
  if (n.type === 'INSTANCE') return;               // las instancias heredan de su componente (incluidas Cell y _Docs)
  const isSet = n.type === 'COMPONENT_SET';
  if (!isSet && n.type !== 'SECTION') {
    if ('fills' in n && n.type !== 'TEXT' && unboundPaint(n.fills)) problems.push('Relleno sin token: ' + path(n));
    if ('strokes' in n && unboundPaint(n.strokes)) problems.push('Borde sin token: ' + path(n));
    if (n.type === 'TEXT') {
      const segs = n.getStyledTextSegments(['textStyleId', 'fills']);
      if (segs.some(s => !s.textStyleId)) problems.push('Texto sin estilo de texto: ' + path(n) + ' «' + n.characters.slice(0, 30) + '»');
      if (segs.some(s => unboundPaint(s.fills))) problems.push('Color de texto sin token: ' + path(n));
    }
    if ('layoutMode' in n && n.layoutMode !== 'NONE') {
      const bv = n.boundVariables || {};
      for (const k of ['paddingTop', 'paddingRight', 'paddingBottom', 'paddingLeft', 'itemSpacing'])
        if (n[k] > 0 && !bv[k]) problems.push(k + '=' + n[k] + ' sin token: ' + path(n));
      if (n.layoutWrap === 'WRAP' && n.counterAxisSpacing > 0 && !bv.counterAxisSpacing) problems.push('counterAxisSpacing=' + n.counterAxisSpacing + ' sin token: ' + path(n));
    }
    if ('cornerRadius' in n && n.type !== 'TEXT') {
      const r = n.cornerRadius, bv = n.boundVariables || {};
      if ((r === figma.mixed || r > 0) && !bv.topLeftRadius) problems.push('Radio sin token: ' + path(n));
    }
  }
  if ('children' in n) for (const c of n.children) walk(c, inComponent || n.type === 'COMPONENT');
}

const doc = H.findDoc(sec, SPEC.name);
const set = H.findSet(sec, SPEC.name);
if (!set) problems.push('Falta el component set ' + SPEC.name);
if (!doc) problems.push('Falta la ficha "Documentation ' + SPEC.name + '"');
if (doc) {
  const names = doc.children.map(c => c.name);
  H.SECTIONS.forEach((s, i) => { if (names[i] !== s) problems.push('Apartado ' + (i + 1) + ': se esperaba "' + s + '" y hay "' + (names[i] || '—') + '"'); });
  if (Math.round(doc.width) !== H.DOC_W) problems.push('Ancho de ficha ' + Math.round(doc.width) + ' (debe ser ' + H.DOC_W + ')');
  walk(doc, false);
}
if (set) {
  walk(set, true);
  if (set.type === 'COMPONENT_SET') {
    for (const [k, d] of Object.entries(set.componentPropertyDefinitions))
      if (d.type === 'VARIANT' && k === 'State' && d.variantOptions.some(o => !['Default', 'Hover', 'Focus', 'Pressed', 'Active', 'Selected', 'Completed', 'Error', 'Disable'].includes(o)))
        problems.push('Valor de State fuera del vocabulario del sistema: ' + d.variantOptions.join(', '));
  }
  if (doc && Math.abs(set.y - doc.y) > 1) problems.push('El component set no está alineado arriba con la ficha (y ' + set.y + ' vs ' + doc.y + ')');
}
return { ok: problems.length === 0, count: problems.length, problems: problems.slice(0, 80) };
