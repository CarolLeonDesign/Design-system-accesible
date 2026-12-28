/**
 * Bloques para las páginas de documentación de componentes (las «Documentation …» de Figma).
 * Las celdas de token leen src/tokens/tokens.ts: muestra, nombre de Figma, variable CSS y valor.
 * Solo se estilan con tokens (ver component-blocks.css).
 */
import { Fragment, type ReactNode } from 'react';
import { tokens, effectStyles } from '../../tokens/tokens';
import { keyLabel, type A11yContract } from '../../a11y/contract';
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

// ---------------------------------------------------------------------------
// Accesibilidad: se pinta desde el contrato <Nombre>.a11y.ts (ver src/a11y/contract.ts)

function Keys({ keys }: { keys: string[] }) {
  return (
    <span className="ds-doc__keys">
      {keys.map((k, i) => (
        <span key={k}>
          {i > 0 && <span className="ds-doc__muted"> o </span>}
          <kbd className="ds-doc__kbd">{keyLabel(k)}</kbd>
        </span>
      ))}
    </span>
  );
}

/** Sello del patrón APG: enlace, fecha de consulta y elemento nativo. */
export function ApgPattern({ contract }: { contract: A11yContract }) {
  const { apg } = contract;
  const noPattern = apg.pattern === null ? apg : null;
  return (
    <Root>
      <aside className="ds-doc__apg" aria-label="Patrón de la ARIA APG">
        {apg.pattern !== null ? (
          <p className="ds-doc__apg-title">
            Patrón APG: <a href={apg.url}>{apg.pattern}</a>
          </p>
        ) : (
          <p className="ds-doc__apg-title">Sin patrón APG</p>
        )}
        {noPattern && <p>{noPattern.reason}</p>}
        {noPattern?.related && noPattern.related.length > 0 && (
          <p>
            Piezas interactivas:{' '}
            {noPattern.related.map((r, i) => (
              <span key={r.url}>
                {i > 0 && ' · '}
                <a href={r.url}>{r.pattern}</a>
              </span>
            ))}
          </p>
        )}
        {apg.pattern !== null && apg.examples && apg.examples.length > 0 && (
          <p>
            Ejemplos consultados:{' '}
            {apg.examples.map((u, i) => (
              <span key={u}>
                {i > 0 && ' · '}
                <a href={u}>{u.split('/examples/')[1]?.replace(/\/$/, '') ?? u}</a>
              </span>
            ))}
          </p>
        )}
        <p><strong>HTML nativo:</strong> {contract.nativeElement}</p>
        <p className="ds-doc__muted">Consultado el {apg.consultedOn} en la ARIA Authoring Practices Guide del W3C.</p>
      </aside>
    </Root>
  );
}

/** Tabla de teclado del contrato. */
export function KeyboardTable({ contract }: { contract: A11yContract }) {
  if (contract.keyboard.length === 0) {
    return (
      <Root>
        <p>No es interactivo: no recibe el foco ni responde al teclado.</p>
      </Root>
    );
  }
  return (
    <DocTable
      caption={`Teclado de ${contract.component}`}
      columns={['Tecla', 'Acción', 'APG', 'Probado en']}
      rows={contract.keyboard.map((k) => [
        <Keys key="keys" keys={k.keys} />,
        k.action,
        k.optional ? 'Opcional' : 'Obligatoria',
        <code key="story" className="ds-doc__code">{k.story}</code>,
      ])}
    />
  );
}

/** Roles, estados y propiedades ARIA por parte de la anatomía. */
export function AriaTable({ contract }: { contract: A11yContract }) {
  return (
    <>
      <DocTable
        caption="Roles y propiedades por parte"
        columns={['Parte', 'Elemento', 'Rol', 'Atributos']}
        rows={contract.roles.map((r) => [
          r.part,
          <code key="element" className="ds-doc__code">{`<${r.element}>`}</code>,
          r.role ? (
            <code key="role" className="ds-doc__code">{r.role}</code>
          ) : (
            <span key="role" className="ds-doc__muted">
              {r.attrs?.some((a) => a.startsWith('aria-hidden')) ? 'Oculto' : 'Nativo'}
            </span>
          ),
          <Fragment key="attrs">
            {(r.attrs ?? []).map((a) => (
              <code key={a} className="ds-doc__code ds-doc__code--inline">{a}</code>
            ))}
            {r.notes && <span className="ds-doc__muted"> {r.notes}</span>}
          </Fragment>,
        ])}
      />
      {contract.states.length > 0 && (
        <DocTable
          caption="Estados"
          columns={['Atributo', 'Regla']}
          rows={contract.states.map((s) => [<code key="attr" className="ds-doc__code">{s.attr}</code>, s.rule])}
        />
      )}
    </>
  );
}

/** Criterios WCAG 2.2 que cumple el componente. */
export function WcagList({ contract }: { contract: A11yContract }) {
  return (
    <DocTable
      caption="Criterios WCAG 2.2"
      columns={['Criterio', 'Nivel', 'Cómo se cumple']}
      rows={contract.wcag.map((c) => [`${c.id} ${c.name}`, c.level, c.how])}
    />
  );
}

/** Apartado de accesibilidad completo desde el contrato. */
export function A11yContractDoc({ contract, showDeviations = true }: { contract: A11yContract; showDeviations?: boolean }) {
  return (
    <>
      <ApgPattern contract={contract} />
      <KeyboardTable contract={contract} />
      <AriaTable contract={contract} />
      {contract.focus.length > 0 && (
        <Root>
          <h3 className="ds-doc__qa-title">Gestión del foco</h3>
          <ul className="ds-doc__a11y-list">
            {contract.focus.map((f) => (
              <li key={f}>{f}</li>
            ))}
          </ul>
        </Root>
      )}
      <WcagList contract={contract} />
      {showDeviations && contract.deviations.length > 0 && (
        <DocTable
          caption="Desviaciones aprobadas"
          columns={['La APG o Figma dice', 'El componente hace', 'Motivo', 'Aprobado']}
          rows={contract.deviations.map((d) => [d.apg, d.decision, d.reason, `${d.approvedBy} · ${d.date}`])}
        />
      )}
    </>
  );
}
