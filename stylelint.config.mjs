/**
 * Regla del sistema: solo tokens.
 * Ningún color ni medida (px, rem, em…) escrito a mano fuera de los archivos generados
 * (src/tokens/tokens.css y tokens.ts). Se usa siempre var(--token).
 *
 * La usan `npm run lint:tokens` (scripts/check-tokens.mjs), el hook de Claude Code,
 * el pre-commit y el build de Vercel. No admite comentarios `stylelint-disable`.
 */

const TOKENS = 'Usa el token de src/tokens/tokens.css: var(--…)';

/** Unidades de longitud: ninguna medida se escribe a mano. */
const LENGTH_UNITS = [
  'px', 'rem', 'em', 'ex', 'rex', 'ch', 'rch', 'cap', 'rcap', 'ic', 'ric', 'lh', 'rlh',
  'vw', 'vh', 'vi', 'vb', 'vmin', 'vmax',
  'svw', 'svh', 'svi', 'svb', 'svmin', 'svmax',
  'lvw', 'lvh', 'lvi', 'lvb', 'lvmin', 'lvmax',
  'dvw', 'dvh', 'dvi', 'dvb', 'dvmin', 'dvmax',
  'cqw', 'cqh', 'cqi', 'cqb', 'cqmin', 'cqmax',
  'cm', 'mm', 'q', 'in', 'pt', 'pc',
];

/** Funciones que crean un color nuevo. */
const COLOR_FUNCTIONS = [
  'rgb', 'rgba', 'hsl', 'hsla', 'hwb', 'lab', 'lch', 'oklab', 'oklch', 'color', 'color-mix',
  'light-dark', 'device-cmyk',
];

/** Propiedades que solo aceptan var(--token) (o una de las palabras clave de abajo). */
const TOKEN_ONLY_PROPERTIES = [
  // Color
  '/color$/', 'background', 'fill', 'stroke', 'box-shadow', 'text-shadow',
  // Espaciado
  '/^(margin|padding)(-.+)?$/', '/^(row-|column-)?gap$/', '/^inset(-.+)?$/',
  'top', 'right', 'bottom', 'left',
  // Tamaños
  '/^(min-|max-)?(width|height|block-size|inline-size)$/',
  'font-size', 'line-height', 'letter-spacing',
  // Radios y bordes
  '/^border(-.+)?-radius$/', '/^border(-.+)?-width$/', 'outline-width', 'outline-offset',
];

/** Valores que no son ni un color ni una medida, y por eso se permiten. */
const ALLOWED_KEYWORDS = [
  '0', 'auto', 'none', 'normal', 'inherit', 'initial', 'unset', 'revert', 'revert-layer',
  'transparent', 'currentColor', '100%', 'fit-content', 'min-content', 'max-content',
  // Una capa de un fondo con varias (`linear-gradient(…),`): lo de dentro lo vigilan las otras reglas
  '/^[a-z-]+\\(.*\\),$/',
  // Separador entre posición y tamaño en `background`
  '/',
  // Colores del sistema: solo tienen sentido en @media (forced-colors: active)
  '/^(Canvas|CanvasText|LinkText|VisitedText|ActiveText|ButtonFace|ButtonText|ButtonBorder|Field|FieldText|Highlight|HighlightText|SelectedItem|SelectedItemText|Mark|MarkText|GrayText|AccentColor|AccentColorText)$/',
];

export default {
  plugins: ['stylelint-declaration-strict-value'],
  ignoreFiles: ['src/tokens/**', 'node_modules/**', 'storybook-static/**', 'dist/**'],
  rules: {
    'color-no-hex': [true, { message: `Color hexadecimal escrito a mano. ${TOKENS}` }],
    'color-named': ['never', { message: (name) => `Color con nombre (${name}) escrito a mano. ${TOKENS}` }],
    'function-disallowed-list': [COLOR_FUNCTIONS, {
      message: (fn) => `Función de color ${fn}() escrita a mano. ${TOKENS}`,
    }],
    'unit-disallowed-list': [LENGTH_UNITS, {
      // Los tokens no se pueden usar en @media: los puntos de corte son la única excepción
      ignoreMediaFeatureNames: { px: ['min-width', 'max-width', 'width', 'min-height', 'max-height', 'height'] },
      message: (unit) => `Medida en ${unit} escrita a mano. ${TOKENS}`,
    }],
    'scale-unlimited/declaration-strict-value': [TOKEN_ONLY_PROPERTIES, {
      ignoreValues: ALLOWED_KEYWORDS,
      ignoreVariables: true,
      ignoreFunctions: true,
      message: 'Valor escrito a mano en "${property}": "${value}". ' + TOKENS,
    }],
  },
};
