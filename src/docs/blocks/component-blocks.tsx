/**
 * Bloques para las páginas de documentación de componentes (las «Documentation …» de Figma).
 * Las celdas de token leen src/tokens/tokens.ts: muestra, nombre de Figma, variable CSS y valor.
 * Solo se estilan con tokens (ver component-blocks.css).
 */
import type { ReactNode } from 'react';
import { tokens, effectStyles } from '../../tokens/tokens';
import './blocks.css';
import './component-blocks.css';

const byName = new Map(tokens.map((t) => [t.name, t]));
const effects = new Map(effectStyles.map((e) => [e.name, e]));
const figmaLabel = (name: string) => name.split('/').join(' / ');

function Root({ children, className = '' }: { children: ReactNode; className?: string }) {
  return <div className={`sb-unstyled ds-doc ${className}`}>{children}</div>;
}

/**
 * Celda de token: si `name` es una variable o un estilo de efecto de Figma se muestra con su muestra,
 * su nombre y su variable CSS; si no, se muestra el texto tal cual («No lleva»).
 */
export function TokenCell({ name }: { name: string }) {
  const t = byName.get(name);
  if (t) {
    return (
      <span className="ds-doc__token">
        {t.type === 'COLOR' && (
          <span className="ds-doc__token-swatch ds-doc__checker" style={{ ['--swatch' as string]: `var(${t.cssVar})` }} />
        )}
        <span className="ds-doc__token-text">
          <span className="ds-doc__figma">{figmaLabel(t.name)}</span>
          <code className="ds-doc__code">{t.cssVar}</code>
          <span className="ds-doc__muted">{t.alias ? `${figmaLabel(t.alias)} · ${t.value}` : t.value}</span>
        </span>
      </span>
    );
  }
  const e = effects.get(name);
  if (e) {
    return (
      <span className="ds-doc__token">
        <span className="ds-doc__token-text">
          <span className="ds-doc__figma">{figmaLabel(e.name)}</span>
          <code className="ds-doc__code">{e.cssVar}</code>
        </span>
      </span>
    );
  }
  return <span>{name}</span>;
}

/**
 * Tabla de tokens: la primera columna es la cabecera de fila; el resto, nombres de tokens de Figma
 * (o texto libre). Sirve para «Estados interactivos» y «Tokens y propiedades».
 */
export function TokenTable({ caption, columns, rows }: { caption: string; columns: string[]; rows: string[][] }) {
  return (
    <Root>
      <div className="ds-doc__scroll">
        <table className="ds-doc__table">
          <caption>{caption}</caption>
          <thead>
            <tr>
              {columns.map((c) => (
                <th key={c} scope="col">{c}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.map(([head, ...cells]) => (
              <tr key={head}>
                <th scope="row">{head}</th>
                {cells.map((c, i) => (
                  <td key={i}>
                    {c.split(' + ').map((part) => (
                      <TokenCell key={part} name={part} />
                    ))}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </Root>
  );
}

/** Tabla de texto libre (propiedades de Figma, teclado, etc.). Las celdas admiten nodos. */
export function DocTable({ caption, columns, rows }: { caption: string; columns: string[]; rows: ReactNode[][] }) {
  return (
    <Root>
      <div className="ds-doc__scroll">
        <table className="ds-doc__table">
          <caption>{caption}</caption>
          <thead>
            <tr>
              {columns.map((c) => (
                <th key={c} scope="col">{c}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.map(([head, ...cells], r) => (
              <tr key={r}>
                <th scope="row">{head}</th>
                {cells.map((c, i) => (
                  <td key={i}>{c}</td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </Root>
  );
}

/** Ejemplo real del componente sobre una superficie, con pie opcional. */
export function Example({
  children,
  surface = 'default',
  caption,
  column = false,
}: {
  children: ReactNode;
  surface?: 'default' | 'sunken' | 'dark';
  caption?: ReactNode;
  column?: boolean;
}) {
  return (
    <Root>
      <figure className="ds-doc__example-figure">
        <div className={`ds-doc__example ds-doc__example--${surface}${column ? ' ds-doc__example--column' : ''}`}>{children}</div>
        {caption && <figcaption className="ds-doc__muted">{caption}</figcaption>}
      </figure>
    </Root>
  );
}

/** Anatomía: el ejemplo y la lista numerada de sus partes. */
export function Anatomy({ children, parts }: { children: ReactNode; parts: ReactNode[] }) {
  return (
    <Root>
      <div className="ds-doc__anatomy">
        <div className="ds-doc__example ds-doc__example--sunken">{children}</div>
        <ol className="ds-doc__anatomy-list">
          {parts.map((p, i) => (
            <li key={i}>{p}</li>
          ))}
        </ol>
      </div>
    </Root>
  );
}

/** Do's y Don'ts en dos columnas. Cada consejo puede llevar un ejemplo. */
export function DosAndDonts({
  dos,
  donts,
  intro = { do: 'Guía de recomendaciones para el uso del componente:', dont: 'Evita estos errores comunes:' },
}: {
  dos: { text: ReactNode; example?: ReactNode }[];
  donts: { text: ReactNode; example?: ReactNode }[];
  intro?: { do: string; dont: string };
}) {
  const column = (kind: 'do' | 'dont', title: string, text: string, items: typeof dos) => (
    <section className={`ds-doc__guide ds-doc__guide--${kind}`} aria-label={title}>
      <h3 className="ds-doc__guide-title">{title}</h3>
      <p>{text}</p>
      <ul className="ds-doc__guide-list">
        {items.map((item, i) => (
          <li key={i}>
            <p>{item.text}</p>
            {item.example && <div className="ds-doc__example ds-doc__example--default">{item.example}</div>}
          </li>
        ))}
      </ul>
    </section>
  );
  return (
    <Root>
      <div className="ds-doc__guides">
        {column('do', "✅ Do's", intro.do, dos)}
        {column('dont', "❌ Don'ts", intro.dont, donts)}
      </div>
    </Root>
  );
}

/** Criterios de aceptación (QA) agrupados. */
export function Acceptance({ groups }: { groups: { title: string; items: [string, ReactNode][] }[] }) {
  return (
    <Root>
      {groups.map((g) => (
        <section key={g.title} className="ds-doc__qa" aria-label={g.title}>
          <h3 className="ds-doc__qa-title">{g.title}</h3>
          <dl className="ds-doc__qa-list">
            {g.items.map(([term, text]) => (
              <div key={term}>
                <dt>☐ {term}</dt>
                <dd>{text}</dd>
              </div>
            ))}
          </dl>
        </section>
      ))}
    </Root>
  );
}
