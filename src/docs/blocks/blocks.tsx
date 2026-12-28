/**
 * Bloques para las páginas de Fundamentos. Leen los tokens generados desde Figma
 * (src/tokens/tokens.ts): las tablas nunca se copian a mano.
 * Solo se estilan con tokens (ver blocks.css).
 */
import type { CSSProperties, ReactNode } from 'react';
import { tokens, textStyles, effectStyles, type Token } from '../../tokens/tokens';
import { Icon } from '../../components/Icon/Icon';
import { iconNames, type IconName } from '../../components/Icon/icons';
import { contrastRatio, formatRatio, hexToRgb, rgbToHsl, textLevel } from './color';
import './blocks.css';

// ---------------------------------------------------------------------------
// Utilidades

const byName = new Map(tokens.map((t) => [t.name, t]));

/** Busca un token por su nombre de Figma. Falla si no existe, para detectar nombres que cambian en Figma. */
function token(name: string): Token {
  const t = byName.get(name);
  if (!t) throw new Error(`No existe la variable de Figma "${name}"`);
  return t;
}

const inCollection = (collection: string, prefix = '') =>
  tokens.filter((t) => t.collection === collection && t.name.startsWith(prefix));

const varOf = (t: Token) => `var(${t.cssVar})`;
const nf = new Intl.NumberFormat('es-ES', { maximumFractionDigits: 4 });
const pxRem = (px: number) => `${px}px · ${nf.format(px / 16)}rem`;
/** Muestra los nombres de Figma con espacios alrededor de «/», como en la documentación de Figma. */
const figmaLabel = (name: string) => name.split('/').join(' / ');

function Root({ children, className = '' }: { children: ReactNode; className?: string }) {
  // sb-unstyled: evita que los estilos de Docs se mezclen con los del bloque
  return <div className={`sb-unstyled ds-doc ${className}`}>{children}</div>;
}

export function TokenName({ t }: { t: Token }) {
  return (
    <>
      <span className="ds-doc__figma">{figmaLabel(t.name)}</span>
      <code className="ds-doc__code">{t.cssVar}</code>
    </>
  );
}

// ---------------------------------------------------------------------------
// Color

/** Paleta primitiva de un grupo (Primary, Neutral, Grey, Seats, Status, Special color). */
export function ColorPrimitives({ group }: { group: string }) {
  const items = inCollection('Colores primitivos', `${group}/`);
  return (
    <Root>
      <ul className="ds-doc__swatches">
        {items.map((t) => {
          const rgb = hexToRgb(t.value);
          const hsl = rgb && rgbToHsl(rgb);
          return (
            <li key={t.name} className="ds-doc__swatch-card">
              <div className="ds-doc__swatch-lg" style={{ background: varOf(t) }} />
              <div className="ds-doc__swatch-meta">
                <span className="ds-doc__figma">{figmaLabel(t.name)}</span>
                <code className="ds-doc__code">{t.cssVar}</code>
                <span>{t.value}</span>
                {rgb && <span>rgb({rgb.join(', ')})</span>}
                {hsl && <span>hsl({hsl[0]}, {hsl[1]}%, {hsl[2]}%)</span>}
              </div>
            </li>
          );
        })}
      </ul>
    </Root>
  );
}

/** Tabla de tokens semánticos de color: a qué primitivo apuntan y su valor. */
export function SemanticColors({ prefix, caption }: { prefix: string; caption: string }) {
  const items = inCollection('Colores semanticos', prefix);
  return (
    <Root>
      <table className="ds-doc__table">
        <caption>{caption}</caption>
        <thead>
          <tr>
            <th scope="col">Muestra</th>
            <th scope="col">Token</th>
            <th scope="col">Valor (primitivo)</th>
            <th scope="col">Uso en Figma</th>
          </tr>
        </thead>
        <tbody>
          {items.map((t) => (
            <tr key={t.name}>
              <td>
                <span className="ds-doc__swatch-sm ds-doc__checker" style={{ '--swatch': varOf(t) } as CSSProperties} />
              </td>
              <td><TokenName t={t} /></td>
              <td>
                {t.alias ? <span className="ds-doc__figma">{figmaLabel(t.alias)}</span> : null}
                <span>{t.value === 'transparent' ? 'Transparente (0 %)' : t.value}</span>
              </td>
              <td>{scopeLabel(t.scopes)}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </Root>
  );
}

const SCOPES: Record<string, string> = {
  FRAME_FILL: 'Relleno de frame',
  SHAPE_FILL: 'Relleno de forma',
  TEXT_FILL: 'Texto',
  STROKE_COLOR: 'Borde',
  EFFECT_COLOR: 'Efecto',
};
const scopeLabel = (s: string[]) => s.map((x) => SCOPES[x] ?? x).join(', ');

function Level({ ratio, min }: { ratio: number; min: 'text' | 'ui' }) {
  const level = min === 'text' ? textLevel(ratio) : ratio >= 3 ? 'Cumple' : 'No cumple';
  const ok = level !== 'No cumple';
  return (
    <span className={`ds-doc__level ${ok ? 'ds-doc__level--ok' : 'ds-doc__level--ko'}`}>
      <Icon name={ok ? 'Check' : 'Error'} size="16px" />
      {level} · {formatRatio(ratio)}
    </span>
  );
}

/**
 * Matriz de Figma: textos en filas y superficies en columnas. Cada texto solo se calcula sobre las
 * superficies en las que se usa (`on`); las demás celdas quedan vacías.
 */
export function ContrastMatrix({ surfaces, rows }: { surfaces: string[]; rows: { text: string; on: string[] }[] }) {
  return (
    <Root>
      <div className="ds-doc__scroll">
        <table className="ds-doc__table ds-doc__matrix">
          <caption>Contraste de texto: texto (filas) frente a superficie (columnas)</caption>
          <thead>
            <tr>
              <th scope="col">Superficie → Texto ↓</th>
              {surfaces.map((s) => (
                <th key={s} scope="col">
                  <TokenName t={token(s)} />
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.map(({ text, on }) => {
              const tt = token(text);
              return (
                <tr key={text}>
                  <th scope="row">
                    <TokenName t={tt} />
                  </th>
                  {surfaces.map((s) => {
                    if (!on.includes(s)) {
                      return (
                        <td key={s}>
                          <span className="sr-only">No se usa</span>
                        </td>
                      );
                    }
                    const st = token(s);
                    const r = contrastRatio(st.value, tt.value);
                    return (
                      <td key={s}>
                        <span className="ds-doc__pair" style={{ background: varOf(st), color: varOf(tt) }}>
                          Aa
                        </span>
                        {r !== null && <Level ratio={r} min="text" />}
                      </td>
                    );
                  })}
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </Root>
  );
}

/** Contraste no textual (WCAG 1.4.11): bordes e iconos frente a su superficie, mínimo 3:1. */
export function NonTextContrast({ rows }: { rows: { token: string; surface: string; use: string }[] }) {
  return (
    <Root>
      <div className="ds-doc__scroll">
        <table className="ds-doc__table">
          <caption>Contraste no textual: mínimo 3:1 frente a la superficie adyacente</caption>
          <thead>
            <tr>
              <th scope="col">Elemento / token</th>
              <th scope="col">Superficie adyacente</th>
              <th scope="col">Cumplimiento WCAG</th>
              <th scope="col">Regla de uso</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((row) => {
              const t = token(row.token);
              const s = token(row.surface);
              const r = contrastRatio(t.value, s.value);
              return (
                <tr key={row.token}>
                  <td>
                    <span className="ds-doc__swatch-sm" style={{ '--swatch': varOf(t) } as CSSProperties} />
                    <TokenName t={t} />
                  </td>
                  <td>{figmaLabel(s.name)}</td>
                  <td>{r !== null && <Level ratio={r} min="ui" />}</td>
                  <td>{row.use}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </Root>
  );
}

// ---------------------------------------------------------------------------
// Tipografía

const WEIGHTS = ['Regular', 'Bold', 'ExtraBold', 'Bold Italic'];

/** Familia y pesos tipográficos. */
export function FontWeights() {
  const family = token('Font Family/Roboto');
  return (
    <Root>
      <div className="ds-doc__specimen" style={{ fontFamily: varOf(family) }}>
        <span className="ds-doc__specimen-aa" style={{ fontWeight: varOf(token('Font Weight/Regular')) }}>Aa</span>
        <p>
          ABCDEFGHIJKLMNÑOPQRSTUVWXYZ
          <br />
          abcdefghijklmnñopqrstuvwxyz
          <br />
          1234567890 ¿?¡!@#€%&amp;
        </p>
      </div>
      <ul className="ds-doc__weights">
        {WEIGHTS.map((w) => {
          const t = token(`Font Weight/${w}`);
          return (
            <li key={w}>
              <span
                className="ds-doc__weight-sample"
                style={{ fontFamily: varOf(family), fontWeight: varOf(t), fontStyle: w.includes('Italic') ? 'italic' : 'normal' }}
              >
                Aa
              </span>
              <TokenName t={t} />
              <span>{t.value}{w.includes('Italic') ? ' + italic' : ''}</span>
            </li>
          );
        })}
      </ul>
    </Root>
  );
}

/** Escala tipográfica: los 16 estilos de texto de Figma, con sus variables. */
export function TypeScale() {
  return (
    <Root>
      <div className="ds-doc__scroll">
        <table className="ds-doc__table">
          <caption>Estilos de texto</caption>
          <thead>
            <tr>
              <th scope="col">Estilo</th>
              <th scope="col">Peso</th>
              <th scope="col">Tamaño</th>
              <th scope="col">Interlineado</th>
              <th scope="col">Muestra</th>
            </tr>
          </thead>
          <tbody>
            {textStyles.map((s) => (
              <tr key={s.name}>
                <th scope="row">
                  <span className="ds-doc__figma">{figmaLabel(s.name)}</span>
                  {s.textTransform === 'uppercase' && <span>Mayúsculas</span>}
                  {s.textDecoration === 'underline' && <span>Subrayado</span>}
                </th>
                <td>
                  {s.figma.fontStyle}
                  <code className="ds-doc__code">{cssVarIn(s.fontWeight)}</code>
                </td>
                <td>
                  {pxRem(s.figma.fontSize)}
                  <code className="ds-doc__code">{cssVarIn(s.fontSize)}</code>
                </td>
                <td>
                  {pxRem(s.figma.lineHeight)}
                  <code className="ds-doc__code">{cssVarIn(s.lineHeight)}</code>
                </td>
                <td>
                  <span
                    className="ds-doc__type-sample"
                    style={{
                      fontFamily: s.fontFamily,
                      fontSize: s.fontSize,
                      lineHeight: s.lineHeight,
                      fontWeight: s.fontWeight,
                      fontStyle: s.fontStyle,
                      textDecoration: s.textDecoration,
                      textTransform: s.textTransform,
                    }}
                  >
                    El veloz murciélago hindú comía feliz cardillo y kiwi
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </Root>
  );
}

const cssVarIn = (v?: string) => v?.replace(/^var\((.*)\)$/, '$1') ?? '—';

// ---------------------------------------------------------------------------
// Medidas

type Shape = 'bar' | 'radius' | 'border';

function MeasureTable({ collection, caption, shape }: { collection: string; caption: string; shape: Shape }) {
  const items = [...inCollection(collection)].sort((a, b) => (a.px ?? 0) - (b.px ?? 0));
  return (
    <Root>
      <table className="ds-doc__table">
        <caption>{caption}</caption>
        <thead>
          <tr>
            <th scope="col">Nombre</th>
            <th scope="col">Token</th>
            <th scope="col">Valor</th>
            <th scope="col">Muestra</th>
          </tr>
        </thead>
        <tbody>
          {items.map((t) => (
            <tr key={t.name}>
              <th scope="row">{t.name}</th>
              <td><TokenName t={t} /></td>
              <td>{shape === 'bar' ? pxRem(t.px ?? 0) : `${t.px}px${t.name === 'Full' ? ' (píldora)' : ''}`}</td>
              <td>
                {shape === 'bar' && <span className="ds-doc__bar" style={{ width: varOf(t) }} />}
                {shape === 'radius' && <span className="ds-doc__radius" style={{ borderRadius: varOf(t) }} />}
                {shape === 'border' && <span className="ds-doc__border" style={{ borderWidth: varOf(t) }} />}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </Root>
  );
}

export const SpacingScale = () => <MeasureTable collection="Spacing" caption="Escala de espaciado" shape="bar" />;
export const RadiusScale = () => <MeasureTable collection="Border radius" caption="Radios de esquina" shape="radius" />;
export const BorderWidthScale = () => (
  <MeasureTable collection="Border width" caption="Grosores de borde" shape="border" />
);

// ---------------------------------------------------------------------------
// Efectos

const ELEVATION_USE: Record<string, string> = {
  'Elevation/S': 'Usado en: SmallTab, _SmallTabItem',
  'Elevation/M': 'Usado en: Tooltip',
  'Elevation/L': 'Todavía no la usa ningún componente.',
};

/** Los tres niveles de elevación (estilos de efecto de Figma). */
export function ElevationSamples() {
  const items = effectStyles.filter((e) => e.name.startsWith('Elevation/'));
  return (
    <Root>
      <ul className="ds-doc__elevations">
        {items.map((e) => (
          <li key={e.name}>
            <div className="ds-doc__elevation" style={{ boxShadow: `var(${e.cssVar})` }}>
              {e.name.split('/')[1]}
            </div>
            <span className="ds-doc__figma">{figmaLabel(e.name)}</span>
            <code className="ds-doc__code">{e.cssVar}</code>
            <code className="ds-doc__code">box-shadow: {e.css}</code>
            <span>{e.description.replace(/\s*box-shadow:.*$/, '')}</span>
            <span className="ds-doc__muted">{ELEVATION_USE[e.name]}</span>
          </li>
        ))}
      </ul>
    </Root>
  );
}

/** Anillo de foco: tokens y muestra sobre superficie clara y oscura. */
export function FocusSamples() {
  const focus = effectStyles.find((e) => e.name === 'Focus style');
  if (!focus) throw new Error('Falta el estilo de efecto "Focus style" en Figma');
  return (
    <Root>
      <div className="ds-doc__focus-row">
        {(['Surface/Default', 'Surface/Dark'] as const).map((s) => (
          <div key={s} className="ds-doc__focus-surface" style={{ background: varOf(token(s)) }}>
            <span className="ds-doc__focus-sample" style={{ boxShadow: `var(${focus.cssVar})` }} />
            <span className="ds-doc__focus-caption" style={{ color: varOf(token(s === 'Surface/Dark' ? 'Text/Inverse' : 'Text/Primary')) }}>
              Sobre {figmaLabel(s)}
            </span>
          </div>
        ))}
      </div>
      <p>
        <code className="ds-doc__code">{focus.cssVar}: {focus.css}</code>
      </p>
    </Root>
  );
}

// ---------------------------------------------------------------------------
// Iconos

export function IconGallery() {
  return (
    <Root>
      <ul className="ds-doc__icons">
        {iconNames.map((name) => (
          <li key={name}>
            <Icon name={name} size="24px" />
            <span>{name}</span>
          </li>
        ))}
      </ul>
    </Root>
  );
}

/** Nombre accesible de cada icono, igual que en la tabla de Figma. `Record` obliga a nombrar los iconos nuevos. */
const iconAccessibleNames: Record<IconName, string> = {
  Gift: 'Tarjeta regalo',
  Help: 'Ayuda',
  Calendar: 'Elegir fecha',
  Cart: 'Carrito',
  Location: 'Ubicación',
  Down: 'Desplegar',
  Left: 'Anterior',
  Right: 'Siguiente',
  Up: 'Plegar',
  Go: 'Continuar',
  GoDown: 'Bajar',
  GoUp: 'Subir',
  Back: 'Volver',
  Add: 'Añadir',
  Remove: 'Quitar',
  Fullscreen: 'Ver a pantalla completa',
  Pause: 'Pausar',
  Play: 'Reproducir',
  Language: 'Cambiar idioma',
  Filter: 'Filtrar',
  Info: 'Información',
  Ticket: 'Entradas',
  Delete: 'Eliminar',
  Timer: 'Tiempo restante',
  Label: 'Etiqueta',
  Menu: 'Menú',
  List: 'Lista',
  Check: 'Seleccionado',
  Close: 'Cerrar',
  Refresh: 'Actualizar',
  Edit: 'Editar',
  Warning: 'Aviso',
  Error: 'Error',
  Reset: 'Restablecer',
};

export function IconNames() {
  return (
    <Root>
      <div className="ds-doc__scroll">
        <table className="ds-doc__table">
          <caption>Los 34 iconos de Figma y su nombre</caption>
          <thead>
            <tr>
              <th scope="col">Icono</th>
              <th scope="col">Componente</th>
              <th scope="col">Nombre accesible</th>
            </tr>
          </thead>
          <tbody>
            {iconNames.map((name) => (
              <tr key={name}>
                <td>
                  <Icon name={name} size="24px" />
                </td>
                <th scope="row">Icon / {name}</th>
                <td>{iconAccessibleNames[name]}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </Root>
  );
}

export function IconSizes() {
  return (
    <Root>
      <ul className="ds-doc__icon-sizes">
        {(['16px', '24px', '32px', '40px'] as const).map((size) => (
          <li key={size}>
            <Icon name="Ticket" size={size} />
            <code className="ds-doc__code">size="{size}"</code>
          </li>
        ))}
      </ul>
    </Root>
  );
}

// ---------------------------------------------------------------------------
// Avisos de accesibilidad (las cajas «⚠️» de Figma)

export function A11yNote({ title, children }: { title: string; children: ReactNode }) {
  return (
    <Root>
      <aside className="ds-doc__note" aria-label={title}>
        <p className="ds-doc__note-title">
          <Icon name="Warning" size="24px" className="ds-doc__note-icon" />
          {title}
        </p>
        <div className="ds-doc__note-body">{children}</div>
      </aside>
    </Root>
  );
}
