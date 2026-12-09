// build-section-tokens.js — 5. Tokens y propiedades (nodo "Properties and Design Tokens")
// SPEC.tokens = {
//   subtitle: 'Tokens semánticos aplicados por estado.',
//   columns: ['Estado', 'Background', 'Border', 'Texto / Icono'],
//   widths?: [160, 293, 331, 293],                 // suman 1077
//   rows: [ ['Default', {token:'Surface/Default'}, {token:'Borders and dividers/Interactive'}, {token:'Text/Secondary'}] ]
//          | 'auto'   → se leen del component set (relleno, borde y primer texto de cada valor de `byProp`)
//   byProp?: 'State',
//   propUsage: { Label: 'Nombre visible del campo.', Size: 'Altura 40px o 48px.' }   // columna "Uso"
// }
if (typeof H === 'undefined' || !H.VERSION) throw new Error('H no está cargado: ejecuta antes scripts/helpers.js en figma_execute');
await H.init(SPEC);
const sec = await H.section0();
const doc = H.requireDoc(sec, SPEC.name);
const set = H.requireSet(sec, SPEC.name);
const T = SPEC.tokens;
const s = H.section(doc, 'Properties and Design Tokens');
await H.header(s, 'Tokens y propiedades', T.subtitle || 'Tokens semánticos aplicados por estado.');

const varName = async (paint) => {
  if (!paint || !paint.boundVariables || !paint.boundVariables.color) return null;
  const v = await figma.variables.getVariableByIdAsync(paint.boundVariables.color.id);
  return v ? v.name : null;
};
let rows = T.rows;
if (rows === 'auto') {
  const prop = T.byProp || 'State';
  const defs = set.componentPropertyDefinitions[prop];
  rows = [];
  for (const val of defs.variantOptions) {
    const v = H.variant(set, { [prop]: val });
    const bg = await varName(Array.isArray(v.fills) && v.fills[0]);
    const bd = await varName(Array.isArray(v.strokes) && v.strokes[0]);
    const t = v.findOne(n => n.type === 'TEXT' && n.visible);
    const tx = t ? await varName(Array.isArray(t.fills) && t.fills[0]) : null;
    rows.push([val, bg ? { token: bg } : '—', bd ? { token: bd } : '—', tx ? { token: tx } : '—']);
  }
}
await H.table(s, T.columns || ['Estado', 'Background', 'Border', 'Texto / Icono'], rows, T.widths || [160, 293, 331, 293]);

// Propiedades del componente en Figma (se leen del set)
const pr = H.frame(s, 'Propiedades', { gap: 16, w: 'FILL' });
await H.text(pr, 'Propiedades del componente en Figma', 'Heading/M', 'Text/Primary', { w: 'FILL' });
const TYPE = { VARIANT: 'Variante', TEXT: 'Texto', BOOLEAN: 'Booleano', INSTANCE_SWAP: 'Instancia' };
const defs = set.type === 'COMPONENT_SET' ? set.componentPropertyDefinitions : set.componentPropertyDefinitions;
const propRows = Object.entries(defs).map(([k, d]) => {
  const name = k.split('#')[0];
  const values = d.type === 'VARIANT' ? d.variantOptions.join(' · ')
    : d.type === 'TEXT' ? '“' + d.defaultValue + '”'
    : d.type === 'BOOLEAN' ? 'true · false' : 'Instancia';
  return [name, TYPE[d.type] || d.type, values, (T.propUsage || {})[name] || ''];
});
await H.table(pr, ['Propiedad', 'Tipo', 'Valores', 'Uso'], propRows, [200, 160, 360, 357]);
H.line(s);
return { section: s.id, rows: rows.length, props: propRows.length };
