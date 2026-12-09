// ============================================================================
// component-helpers.js — construir el component set (fase 4).
// Se pega una vez por sesión, DESPUÉS de cargar helpers.js (extiende globalThis.H).
if (typeof H === 'undefined') throw new Error('Carga antes helpers.js');
// El código de cada componente lo escribe Claude a partir de la especificación
// aprobada; estas funciones garantizan nombres, tokens y propiedades correctas.
// ============================================================================

// Crea una variante: un COMPONENT con auto layout y todo enlazado.
// name = 'Size=M, State=Default'   o = mismas opciones que H.frame (fill/stroke/radius/pad/gap…)
H.variantComp = (name, o = {}) => {
  const c = figma.createComponent();
  c.name = name;
  c.fills = [];
  c.layoutMode = o.dir === 'H' ? 'HORIZONTAL' : 'VERTICAL';
  H.gap(c, o.gap || 0);
  const p = o.pad || [0, 0, 0, 0];
  H.pad(c, p[0], p[1], p[2], p[3]);
  c.primaryAxisAlignItems = o.main || 'MIN';
  c.counterAxisAlignItems = o.cross || 'MIN';
  c.primaryAxisSizingMode = 'AUTO';
  c.counterAxisSizingMode = 'AUTO';
  if (typeof o.w === 'number') { c.resize(o.w, c.height); c.layoutSizingHorizontal = 'FIXED'; }
  if (typeof o.h === 'number') { c.resize(c.width, o.h); c.layoutSizingVertical = 'FIXED'; }
  if (o.fill) H.fill(c, o.fill);
  if (o.stroke) H.stroke(c, o.stroke, o.strokeWidth || 'thin');
  if (o.radius) H.radius(c, o.radius);
  return c;
};

// Estado de foco: siempre el estilo de efecto "Focus style" (doble anillo Ring outer + Ring inner).
H.focus = async (node) => {
  const st = (await figma.getLocalEffectStylesAsync()).find(s => s.name === 'Focus style');
  if (!st) throw new Error('No existe el estilo de efecto "Focus style"');
  await node.setEffectStyleIdAsync(st.id);
};
H.elevation = async (node, level /* 'S'|'M'|'L' */) => {
  const st = (await figma.getLocalEffectStylesAsync()).find(s => s.name === 'Elevation/' + level);
  if (!st) throw new Error('No existe Elevation/' + level);
  await node.setEffectStyleIdAsync(st.id);
};

// Instancia de un componente existente del sistema (Icon / X, Button / Primary…), buscado en todo el archivo.
H.useComponent = async (parent, name, props = {}, texts = {}) => {
  const set = figma.root.findOne(n => (n.type === 'COMPONENT_SET' || (n.type === 'COMPONENT' && n.parent.type !== 'COMPONENT_SET')) && n.name === name);
  if (!set) throw new Error('No existe el componente ' + name);
  return H.instance(parent, set, props, texts);
};

// Une las variantes en un set, lo nombra y lo ordena en rejilla.
// colProp: propiedad que va en columnas (p. ej. 'State'); el resto forma las filas.
H.combine = (comps, setName, sec, x, y, colProp) => {
  const set = figma.combineAsVariants(comps, sec);
  set.name = setName;
  const GAP = 24, PAD = 24;
  const parse = c => Object.fromEntries(c.name.split(',').map(s => s.trim().split('=')));
  const cols = colProp ? [...new Set(comps.map(c => parse(c)[colProp]))] : [null];
  const rowKey = c => Object.entries(parse(c)).filter(([k]) => k !== colProp).map(([k, v]) => k + '=' + v).join(',');
  const rows = [...new Set(comps.map(rowKey))];
  const colW = cols.map(cv => Math.max(...comps.filter(c => !colProp || parse(c)[colProp] === cv).map(c => c.width)));
  const rowH = rows.map(rk => Math.max(...comps.filter(c => rowKey(c) === rk).map(c => c.height)));
  for (const c of comps) {
    const ci = colProp ? cols.indexOf(parse(c)[colProp]) : 0;
    const ri = rows.indexOf(rowKey(c));
    c.x = PAD + colW.slice(0, ci).reduce((a, b) => a + b + GAP, 0);
    c.y = PAD + rowH.slice(0, ri).reduce((a, b) => a + b + GAP, 0);
  }
  set.resizeWithoutConstraints(
    PAD * 2 + colW.reduce((a, b) => a + b, 0) + GAP * (colW.length - 1),
    PAD * 2 + rowH.reduce((a, b) => a + b, 0) + GAP * (rowH.length - 1));
  set.x = x; set.y = y;
  return set;
};

// Propiedad TEXT / BOOLEAN / INSTANCE_SWAP enlazada a las capas `layerName` de todas las variantes.
// type 'TEXT' → characters, 'BOOLEAN' → visible, 'INSTANCE_SWAP' → mainComponent (default = id del componente)
H.addProp = (set, propName, type, defaultValue, layerName) => {
  const key = set.addComponentProperty(propName, type, defaultValue);
  const field = type === 'TEXT' ? 'characters' : type === 'BOOLEAN' ? 'visible' : 'mainComponent';
  let linked = 0;
  for (const v of set.children) {
    for (const n of v.findAll(x => x.name === layerName)) {
      n.componentPropertyReferences = Object.assign({}, n.componentPropertyReferences, { [field]: key });
      linked++;
    }
  }
  if (!linked) throw new Error('La propiedad ' + propName + ' no se ha enlazado: no hay capas "' + layerName + '"');
  return key;
};
globalThis.H = H;
// ======================== fin component-helpers.js =========================
