import { useCallback, useEffect, useRef, useState, type CSSProperties, type KeyboardEvent, type ReactNode } from 'react'
import { type Pic, type ProductCaseStudy as Study } from '../data/productCaseStudies'
import { AppPreview } from './case/AppPreview'
import { AppScroll, useScrolly } from './case/AppScroll'
import { CaseVisual, PersonaCard } from './case/CaseVisuals'
import { Illustration } from './Illustration'
import { PixelArrow } from './PixelArrow'
import { ProjectPager } from './ProjectPager'
import { SiteFloat } from './SiteFloat'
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

type Slide = { kicker: string; title: string; text: string; pics: Pic[] }

const pad = (n: number) => String(n).padStart(2, '0')

/** The design decisions, then the making of the work, one to a view, with arrows to move between them. */
function Slider({ slides }: { slides: Slide[] }) {
  const trackRef = useRef<HTMLDivElement>(null)
  const [at, setAt] = useState(0)
  const last = slides.length - 1

  const go = useCallback(
    (to: number) => {
      const track = trackRef.current
      if (!track) return
      const i = Math.max(0, Math.min(last, to))
      track.scrollTo({ left: i * track.clientWidth, behavior: reducedMotion() ? 'auto' : 'smooth' })
    },
    [last]
  )

  const onScroll = () => {
    const track = trackRef.current
    if (!track) return
    const i = Math.round(track.scrollLeft / track.clientWidth)
    setAt((now) => (now === i ? now : i))
  }

  const onKey = (e: KeyboardEvent<HTMLDivElement>) => {
    if (e.key === 'ArrowRight') go(at + 1)
    else if (e.key === 'ArrowLeft') go(at - 1)
    else return
    e.preventDefault()
  }

  return (
    <div className={styles.slider} role="group" aria-roledescription="carousel" aria-label="Design decisions and the making of the work">
      <div ref={trackRef} className={styles.track} tabIndex={0} onScroll={onScroll} onKeyDown={onKey}>
        {slides.map((s, i) => (
          <div
            key={s.title + i}
            className={styles.slide}
            data-plain={s.pics.length === 0 ? '' : undefined}
            role="group"
            aria-roledescription="slide"
            aria-label={`${i + 1} of ${slides.length}`}
            aria-hidden={i === at ? undefined : true}
          >
            <div className={styles.decisionText}>
              <span className={styles.decisionN}>{s.kicker}</span>
              <h3>{s.title}</h3>
              {s.text && <p>{s.text}</p>}
            </div>
            {s.pics.length > 0 && (
              // Wide pictures in twos and threes are stacked, so each keeps the width; phone screens sit side by side.
              <div
                className={styles.slideMedia}
                data-count={s.pics.length}
                data-stack={s.pics.length > 1 && s.pics.every((p) => p.mode !== 'phone' && p.width >= p.height) ? '' : undefined}
                style={{ '--n': s.pics.length } as CSSProperties}
              >
                {s.pics.map((p) => (
                  <Picture key={p.src} pic={p} />
                ))}
              </div>
            )}
          </div>
        ))}
      </div>

      <div className={styles.controls}>
        <span className={styles.count} aria-live="polite">
          {pad(at + 1)} <i>/ {pad(slides.length)}</i>
        </span>
        <span className={styles.progress} aria-hidden="true">
          <span style={{ transform: `scaleX(${(at + 1) / slides.length})` }} />
        </span>
        <span className={styles.arrows}>
          <button type="button" onClick={() => go(at - 1)} disabled={at === 0} aria-label="Previous">
            <PixelArrow dir="left" size={16} />
          </button>
          <button type="button" onClick={() => go(at + 1)} disabled={at === last} aria-label="Next">
            <PixelArrow dir="right" size={16} />
          </button>
        </span>
      </div>
    </div>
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
  const scrolly = useScrolly()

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

  // The decisions and the making of the work share one slider. A grid of decisions (PixelPlay) stays a grid.
  const slides: Slide[] = [
    ...study.decisions.map((d, i) => ({ kicker: `Decision ${pad(i + 1)}`, title: d.title, text: d.text, pics: d.pics })),
    ...study.details.pics.map((p, i) =>
      i === 0
        ? { kicker: 'Behind the work', title: study.details.title, text: study.details.text, pics: [p] }
        : { kicker: 'Behind the work', title: p.caption ?? study.details.title, text: '', pics: [{ ...p, caption: undefined }] }
    ),
  ]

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
        {study.site && (
          <a className={styles.visit} href={study.site.url} target="_blank" rel="noreferrer">
            Visit {study.site.domain}{' '}
            <span aria-hidden="true">
              <PixelArrow dir="up-right" size={18} />
            </span>
          </a>
        )}
      </Section>

      {/* ── The app, in a clickable window ──── */}
      {study.preview && (
        <Section label="The app">
          <h3 className={styles.title} data-glitch="">
            {study.preview.title}
          </h3>
          <p className={styles.lead}>{scrolly ? study.preview.scrollText : study.preview.text}</p>
          {!scrolly && <AppPreview tabs={study.preview.tabs} />}
        </Section>
      )}
      {study.preview && scrolly && <AppScroll tabs={study.preview.tabs} />}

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
        {study.decisionsGrid ? (
          <ol className={`${styles.decisions} ${styles.decisionGrid}`}>
            {study.decisions.map((d, i) => (
              <li key={d.title} className={styles.decision}>
                <div className={styles.decisionText} data-reveal="" style={{ '--i': i % 3 } as CSSProperties}>
                  <span className={styles.decisionN}>{pad(i + 1)}</span>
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
        ) : (
          <Slider slides={slides} />
        )}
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
      {study.decisionsGrid && study.details.pics.length > 0 && (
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
      {/* data-float-stop: the floating "Visit" card steps aside here, so nothing sits beside the text. */}
      <div data-float-stop="">
      <Section label="What it shows">
        <ol className={styles.shows}>
          {study.close.shows.map((s, i) => (
            <li key={s} data-reveal="" style={{ '--i': i } as CSSProperties}>
              <span>{String(i + 1).padStart(2, '0')}</span>
              {s}
            </li>
          ))}
        </ol>
        {(study.close.deliverables?.length || study.close.context) && (
          <dl className={styles.facts}>
            {study.close.deliverables?.length ? (
              <div>
                <dt>Deliverables</dt>
                <dd>{study.close.deliverables.join(', ')}</dd>
              </div>
            ) : null}
            {study.close.context && (
              <div>
                <dt>Note</dt>
                <dd>{study.close.context}</dd>
              </div>
            )}
          </dl>
        )}
        {study.close.behance && (
          <a className={styles.behance} href={study.close.behance} target="_blank" rel="noreferrer">
            Also on Behance <PixelArrow dir="up-right" size={9} />
          </a>
        )}
      </Section>
      </div>

      {study.site && <SiteFloat url={study.site.url} domain={study.site.domain} shot={study.site.shot} />}
      <div data-float-stop="">
        <ProjectPager slug={study.slug} onNavigate={onNavigate} />
      </div>
    </article>
  )
}
