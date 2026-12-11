/**
 * Estilo «Grafito» de la herramienta Storybook (no del sistema de diseño).
 * Estos colores no vienen de Figma y solo se usan dentro de `.storybook/`.
 * Los mismos valores están como variables CSS en `manager-head.html` y `docs.css`.
 */
import { create } from 'storybook/theming/create';

const graphite = {
  900: '#101216',
  800: '#181B22',
  700: '#232833',
  600: '#343B4A',
  300: '#9CA3AF',
  100: '#E4E7EC',
};

const light = {
  bg: '#FFFFFF',
  subtle: '#F6F7F9',
  border: '#E5E7EC',
  text: '#2A2F3A',
  muted: '#565C68',
};

/** Acento «Pizarra»: gris frío que no compite con el rojo de los componentes */
const accent = '#465163';
/** El mismo gris, aclarado para que se lea sobre grafito */
const accentOnDark = '#C5CEDB';

const fontBase = "'Roboto', system-ui, -apple-system, 'Segoe UI', sans-serif";
const fontCode = "ui-monospace, 'SF Mono', Menlo, Consolas, monospace";

const logo = `<span class="brand"><svg width="28" height="28" viewBox="0 0 28 28" aria-hidden="true" focusable="false"><rect width="28" height="28" rx="8" fill="${accentOnDark}"/><rect x="7" y="7" width="6" height="6" rx="2" fill="${graphite[900]}"/><rect x="15" y="7" width="6" height="6" rx="3" fill="${graphite[900]}" opacity=".6"/><rect x="7" y="15" width="6" height="6" rx="3" fill="${graphite[900]}" opacity=".6"/><rect x="15" y="15" width="6" height="6" rx="2" fill="${graphite[900]}"/></svg>Design system</span>`;

/** Interfaz de Storybook: barra lateral, barra superior y panel de addons */
export const managerTheme = create({
  base: 'dark',
  brandTitle: logo,
  fontBase,
  fontCode,

  colorPrimary: accent,
  colorSecondary: accentOnDark,

  appBg: graphite[900],
  appContentBg: graphite[800],
  appPreviewBg: light.bg,
  appBorderColor: graphite[700],
  appBorderRadius: 10,

  textColor: graphite[100],
  textMutedColor: graphite[300],
  textInverseColor: graphite[900],

  barBg: graphite[900],
  barTextColor: graphite[300],
  barHoverColor: accentOnDark,
  barSelectedColor: accentOnDark,

  inputBg: graphite[800],
  inputBorder: graphite[600],
  inputTextColor: graphite[100],
  inputBorderRadius: 8,
});

/** Páginas Docs: claras, para que los componentes se vean sobre blanco */
export const docsTheme = create({
  base: 'light',
  fontBase,
  fontCode,

  colorPrimary: accent,
  colorSecondary: accent,

  appBg: light.subtle,
  appContentBg: light.bg,
  appPreviewBg: light.bg,
  appBorderColor: light.border,
  appBorderRadius: 10,

  textColor: light.text,
  textMutedColor: light.muted,

  barBg: light.bg,
});
