import type { CSSProperties } from 'react'
import type { Persona, Visual } from '../../data/productCaseStudies'
import styles from './CaseVisuals.module.css'

// Charts and diagrams for the product case studies, drawn from data so each project
// retells its research visually instead of showing the original boards.

/* ── Effects: one cause, many consequences, arranged in a ring ── */
function Effects({ items }: { items: string[] }) {
  const n = items.length
  return (
    <div className={styles.effects}>
      <svg className={styles.effectsLines} viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
        {items.map((_, i) => {
          const a = (-90 + (i * 360) / n) * (Math.PI / 180)
          return <line key={i} x1="50" y1="50" x2={50 + 38 * Math.cos(a)} y2={50 + 38 * Math.sin(a)} />
        })}
      </svg>
      <div className={styles.effectsCore} aria-hidden="true">
        <span>Cervical spine</span>
      </div>
      <ul>
        {items.map((item, i) => {
          const a = (-90 + (i * 360) / n) * (Math.PI / 180)
          return (
            <li key={item} style={{ '--x': `${50 + 41 * Math.cos(a)}%`, '--y': `${50 + 41 * Math.sin(a)}%` } as CSSProperties}>
              {item}
            </li>
          )
        })}
      </ul>
    </div>
  )
}

/* ── Scale: factors placed from lower to higher impact ── */
function Scale({ from, to, items }: { from: string; to: string; items: { label: string; text: string }[] }) {
  return (
    <div className={styles.scale}>
      <div className={styles.scaleBar} aria-hidden="true">
        <span>{from}</span>
        <i />
        <span>{to}</span>
      </div>
      <ol style={{ '--count': items.length } as CSSProperties}>
        {items.map((item, i) => (
          <li key={item.label} data-reveal="" style={{ '--i': i } as CSSProperties}>
            <b aria-hidden="true" />
            <h4>{item.label}</h4>
            <p>{item.text}</p>
          </li>
        ))}
      </ol>
    </div>
  )
}

/* ── Matrix: options scored against criteria ── */
function Score({ value }: { value: number | 'partial' }) {
  if (value === 'partial') return <span className={styles.partial} title="Partly, or with drawbacks">Partly</span>
  if (value === 0) return <span className={styles.none}>None</span>
  return (
    <span className={styles.dots} aria-label={`${value} out of 5`}>
      {Array.from({ length: 5 }, (_, i) => (
        <i key={i} data-on={i < value ? '' : undefined} />
      ))}
    </span>
  )
}

function Matrix({ columns, rows }: { columns: string[]; rows: { label: string; scores: (number | 'partial')[]; ours?: boolean }[] }) {
  return (
    <div className={styles.matrixWrap} tabIndex={0} role="region" aria-label="Comparison table">
      <table className={styles.matrix}>
        <thead>
          <tr>
            <th scope="col">Treatment</th>
            {columns.map((c) => (
              <th key={c} scope="col">
                {c}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((row) => (
            <tr key={row.label} data-ours={row.ours ? '' : undefined}>
              <th scope="row">{row.label}</th>
              {row.scores.map((s, i) => (
                <td key={i}>
                  <Score value={s} />
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
      <p className={styles.swipe} aria-hidden="true">Swipe sideways to see every column.</p>
      <p className={styles.legend}>
        <span className={styles.dots} aria-hidden="true">
          <i data-on="" />
          <i data-on="" />
          <i data-on="" />
          <i />
          <i />
        </span>
        score out of 5 <span className={styles.partial}>Partly</span> weak or with drawbacks <span className={styles.none}>None</span> not at all
      </p>
    </div>
  )
}

/* ── Empathy map: says / hears / thinks / sees ── */
function Empathy({ quadrants }: { quadrants: { label: string; items: string[] }[] }) {
  return (
    <div className={styles.empathy}>
      {quadrants.map((q, qi) => (
        <section key={q.label} data-q={qi}>
          <h4>{q.label}</h4>
          <ul>
            {q.items.map((item, i) => (
              <li key={item} data-reveal="" style={{ '--i': i } as CSSProperties}>
                {item}
              </li>
            ))}
          </ul>
        </section>
      ))}
    </div>
  )
}

/* ── Route: a line through a chain of islands ── */
const ISLANDS: [number, number, number, number][] = [
  [70, 70, 46, 30],
  [180, 110, 40, 24],
  [270, 140, 28, 16],
  [345, 165, 22, 14],
  [430, 190, 44, 28],
  [505, 230, 18, 11],
  [600, 270, 62, 44],
]

function Route({ stops, facts }: { stops: string[]; facts: { value: string; label: string }[] }) {
  const path = ISLANDS.map(([x, y], i) => `${i ? 'L' : 'M'}${x} ${y}`).join(' ')
  return (
    <div className={styles.route}>
      <svg viewBox="0 0 680 330" role="img" aria-label={`A route linking seven islands${stops.filter(Boolean).length ? `, including ${stops.filter(Boolean).join(' and ')}` : ''}`}>
        <path d="M0 300 q30 -12 60 0 t60 0 t60 0 t60 0 t60 0 t60 0 t60 0 t60 0 t60 0 t60 0 t60 0" className={styles.sea} />
        {ISLANDS.map(([x, y, rx, ry], i) => (
          <ellipse key={i} cx={x} cy={y} rx={rx} ry={ry} className={i % 2 ? styles.islandB : styles.islandA} />
        ))}
        <path d={path} className={styles.line} />
        <path d={path} className={styles.lineGlow} />
        {ISLANDS.map(([x, y], i) => (
          <g key={`s${i}`}>
            <circle cx={x} cy={y} r="6" className={styles.station} />
            {stops[i] && (
              <text x={x + 12} y={y - 12} className={styles.stopLabel}>
                {stops[i]}
              </text>
            )}
          </g>
        ))}
      </svg>
      <dl>
        {facts.map((f) => (
          <div key={f.label}>
            <dt>{f.value}</dt>
            <dd>{f.label}</dd>
          </div>
        ))}
      </dl>
    </div>
  )
}

/* ── Flow: a numbered journey ── */
function Flow({ steps }: { steps: { title: string; text: string }[] }) {
  return (
    <ol className={styles.flow} style={{ '--count': steps.length } as CSSProperties}>
      {steps.map((step, i) => (
        <li key={step.title} data-reveal="" style={{ '--i': i } as CSSProperties}>
          <span className={styles.flowN}>{String(i + 1).padStart(2, '0')}</span>
          <h4>{step.title}</h4>
          <p>{step.text}</p>
        </li>
      ))}
    </ol>
  )
}

/* ── Tiers: who is involved, from closest to furthest ── */
function Tiers({ tiers }: { tiers: { label: string; items: string[] }[] }) {
  return (
    <ol className={styles.tiers}>
      {tiers.map((t, i) => (
        <li key={t.label} data-reveal="" style={{ '--i': i } as CSSProperties}>
          <span>{t.label}</span>
          <ul>
            {t.items.map((x) => (
              <li key={x}>{x}</li>
            ))}
          </ul>
        </li>
      ))}
    </ol>
  )
}

/* ── Cards: a short set of findings ── */
function Cards({ items }: { items: { title: string; text?: string }[] }) {
  return (
    <ol className={styles.cards} style={{ '--count': items.length } as CSSProperties}>
      {items.map((c, i) => (
        <li key={c.title} data-reveal="" style={{ '--i': i } as CSSProperties}>
          <span>{String(i + 1).padStart(2, '0')}</span>
          <h4>{c.title}</h4>
          {c.text && <p>{c.text}</p>}
        </li>
      ))}
    </ol>
  )
}

/* ── Tree: an information architecture, the way in then the branches ── */
function Tree({ entry, branches }: { entry: string[]; branches: { label: string; nodes: string[] }[] }) {
  return (
    <div className={styles.tree}>
      <ol className={styles.treeEntry} aria-label="Way in">
        {entry.map((e) => (
          <li key={e}>{e}</li>
        ))}
      </ol>
      <div className={styles.treeBranches} style={{ '--count': branches.length } as CSSProperties}>
        {branches.map((b, i) => (
          <section key={b.label} data-reveal="" style={{ '--i': i } as CSSProperties}>
            <h4>{b.label}</h4>
            <ol>
              {b.nodes.map((n) => (
                <li key={n}>{n}</li>
              ))}
            </ol>
          </section>
        ))}
      </div>
    </div>
  )
}

/* ── Swatches: the palette and typeface ── */
function Swatches({ colours, type }: { colours: { name: string; hex: string }[]; type?: { name: string; note: string } }) {
  return (
    <div className={styles.swatches}>
      <ul style={{ '--count': colours.length } as CSSProperties}>
        {colours.map((c, i) => (
          <li key={c.hex} data-reveal="" style={{ '--i': i } as CSSProperties}>
            <i style={{ background: c.hex }} />
            <b>{c.name}</b>
            <code>{c.hex.toUpperCase()}</code>
          </li>
        ))}
      </ul>
      {type && (
        <p className={styles.typeNote}>
          <b>{type.name}</b> {type.note}
        </p>
      )}
    </div>
  )
}

/* ── Growth: a value now and later ── */
function Growth({
  from,
  to,
  regions,
}: {
  from: { value: string; label: string }
  to: { value: string; label: string }
  regions?: { label: string; value: string }[]
}) {
  return (
    <div className={styles.growth}>
      <div className={styles.growthBars}>
        <div data-reveal="">
          <strong>{from.value}</strong>
          <span>{from.label}</span>
          <i style={{ '--h': 62 } as CSSProperties} />
        </div>
        <div data-reveal="" style={{ '--i': 1 } as CSSProperties}>
          <strong>{to.value}</strong>
          <span>{to.label}</span>
          <i style={{ '--h': 100 } as CSSProperties} />
        </div>
      </div>
      {regions && (
        <dl className={styles.growthRegions}>
          {regions.map((r) => (
            <div key={r.label}>
              <dt>{r.value}</dt>
              <dd>{r.label}</dd>
            </div>
          ))}
        </dl>
      )}
    </div>
  )
}

/* ── Stats: big figures on soft cards ── */
function Stats({ items, source }: { items: { value: string; label: string }[]; source?: string }) {
  return (
    <div>
      <ul className={styles.stats}>
        {items.map((s, i) => (
          <li key={s.label} data-reveal="" style={{ '--i': i } as CSSProperties}>
            <strong>{s.value}</strong>
            <span>{s.label}</span>
          </li>
        ))}
      </ul>
      {source && <p className={styles.statsSource}>{source}</p>}
    </div>
  )
}

export function CaseVisual({ visual }: { visual: Visual }) {
  switch (visual.kind) {
    case 'stats':
      return <Stats items={visual.items} source={visual.source} />
    case 'tiers':
      return <Tiers tiers={visual.tiers} />
    case 'cards':
      return <Cards items={visual.items} />
    case 'tree':
      return <Tree entry={visual.entry} branches={visual.branches} />
    case 'swatches':
      return <Swatches colours={visual.colours} type={visual.type} />
    case 'growth':
      return <Growth from={visual.from} to={visual.to} regions={visual.regions} />
    case 'effects':
      return <Effects items={visual.items} />
    case 'scale':
      return <Scale from={visual.from} to={visual.to} items={visual.items} />
    case 'matrix':
      return <Matrix columns={visual.columns} rows={visual.rows} />
    case 'empathy':
      return <Empathy quadrants={visual.quadrants} />
    case 'route':
      return <Route stops={visual.stops} facts={visual.facts} />
    case 'flow':
      return <Flow steps={visual.steps} />
  }
}

/* ── Persona card ── */
function Avatar({ look }: { look: Persona['look'] }) {
  return (
    <svg viewBox="0 0 120 120" className={styles.avatar} aria-hidden="true">
      <circle cx="60" cy="60" r="58" className={styles.avatarBg} />
      <path d="M22 118 C26 92 42 82 60 82 C78 82 94 92 98 118" className={styles.avatarBody} />
      <circle cx="60" cy="54" r="22" className={styles.avatarFace} />
      {look === 'bun' ? (
        <>
          <path d="M38 52 C38 34 50 28 60 28 C72 28 82 36 82 52 C74 44 64 40 50 42 Z" className={styles.avatarHair} />
          <circle cx="76" cy="28" r="10" className={styles.avatarHair} />
        </>
      ) : (
        <>
          <path d="M38 50 C38 34 50 30 60 30 C72 30 82 36 82 50 C76 42 66 40 60 40 C52 40 44 42 38 50 Z" className={styles.avatarHair} />
          <path d="M51 63 q9 6 18 0" className={styles.avatarLine} />
        </>
      )}
      <circle cx="52" cy="54" r="2.4" className={styles.avatarEye} />
      <circle cx="68" cy="54" r="2.4" className={styles.avatarEye} />
    </svg>
  )
}

export function PersonaCard({ persona }: { persona: Persona }) {
  return (
    <article className={styles.persona} data-reveal="">
      <header>
        <Avatar look={persona.look} />
        <div>
          <h4>{persona.name}</h4>
          <p>
            {persona.age} · {persona.place}
          </p>
          <p>{persona.role}</p>
        </div>
      </header>
      <p className={styles.routine}>{persona.routine}</p>
      <p className={styles.story}>{persona.story}</p>
      <div className={styles.lists}>
        <div data-tone="pain">
          <h5>Pain points</h5>
          <ul>
            {persona.pains.map((x) => (
              <li key={x}>{x}</li>
            ))}
          </ul>
        </div>
        <div data-tone="motive">
          <h5>Motivations</h5>
          <ul>
            {persona.motivations.map((x) => (
              <li key={x}>{x}</li>
            ))}
          </ul>
        </div>
        <div data-tone="need">
          <h5>Needs</h5>
          <ul>
            {persona.needs.map((x) => (
              <li key={x}>{x}</li>
            ))}
          </ul>
        </div>
      </div>
    </article>
  )
}
