import { useEffect, useRef, type CSSProperties, type ReactNode } from 'react'
import { type Pic, type ProductCaseStudy as Study } from '../data/productCaseStudies'
import { CaseVisual, PersonaCard } from './case/CaseVisuals'
import { Illustration } from './Illustration'
import { PixelArrow } from './PixelArrow'
import { ProjectPager } from './ProjectPager'
import { useStudyColours } from '../hooks/useStudyColours'
import styles from './ProductCaseStudy.module.css'

// One layout for the product and interface case studies; the words, colours and images live
// in src/data/productCaseStudies.ts. It is deliberately quiet: every section is a small label
// on the left and its content on the right, separated by hairlines, with the project's own
// colours (a light and a dark set) as the only decoration. Research is redrawn as charts and
// diagrams, and every image is shown according to its mode (see PicMode), so the page never
// shows a presentation board or a raw crop.

const reducedMotion = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches

export function Section({ label, id, children }: { label: string; id?: string; children: ReactNode }) {
  return (
    <section className={styles.section} id={id}>
      <h2 className={styles.label}>{label}</h2>
      <div className={styles.body}>{children}</div>
    </section>
  )
}

/** A screen in the page's own phone frame. */
function Phone({ pic, size = 'md' }: { pic: Pic; size?: 'sm' | 'md' | 'lg' }) {
  return (
    <figure className={styles.phoneFig} data-size={size} style={{ '--natural': `${pic.width}px` } as CSSProperties}>
      <div className={styles.phone} style={{ aspectRatio: `${pic.width} / ${pic.height}` }}>
        <img src={pic.src} width={pic.width} height={pic.height} alt={pic.alt} loading="lazy" decoding="async" />
      </div>
      {pic.caption && <figcaption>{pic.caption}</figcaption>}
    </figure>
  )
}

/** Any picture, shown at no more than its own size. */
export function Picture({ pic, eager = false }: { pic: Pic; eager?: boolean }) {
  if (pic.mode === 'phone') return <Phone pic={pic} />
  // Bands and deep-colour mock-ups read as photographs here.
  const mode = pic.mode === 'band' || pic.mode === 'deep' ? 'photo' : pic.mode
  return (
    <figure className={styles.pic} data-mode={mode} style={{ '--w': `${pic.width}px` } as CSSProperties}>
      <img src={pic.src} width={pic.width} height={pic.height} alt={pic.alt} loading={eager ? 'eager' : 'lazy'} decoding="async" />
      {pic.caption && <figcaption>{pic.caption}</figcaption>}
    </figure>
  )
}

export function ProductCaseStudy({
  study,
  onBack,
  onNavigate,
}: {
  study: Study
  onBack: () => void
  onNavigate?: (path: string) => void
}) {
  const rootRef = useRef<HTMLElement>(null)
  const colours = useStudyColours(study.palette, study.dark)

  // Blocks marked data-reveal rise into place when first seen (only once this runs, so the
  // page is complete without scripts).
  useEffect(() => {
    const article = rootRef.current
    if (!article || reducedMotion()) return
    article.dataset.motion = ''
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (!entry.isIntersecting) continue
          ;(entry.target as HTMLElement).dataset.in = ''
          observer.unobserve(entry.target)
        }
      },
      { threshold: 0.12 }
    )
    article.querySelectorAll('[data-reveal]').forEach((el) => observer.observe(el))
    return () => observer.disconnect()
  }, [study.slug])

  const { overview } = study

  return (
    <article key={study.slug} ref={rootRef} className={styles.study} style={colours}>
      {/* ── Hero ───────────────────────────── */}
      <header className={styles.hero}>
        <button type="button" className={styles.back} onClick={onBack}>
          <PixelArrow dir="left" size={18} /> All work
        </button>
        <p className={styles.kind}>{study.kind}</p>
        <h1 className={styles.name} data-glitch="">
          {study.name}
        </h1>
        <p className={styles.summary}>{study.summary}</p>
        <dl className={styles.meta}>
          {study.meta.map(([k, v]) => (
            <div key={k}>
              <dt>{k}</dt>
              <dd>{v}</dd>
            </div>
          ))}
        </dl>
        <div className={styles.heroVisual}>
          <Picture pic={study.hero} eager />
        </div>
      </header>

      {/* ── Overview ───────────────────────── */}
      <Section label="Overview">
        <div className={styles.overview}>
          <div>
            <p className={styles.challenge}>{overview.challenge}</p>
            <p className={styles.detail}>{overview.detail}</p>
          </div>
          <Illustration name={study.art} className={styles.art} />
        </div>
        <blockquote className={styles.question} data-reveal="">
          <span>{overview.question.label}</span>
          {overview.question.text}
        </blockquote>
        {overview.figures && (
          <div className={styles.figures}>
            <ul style={{ '--count': overview.figures.items.length } as CSSProperties}>
              {overview.figures.items.map((f, i) => (
                <li key={f.label} data-reveal="" style={{ '--i': i } as CSSProperties}>
                  <strong>{f.value}</strong>
                  <span>{f.label}</span>
                </li>
              ))}
            </ul>
            <p className={styles.source}>{overview.figures.source}</p>
          </div>
        )}
      </Section>

      {/* ── Process ────────────────────────── */}
      <Section label="Process">
        <ol className={styles.process} style={{ '--count': study.process.length } as CSSProperties}>
          {study.process.map((step, i) => (
            <li key={step.stage} data-reveal="" style={{ '--i': i } as CSSProperties}>
              <span className={styles.stage}>
                {String(i + 1).padStart(2, '0')} · {step.stage}
              </span>
              <h3>{step.title}</h3>
              <p>{step.text}</p>
            </li>
          ))}
        </ol>
      </Section>

      {/* ── Research, redrawn ──────────────── */}
      {study.research.length > 0 && (
        <Section label="Research">
          {study.research.map((visual) => (
            <div key={visual.title} className={styles.visualBlock}>
              <h3 className={styles.title} data-glitch="">
                {visual.title}
              </h3>
              <p className={styles.lead}>{visual.text}</p>
              <CaseVisual visual={visual} />
              {'takeaway' in visual && visual.takeaway && <p className={styles.takeaway}>{visual.takeaway}</p>}
            </div>
          ))}
        </Section>
      )}

      {/* ── People ─────────────────────────── */}
      {study.people && (
        <Section label="People">
          <h3 className={styles.title} data-glitch="">
            {study.people.title}
          </h3>
          <p className={styles.lead}>{study.people.text}</p>
          <div className={styles.personas}>
            {study.people.personas.map((p) => (
              <PersonaCard key={p.name} persona={p} />
            ))}
          </div>
        </Section>
      )}

      {/* ── Decisions ──────────────────────── */}
      <Section label="Design decisions">
        <ol className={styles.decisions}>
          {study.decisions.map((d, i) => (
            <li key={d.title} className={styles.decision}>
              <div className={styles.decisionText} data-reveal="">
                <span className={styles.decisionN}>{String(i + 1).padStart(2, '0')}</span>
                <h3>{d.title}</h3>
                <p>{d.text}</p>
              </div>
              {d.pics.length > 0 && (
                <div className={styles.pics} data-count={d.pics.length} data-reveal="">
                  {d.pics.map((p) => (
                    <Picture key={p.src} pic={p} />
                  ))}
                </div>
              )}
            </li>
          ))}
        </ol>
      </Section>

      {/* ── The outcome ────────────────────── */}
      <Section label="The outcome">
        <h3 className={styles.title} data-glitch="">
          {study.product.title}
        </h3>
        <p className={styles.lead}>{study.product.text}</p>
        <ul className={styles.points}>
          {study.product.points.map((pt) => (
            <li key={pt}>{pt}</li>
          ))}
        </ul>
        {study.product.pics.length > 0 && (
          <div className={styles.pics} data-count={study.product.pics.length}>
            {study.product.pics.map((p) => (
              <Picture key={p.src} pic={p} />
            ))}
          </div>
        )}
      </Section>

      {/* ── Behind the work ────────────────── */}
      {study.details.pics.length > 0 && (
        <Section label="Behind the work">
          <h3 className={styles.title} data-glitch="">
            {study.details.title}
          </h3>
          <p className={styles.lead}>{study.details.text}</p>
          <div className={`${styles.pics} ${styles.stack}`} data-count={study.details.pics.length}>
            {study.details.pics.map((p) => (
              <Picture key={p.src} pic={p} />
            ))}
          </div>
        </Section>
      )}

      {/* ── Close ──────────────────────────── */}
      <Section label="What it shows">
        <ol className={styles.shows}>
          {study.close.shows.map((s, i) => (
            <li key={s} data-reveal="" style={{ '--i': i } as CSSProperties}>
              <span>{String(i + 1).padStart(2, '0')}</span>
              {s}
            </li>
          ))}
        </ol>
        <dl className={styles.facts}>
          <div>
            <dt>Deliverables</dt>
            <dd>{study.close.deliverables.join(', ')}</dd>
          </div>
          <div>
            <dt>Note</dt>
            <dd>{study.close.context}</dd>
          </div>
        </dl>
        <a className={styles.behance} href={study.close.behance} target="_blank" rel="noreferrer">
          Also on Behance <PixelArrow dir="up-right" size={9} />
        </a>
      </Section>

      <ProjectPager slug={study.slug} onNavigate={onNavigate} />
    </article>
  )
}
