// ============================================================================
// helpers.js — utilidades comunes para figma_execute (Figma Console bridge)
// Se ejecuta UNA vez por sesión (queda en globalThis.H). Después, cada script:
//   const SPEC = {...};  +  build-section-xxx.js   (ver SKILL.md)
// Ojo: el plugin usa documentAccess dynamic-page → estilos y nodos siempre con las API *Async.
// Todo lo que pinta se enlaza a variables o estilos. Si un token no existe,
// H.v() lanza un error: hay que parar y preguntar, nunca inventar un valor.
// ============================================================================
const H = {};

// ---- Constantes del sistema (ver references/ficha-structure.md) -----------
H.PAGE = 'Foundations & Components';
H.SECTION = 'Componentes + documentación';
H.DOC_W = 1237;          // ancho de la ficha
H.INNER_W = 1077;        // ancho útil (1237 - 80 - 80)
H.COL_GAP = 400;         // separación entre columnas de la sección
H.SET_GAP = 160;         // separación ficha → component set
H.TOP_Y = 400;           // y de todas las columnas
H.DOCS_KEYS = {
  cell: '63a263d83cf096dce9c87151ae9ff7eaca020ccf',          // Cell (Type=Header|Default|Type|Multiple types)
  chip: 'aa2cb7f72f418c6864241ba91f7313efbba9f4e8',          // _Docs / Variable Item (Type=Text|Variable sample)
};
H.SECTIONS = ['Doc', 'Anatomy', 'Variantes', 'Tamaños', 'Properties and Design Tokens',
  'Accessibility Guidelines', "Do's", "Don'ts", 'Criterios de aceptación'];
// Excepción documentada a la regla de tokens: capa de cotas (redlines).
H.REDLINE = {
  content: { color: { r: 0.051, g: 0.412, b: 0.831 }, opacity: 0.2 },   // #0D69D4 20 %
  gap:     { color: { r: 0.773, g: 0.275, b: 0 },     opacity: 0.3 },   // #C54600 30 %
  padding: { color: { r: 0, g: 0.490, b: 0 },         opacity: 0.3 },   // #007D00 30 %
  label:   { color: { r: 0.773, g: 0.275, b: 0 } },
};

// ---- Variables -------------------------------------------------------------
H._vars = null;
H.loadVars = async () => {
  if (H._vars) return H._vars;
  const colls = await figma.variables.getLocalVariableCollectionsAsync();
  const cname = Object.fromEntries(colls.map(c => [c.id, c.name]));
  const all = await figma.variables.getLocalVariablesAsync();
  H._vars = {};
  for (const v of all) {
    H._vars[cname[v.variableCollectionId] + '/' + v.name] = v;   // "Spacing/8", "Border radius/2XL"
    if (!H._vars[v.name]) H._vars[v.name] = v;                    // "Surface/Default", "Grey/50"
  }
  return H._vars;
};
// Nombre de token → Variable. Para spacing/radius/width usa siempre el prefijo de colección.
H.v = (name) => {
  const v = H._vars[name];
  if (!v) throw new Error('TOKEN NO ENCONTRADO: "' + name + '". Para y pregunta a Carol qué token usar.');
  return v;
};
H.sp = (n) => H.v('Spacing/' + n);
H.paint = (name, opacity = 1) =>
  figma.variables.setBoundVariableForPaint({ type: 'SOLID', color: { r: 0, g: 0, b: 0 }, opacity }, 'color', H.v(name));
H.fill = (node, name, opacity) => { node.fills = name ? [H.paint(name, opacity)] : []; return node; };
H.stroke = (node, name, width = 'thin') => {
  node.strokes = [H.paint(name)];
  const w = H.v('Border width/' + width);
  const sides = node.type === 'LINE' || node.type === 'VECTOR'
    ? ['strokeWeight'] : ['strokeTopWeight', 'strokeRightWeight', 'strokeBottomWeight', 'strokeLeftWeight'];
  for (const s of sides) { try { node.setBoundVariable(s, w); } catch (e) { node.strokeWeight = w.valuesByMode[Object.keys(w.valuesByMode)[0]]; } }
  return node;
};
H.radius = (node, token) => {
  const v = H.v('Border radius/' + token);
  for (const k of ['topLeftRadius', 'topRightRadius', 'bottomLeftRadius', 'bottomRightRadius']) node.setBoundVariable(k, v);
  return node;
};
H.pad = (node, t, r = t, b = t, l = r) => {
  const map = { paddingTop: t, paddingRight: r, paddingBottom: b, paddingLeft: l };
  for (const [k, n] of Object.entries(map)) { if (n) node.setBoundVariable(k, H.sp(n)); else node[k] = 0; }
  return node;
};
H.gap = (node, n) => { if (n) node.setBoundVariable('itemSpacing', H.sp(n)); else node.itemSpacing = 0; return node; };

// ---- Estilos de texto --------------------------------------------------------
H._styles = null;
H.loadStyles = async () => {
  if (H._styles) return H._styles;
  H._styles = {};
  for (const s of await figma.getLocalTextStylesAsync()) { H._styles[s.name] = s; await figma.loadFontAsync(s.fontName); }
  return H._styles;
};
H.style = (name) => { const s = H._styles[name]; if (!s) throw new Error('ESTILO NO ENCONTRADO: ' + name); return s; };

// Se llama al principio de cada script con su SPEC. Refresca cachés (por si cambian variables o estilos).
H.init = async (spec) => {
  H.spec = spec || {};
  H._vars = null; H._styles = null;
  await H.loadVars(); await H.loadStyles(); await figma.loadAllPagesAsync();
  return H;
};

// ---- Frames ---------------------------------------------------------------
// opts: dir 'V'|'H'|'NONE', gap, pad [t,r,b,l], w 'FILL'|'HUG'|number, h 'HUG'|'FILL'|number,
//       fill (token), stroke (token), radius (token), main/cross align, clip
H.frame = (parent, name, o = {}) => {
  const f = figma.createFrame();
  f.name = name;
  f.fills = [];
  if (o.dir !== 'NONE') {
    f.layoutMode = o.dir === 'H' ? 'HORIZONTAL' : 'VERTICAL';
    H.gap(f, o.gap || 0);
    const p = o.pad || [0, 0, 0, 0];
    H.pad(f, p[0], p[1], p[2], p[3]);
    if (o.main) f.primaryAxisAlignItems = o.main;
    if (o.cross) f.counterAxisAlignItems = o.cross;
  }
  if (parent) parent.appendChild(f);
  H.size(f, o.w === undefined ? 'HUG' : o.w, o.h === undefined ? 'HUG' : o.h);
  if (o.fill) H.fill(f, o.fill);
  if (o.stroke) H.stroke(f, o.stroke, o.strokeWidth || 'thin');
  if (o.radius) H.radius(f, o.radius);
  f.clipsContent = !!o.clip;
  return f;
};
// w/h: número (FIXED), 'FILL' (solo dentro de auto layout) o 'HUG' (solo frames con auto layout).
H.size = (n, w, h) => {
  const inAL = n.parent && 'layoutMode' in n.parent && n.parent.layoutMode !== 'NONE';
  const isAL = 'layoutMode' in n && n.layoutMode !== 'NONE';
  const apply = (axis, val) => {
    const key = axis === 'x' ? 'layoutSizingHorizontal' : 'layoutSizingVertical';
    if (typeof val === 'number') {
      axis === 'x' ? n.resize(val, Math.max(n.height, 0.01)) : n.resize(n.width, val);
      if (inAL || isAL) n[key] = 'FIXED';
    } else if (val === 'FILL' && inAL) n[key] = 'FILL';
    else if (val === 'HUG' && isAL) n[key] = 'HUG';
  };
  apply('x', w); apply('y', h);
};

// ---- Texto ------------------------------------------------------------------
// H.text(parent, 'Hola', 'Text/S/Regular', 'Text/Secondary', {w:'FILL'|number, name})
H.text = async (parent, chars, styleName, color = 'Text/Primary', o = {}) => {
  const t = figma.createText();
  const st = H.style(styleName);
  t.fontName = st.fontName;
  t.characters = chars;
  await t.setTextStyleIdAsync(st.id);
  H.fill(t, color);
  t.name = o.name || chars.split('\n')[0].slice(0, 40);
  if (parent) parent.appendChild(t);
  if (o.w === undefined || o.w === 'HUG') t.textAutoResize = 'WIDTH_AND_HEIGHT';
  else { if (typeof o.w === 'number') t.resize(o.w, t.height); else t.layoutSizingHorizontal = 'FILL'; t.textAutoResize = 'HEIGHT'; }
  return t;
};
// Texto con **negritas** (Markdown mínimo). Negrita → boldStyle + Text/Primary; resto → baseStyle + color.
H.md = async (parent, src, o = {}) => {
  const base = o.base || 'Text/S/Regular', bold = o.bold || 'Text/S/Bold';
  const color = o.color || 'Text/Secondary', boldColor = o.boldColor || 'Text/Primary';
  const parts = []; let plain = '';
  src.split(/(\*\*[^*]+\*\*)/g).forEach(s => {
    if (!s) return;
    const isB = s.startsWith('**') && s.endsWith('**');
    const txt = isB ? s.slice(2, -2) : s;
    parts.push({ start: plain.length, end: plain.length + txt.length, b: isB });
    plain += txt;
  });
  const t = await H.text(parent, plain, base, color, { w: o.w === undefined ? 'FILL' : o.w, name: o.name });
  for (const p of parts) if (p.b && p.end > p.start) {
    await t.setRangeTextStyleIdAsync(p.start, p.end, H.style(bold).id);
    t.setRangeFills(p.start, p.end, [H.paint(boldColor)]);
  }
  return t;
};
// Lista de viñetas: un TEXT por línea, con "• ".
H.bullets = async (parent, items, o = {}) => { const out = []; for (const s of items) out.push(await H.md(parent, '• ' + s, o)); return out; };

// ---- Piezas de la ficha ------------------------------------------------------
H.line = (parent) => {
  const l = figma.createLine();
  l.name = 'Line';
  parent.appendChild(l);
  l.resize(H.INNER_W, 0);
  try { l.layoutSizingHorizontal = 'FILL'; } catch (e) {}
  H.stroke(l, 'Borders and dividers/Subtle', 'medium');
  return l;
};
// Cabecera estándar: Heading/L + subtítulo Text/S/Regular en Text/Secondary.
H.header = async (parent, title, subtitle, o = {}) => {
  const h = H.frame(parent, 'Header', { gap: o.gap || 8, w: 'FILL' });
  await H.text(h, title, o.titleStyle || 'Heading/L', 'Text/Primary', { w: 'FILL' });
  if (subtitle) await H.md(h, subtitle, { w: 'FILL' });
  return h;
};
// Busca la ficha; crea/reemplaza el apartado `nodeName` en su sitio canónico.
H.section = (doc, nodeName, o = {}) => {
  const old = doc.children.find(c => c.name === nodeName);
  const idx = H.SECTIONS.indexOf(nodeName);
  const s = figma.createFrame();
  s.name = nodeName;
  s.layoutMode = 'VERTICAL';
  s.fills = [];
  if (old) { doc.insertChild(doc.children.indexOf(old), s); old.remove(); }
  else {
    // inserta tras el último apartado canónico anterior que exista
    let pos = 0;
    doc.children.forEach((c, i) => { if (H.SECTIONS.indexOf(c.name) > -1 && H.SECTIONS.indexOf(c.name) < idx) pos = i + 1; });
    doc.insertChild(pos, s);
  }
  s.layoutSizingHorizontal = 'FILL';
  s.layoutSizingVertical = 'HUG';
  H.pad(s, o.first ? 80 : 40, 80, o.bottom || 0, 80);
  H.gap(s, o.gap || 40);
  H.fill(s, 'Surface/Default');
  return s;
};
// Fila Texto (480) + Canvas
H.row = (parent, o = {}) => H.frame(parent, 'Row', { dir: 'H', gap: 40, w: 'FILL' });
H.textCol = (row, w = 480) => H.frame(row, 'Text', { gap: 12, w });
// Lienzo: 'grey' (Grey/50) o 'white' (Surface/Default + borde Borders and dividers/Default)
H.canvas = (parent, name = 'Canvas', o = {}) => {
  const white = o.variant === 'white';
  const p = o.pad || [32, 40, 32, 40];
  return H.frame(parent, name, {
    dir: o.dir || 'V', gap: o.gap === undefined ? 16 : o.gap, pad: p, w: o.w || 'FILL', h: o.h,
    fill: white ? 'Surface/Default' : 'Grey/50', stroke: white ? 'Borders and dividers/Default' : null,
    radius: '2XL', main: 'CENTER', cross: 'CENTER',
  });
};

// ---- Componentes ---------------------------------------------------------------
// Página y sección de trabajo. Para pruebas: SPEC.page / SPEC.section (se crea la sección si no existe).
H.section0 = async () => {
  const spec = H.spec || {};
  const pageName = spec.page || H.PAGE, secName = spec.section || H.SECTION;
  const page = figma.root.children.find(p => p.name === pageName);
  if (!page) throw new Error('No existe la página ' + pageName);
  await figma.setCurrentPageAsync(page);
  let sec = page.children.find(n => n.type === 'SECTION' && n.name === secName);
  if (!sec && spec.section) { sec = figma.createSection(); sec.name = secName; page.appendChild(sec); sec.x = 0; sec.y = 6000; sec.resizeWithoutConstraints(4000, 4000); }
  if (!sec) throw new Error('No existe la sección ' + secName);
  return sec;
};
H.findSet = (sec, name) => sec.findOne(n => (n.type === 'COMPONENT_SET' || n.type === 'COMPONENT') && n.name === name);
H.findDoc = (sec, name) => sec.children.find(n => n.type === 'FRAME' && n.name === 'Documentation ' + name);
// Siguiente columna libre a la derecha de todo lo que hay en la sección.
H.nextColumnX = (sec) => {
  let max = 0;
  for (const c of sec.children) max = Math.max(max, c.x + c.width);
  return Math.round(max + H.COL_GAP);
};
// Busca la variante cuyo variantProperties encaja con props (las no indicadas: valor por defecto).
H.variant = (set, props = {}) => {
  if (set.type === 'COMPONENT') return set;
  const defs = set.componentPropertyDefinitions;
  const want = {};
  for (const [k, d] of Object.entries(defs)) if (d.type === 'VARIANT') want[k] = props[k] !== undefined ? props[k] : d.defaultValue;
  const v = set.children.find(c => Object.entries(want).every(([k, val]) => c.variantProperties[k] === val));
  if (!v) throw new Error('No existe la variante ' + JSON.stringify(want) + ' en ' + set.name);
  return v;
};
H.loadInstanceFonts = async (inst) => {
  for (const t of inst.findAll(n => n.type === 'TEXT')) {
    if (t.fontName === figma.mixed) { for (const s of t.getStyledTextSegments(['fontName'])) await figma.loadFontAsync(s.fontName); }
    else await figma.loadFontAsync(t.fontName);
  }
};
// Crea instancia con props de variante y textos/booleanos por nombre corto: {Label:'Código'}
H.instance = async (parent, set, props = {}, texts = {}) => {
  const inst = H.variant(set, props).createInstance();
  if (parent) parent.appendChild(inst);
  await H.loadInstanceFonts(inst);
  const set2 = {};
  for (const [k, val] of Object.entries(texts)) {
    const full = Object.keys(inst.componentProperties).find(p => p.split('#')[0] === k);
    if (full) set2[full] = val;
  }
  if (Object.keys(set2).length) inst.setProperties(set2);
  return inst;
};

// ---- Componentes de documentación (librería remota) ----------------------
H._docs = null;
// La librería de origen no está publicada: importByKey falla. Se toman de una instancia que ya
// exista en el archivo (las fichas existentes usan Cell y _Docs / Variable Item).
H.docsSets = async () => {
  if (H._docs) return H._docs;
  const get = async (key, name) => {
    try { return (await figma.importComponentByKeyAsync(key)).parent; } catch (e) {}
    const inst = figma.root.findOne(n => n.type === 'INSTANCE' && n.name === name);
    if (!inst) throw new Error('No encuentro el componente de documentación "' + name + '" en el archivo');
    const mc = await inst.getMainComponentAsync();
    return mc.parent && mc.parent.type === 'COMPONENT_SET' ? mc.parent : mc;
  };
  H._docs = { cell: await get(H.DOCS_KEYS.cell, 'Cell'), chip: await get(H.DOCS_KEYS.chip, '_Docs / Variable Item') };
  return H._docs;
};
const _prop = (inst, short) => Object.keys(inst.componentProperties).find(p => p.split('#')[0] === short);
const _setChipText = async (chip, text) => {
  await H.loadInstanceFonts(chip);
  const p = _prop(chip, 'Text');
  if (p) chip.setProperties({ [p]: text });
  // En Type=Text el texto no está enlazado a la propiedad: se escribe también en el nodo visible.
  const t = chip.findAll(n => n.type === 'TEXT' && n.visible).pop();
  if (t && t.characters !== text) t.characters = text;
};
// Chip de token / atributo. sample = nombre de variable de color para la muestra.
H.chip = async (parent, text, sample) => {
  const { chip } = await H.docsSets();
  const v = chip.children.find(c => c.variantProperties.Type === (sample ? 'Variable sample' : 'Text'));
  const i = v.createInstance();
  if (parent) parent.appendChild(i);
  await _setChipText(i, text);
  if (sample) { const sw = i.findOne(n => n.type === 'RECTANGLE'); if (sw) H.fill(sw, sample); }
  return i;
};
// Celda de tabla. type: 'Header' | 'Default' | 'Type' (chip con muestra de token)
H.cell = async (parent, type, value, w) => {
  const { cell } = await H.docsSets();
  const i = cell.children.find(c => c.variantProperties.Type === type).createInstance();
  parent.appendChild(i);
  await H.loadInstanceFonts(i);
  if (type === 'Header') i.setProperties({ [_prop(i, 'Edit title')]: value });
  else if (type === 'Default') i.setProperties({ [_prop(i, 'Edit Text')]: value });
  else if (type === 'Type') {
    const chip = i.findOne(n => n.type === 'INSTANCE');
    await _setChipText(chip, value);
    const sw = chip.findOne(n => n.type === 'RECTANGLE');
    if (sw && H._vars[value] && H._vars[value].resolvedType === 'COLOR') H.fill(sw, value);
  }
  if (w) { i.layoutSizingHorizontal = 'FIXED'; i.resize(w, i.height); }
  return i;
};
// Tabla: headers ['Estado', ...]; rows [['Default', {token:'Surface/Default'}, '—', ...]]
H.table = async (parent, headers, rows, widths) => {
  const W = widths || headers.map(() => Math.floor(H.INNER_W / headers.length));
  const tb = H.frame(parent, 'Table', { w: 'FILL' });
  const hr = H.frame(tb, 'Row', { dir: 'H', w: 'FILL' });
  for (let i = 0; i < headers.length; i++) await H.cell(hr, 'Header', headers[i], W[i]);
  for (const r of rows) {
    const row = H.frame(tb, 'Row', { dir: 'H', w: 'FILL' });
    for (let i = 0; i < r.length; i++) {
      const c = r[i];
      if (c && typeof c === 'object' && c.token) await H.cell(row, 'Type', c.token, W[i]);
      else await H.cell(row, 'Default', c === undefined || c === null || c === '' ? '—' : String(c), W[i]);
    }
  }
  return tb;
};

// ---- Anatomía ------------------------------------------------------------------
H.marker = async (parent, n) => {
  const m = H.frame(parent, String(n), { dir: 'V', w: 32, h: 32, fill: 'Surface/Default', stroke: 'Borders and dividers/Strong', strokeWidth: 'medium', radius: 'Full', main: 'CENTER', cross: 'CENTER' });
  await H.text(m, String(n), 'Text/XS/Bold', 'Text/Primary');
  return m;
};
H.pointer = (parent, x, y, w, h) => {
  const r = figma.createRectangle();
  r.name = 'Pointer';
  parent.appendChild(r);
  r.x = x; r.y = y; r.resize(Math.max(w, 2), Math.max(h, 2));
  H.fill(r, 'Borders and dividers/Strong');
  return r;
};

// ---- Redlines (excepción: colores de anotación en crudo) --------------------
H._rl = (parent, name, x, y, w, h, kind) => {
  const r = figma.createRectangle(); r.name = name; parent.appendChild(r);
  r.x = x; r.y = y; r.resize(Math.max(w, 1), Math.max(h, 1));
  r.fills = [{ type: 'SOLID', color: H.REDLINE[kind].color, opacity: H.REDLINE[kind].opacity }];
  return r;
};
H._rlLabel = async (parent, txt, x, y) => {
  await figma.loadFontAsync({ family: 'Roboto', style: 'Regular' });
  const f = figma.createFrame(); f.name = 'Spacer'; parent.appendChild(f);
  f.layoutMode = 'HORIZONTAL'; f.primaryAxisSizingMode = 'AUTO'; f.counterAxisSizingMode = 'AUTO';
  f.paddingLeft = f.paddingRight = 3; f.cornerRadius = 4;
  f.fills = [{ type: 'SOLID', color: H.REDLINE.label.color }];
  const t = figma.createText(); t.fontName = { family: 'Roboto', style: 'Regular' }; t.fontSize = 11;
  t.characters = String(txt); t.fills = [{ type: 'SOLID', color: { r: 1, g: 1, b: 1 } }]; f.appendChild(t);
  f.x = Math.round(x - f.width / 2); f.y = Math.round(y - f.height / 2);
  return f;
};
// Dibuja paddings, gaps, alto y ancho de `inst` dentro de un frame "Redlines" superpuesto en `holder` (sin auto layout).
// zoom: factor con el que se ha escalado la instancia (inst.rescale). Las cotas muestran el valor real (medida / zoom).
H.redlines = async (holder, inst, zoom = 1) => {
  const R = figma.createFrame(); R.name = 'Redlines'; R.fills = []; R.clipsContent = false;
  holder.appendChild(R); R.x = 0; R.y = 0; R.resize(holder.width, holder.height);
  const ox = inst.x, oy = inst.y, W = inst.width, Hh = inst.height;
  const val = (n) => Math.round(n / zoom);
  if (inst.layoutMode && inst.layoutMode !== 'NONE') {
    const p = { t: inst.paddingTop, r: inst.paddingRight, b: inst.paddingBottom, l: inst.paddingLeft };
    if (p.t) { H._rl(R, 'Padding top', ox, oy, W, p.t, 'padding'); await H._rlLabel(R, val(p.t), ox + W / 2, oy + p.t / 2); }
    if (p.b) { H._rl(R, 'Padding bottom', ox, oy + Hh - p.b, W, p.b, 'padding'); await H._rlLabel(R, val(p.b), ox + W / 2, oy + Hh - p.b / 2); }
    if (p.l) { H._rl(R, 'Padding left', ox, oy, p.l, Hh, 'padding'); await H._rlLabel(R, val(p.l), ox + p.l / 2, oy + Hh / 2); }
    if (p.r) { H._rl(R, 'Padding right', ox + W - p.r, oy, p.r, Hh, 'padding'); await H._rlLabel(R, val(p.r), ox + W - p.r / 2, oy + Hh / 2); }
    const kids = inst.children.filter(c => c.visible && c.layoutPositioning !== 'ABSOLUTE');
    for (const k of kids) H._rl(R, 'Child element overlay', ox + k.x, oy + k.y, k.width, k.height, 'content');
    for (let i = 0; i < kids.length - 1; i++) {
      const a = kids[i], b = kids[i + 1];
      if (inst.layoutMode === 'VERTICAL') {
        const y0 = a.y + a.height, g = b.y - y0;
        if (g > 0) { H._rl(R, 'Item spacing', ox, oy + y0, W, g, 'gap'); await H._rlLabel(R, val(g), ox + W + 14, oy + y0 + g / 2); }
      } else {
        const x0 = a.x + a.width, g = b.x - x0;
        if (g > 0) { H._rl(R, 'Item spacing', ox + x0, oy, g, Hh, 'gap'); await H._rlLabel(R, val(g), ox + x0 + g / 2, oy - 12); }
      }
    }
  }
  await H._rlLabel(R, val(Hh), ox - 22, oy + Hh / 2);
  await H._rlLabel(R, val(W), ox + W / 2, oy + Hh + 14);
  return R;
};
// Zoom para que las cotas se lean en componentes pequeños: x2 si el lado menor < 48px o el ancho < 160px.
H.redlineZoom = (inst) => (Math.min(inst.width, inst.height) < 48 || inst.width < 160) ? 2 : 1;

// ---- Tokens por parte -----------------------------------------------------------
H._varName = async (paint) => {
  if (!paint || !paint.boundVariables || !paint.boundVariables.color) return null;
  const v = await figma.variables.getVariableByIdAsync(paint.boundVariables.color.id);
  return v ? v.name : null;
};
// Tokens de un nodo: relleno, borde y color del contenido (primer texto o, si no hay, primer vector/icono).
// Entra en instancias, así que sirve para partes hechas con otros componentes (p. ej. Button / Primary).
H.tokensOf = async (node) => {
  const first = (arr) => Array.isArray(arr) ? arr.find(p => p.visible !== false) : null;
  const isText = node.type === 'TEXT';                // en un texto, el relleno es el color del texto, no un fondo
  const bg = isText ? null : await H._varName(first(node.fills));
  const bd = isText ? null : await H._varName(first(node.strokes));
  let fg = null;
  if (node.type === 'TEXT') fg = await H._varName(first(node.fills));
  else if ('findAll' in node) {
    const t = node.findOne(n => n.type === 'TEXT' && n.visible);
    const ic = t ? null : node.findOne(n => ['VECTOR', 'BOOLEAN_OPERATION', 'ELLIPSE', 'STAR', 'POLYGON'].includes(n.type) && n.visible);
    const src = t || ic;
    if (src) fg = await H._varName(first(src.fills)) || await H._varName(first(src.strokes));
  }
  return { bg, bd, fg };
};
// Filas automáticas de la tabla de tokens.
//  - Sin parts: una fila por valor de `byProp` (relleno, borde y contenido de la variante).
//  - Con parts (nombres de capa): una fila por parte y combinación de tokens distinta, recorriendo todas las variantes.
//    La etiqueta es "Parte · estado": el State de la propia parte si es una instancia (p. ej. un botón),
//    si no el valor de `byProp` en esa variante.
H.autoTokenRows = async (set, byProp = 'State', parts) => {
  const variants = set.type === 'COMPONENT_SET' ? set.children : [set];
  const cell = (t) => t ? { token: t } : '—';
  const rows = [], seen = new Set();
  for (const target of (parts && parts.length ? parts : [null])) {
    for (const v of variants) {
      const node = target ? v.findOne(n => n.name === target) : v;
      if (!node) continue;
      const tk = await H.tokensOf(node);
      if (!tk.bg && !tk.bd && !tk.fg) continue;
      const sig = (target || '') + '|' + tk.bg + '|' + tk.bd + '|' + tk.fg;
      if (seen.has(sig)) continue;
      seen.add(sig);
      const vp = v.variantProperties || {};
      const own = node.type === 'INSTANCE' && node.componentProperties.State ? node.componentProperties.State.value : null;
      const what = own || (vp[byProp] !== undefined ? vp[byProp] : Object.entries(vp).map(([k, x]) => k + '=' + x).join(', '));
      rows.push([target ? target + ' · ' + what : what, cell(tk.bg), cell(tk.bd), cell(tk.fg)]);
    }
  }
  return rows;
};

H.docFrame = (sec, name) => H.findDoc(sec, name);
H.requireDoc = (sec, name) => {
  const d = H.findDoc(sec, name);
  if (!d) throw new Error('No existe "Documentation ' + name + '". Ejecuta antes build-section-doc.js.');
  return d;
};
H.requireSet = (sec, name) => {
  const s = H.findSet(sec, name);
  if (!s) throw new Error('No existe el componente ' + name + ' en la sección.');
  return s;
};
// Persistencia: el contexto del plugin se conserva entre llamadas a figma_execute.
// Basta con pegar helpers.js UNA vez por sesión; los build-*.js usan globalThis.H.
// Si el plugin se recarga, H desaparece y los scripts avisan para volver a cargarlo.
H.VERSION = '1.1.0';
globalThis.H = H;
// ============================ fin helpers.js ================================
