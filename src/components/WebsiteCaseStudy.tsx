import { useEffect, useRef, useState, type CSSProperties, type MouseEvent, type RefObject } from 'react'
import { WORK_SAMPLES } from '../data/workSamples'
import { WEBSITE_CASE_STUDIES, type Moment, type ProcessStep, type WebsiteCaseStudy as Study } from '../data/websiteCaseStudies'
import { IpadHero } from './IpadHero'
import { Illustration, type IllustrationName } from './Illustration'
import { SiteFloat } from './SiteFloat'
import { IpadScreen } from './IpadScreen'
import styles from './WebsiteCaseStudy.module.css'
import { PixelArrow } from './PixelArrow'

// One layout for every website case study; the words, colours and images live in
// src/data/websiteCaseStudies.ts. The page is a run of scenes, each made to fit
// on one screen. All movement is tied to scrolling, and none of it runs for
// people who ask for reduced motion.

const NAV = 72
const clamp = (t: number) => Math.min(1, Math.max(0, t))
const reducedMotion = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches
const percent = (part: number, whole: number) => `${((part / whole) * 100).toFixed(3)}%`

/** Calls `draw` once per frame while the page scrolls or resizes. */
function useScrollFrame<T extends HTMLElement>(ref: RefObject<T>, draw: (el: T, rect: DOMRect, vh: number) => void) {
  const latest = useRef(draw)
  latest.current = draw
  useEffect(() => {
    if (reducedMotion()) return
    let raf = 0
    const run = () => {
      raf = 0
      const el = ref.current
      if (el) latest.current(el, el.getBoundingClientRect(), window.innerHeight)
    }
    const request = () => {
      if (!raf) raf = requestAnimationFrame(run)
    }
    run()
    window.addEventListener('scroll', request, { passive: true })
    window.addEventListener('resize', request)
    return () => {
      cancelAnimationFrame(raf)
      window.removeEventListener('scroll', request)
      window.removeEventListener('resize', request)
    }
  }, [ref])
}

/** How far an element has travelled from entering the window to leaving it. */
const passage = (rect: DOMRect, vh: number) => clamp((vh - rect.top) / (vh + rect.height))

/** The small numbered label that opens every section. */
function Label({ n, children }: { n: number; children: string }) {
  return (
    <p className={styles.label}>
      <span>{String(n).padStart(2, '0')}</span>
      {children}
    </p>
  )
}

/* ── Opening ─────────────────────────────────────────────── */

/** A sentence whose words light up as it is scrolled through, with the facts. */
function Intro({ study }: { study: Study }) {
  const ref = useRef<HTMLElement>(null)
  useScrollFrame(ref, (section, rect, vh) => {
    const held = rect.height - (vh - NAV)
    // Held still on wide screens; on phones it simply scrolls past.
    const progress =
      held > vh * 0.3 ? clamp(((NAV - rect.top) / held) * 1.25 + 0.18) : clamp((vh * 0.9 - rect.top) / (vh * 0.75))
    const words = section.querySelectorAll<HTMLElement>('[data-word]')
    words.forEach((word, i) => {
      word.style.opacity = String(0.16 + 0.84 * clamp(progress * words.length - i))
    })
  })
  return (
    <section ref={ref} className={styles.intro} aria-label="Overview">
      <div className={styles.introScene}>
        <Label n={1}>Overview</Label>
        <div className={styles.introBody}>
        <p className={styles.statement}>
          {study.statement.split(' ').map((word, i) => (
            <span key={i} data-word="">
              {word}{' '}
            </span>
          ))}
        </p>
        <div className={styles.introFoot}>
          <dl className={styles.facts}>
            {study.facts.map(([label, value]) => (
              <div key={label}>
                <dt>{label}</dt>
                <dd>{value}</dd>
              </div>
            ))}
          </dl>
          <a className={styles.visit} href={study.url} target="_blank" rel="noreferrer">
            Visit {study.domain} <span aria-hidden="true"><PixelArrow dir="up-right" size={18} /></span>
          </a>
        </div>
        </div>
      </div>
    </section>
  )
}

/* ── The buying journey ──────────────────────────────────── */

function Screen({ moment, domain }: { moment: Moment; domain: string }) {
  const { shot, detail } = moment
  const spot = {
    left: percent(detail.x, shot.width),
    top: percent(detail.y, shot.height),
    width: percent(detail.w, shot.width),
    height: percent(detail.h, shot.height),
  }
  const side = (detail.x + detail.w / 2) / shot.width > 0.5 ? 'left' : 'right'
  return (
    <div className={styles.visual}>
      <figure className={styles.frame}>
        <div className={styles.bar} aria-hidden="true">
          <i />
          <i />
          <i />
          <span>{domain}</span>
        </div>
        <div className={styles.page}>
          <img {...shot} loading="lazy" decoding="async" />
          <span className={styles.spot} style={spot} aria-hidden="true" />
        </div>
      </figure>
      {/* The outlined part of the screen, enlarged. */}
      <figure className={styles.loupe} data-side={side} style={{ '--crop': detail.w / detail.h } as CSSProperties}>
        <div style={{ aspectRatio: `${detail.w} / ${detail.h}` }}>
          <img
            src={shot.src}
            alt=""
            loading="lazy"
            decoding="async"
            style={{
              width: percent(shot.width, detail.w),
              left: `-${percent(detail.x, detail.w)}`,
              top: `-${percent(detail.y, detail.h)}`,
            }}
          />
        </div>
        <figcaption>{detail.note}</figcaption>
      </figure>
    </div>
  )
}

/**
 * On roomy screens the page holds still while scrolling moves from one buying
 * moment to the next. Otherwise the moments follow one another.
 */
function Journey({ study }: { study: Study }) {
  const sectionRef = useRef<HTMLElement>(null)
  const pinRef = useRef<HTMLDivElement>(null)
  const tabRefs = useRef<(HTMLButtonElement | null)[]>([])
  const [pinned, setPinned] = useState(false)
  const [active, setActive] = useState(0)
  const [zoomed, setZoomed] = useState(false)
  const count = study.moments.length

  useEffect(() => {
    const roomy = window.matchMedia('(min-width: 901px) and (min-height: 600px)')
    const sync = () => setPinned(roomy.matches && !reducedMotion())
    sync()
    roomy.addEventListener('change', sync)
    return () => roomy.removeEventListener('change', sync)
  }, [])

  useScrollFrame(sectionRef, (section, rect) => {
    const pin = pinRef.current
    if (!pin || section.dataset.pinned === undefined) return
    const held = rect.height - pin.offsetHeight
    if (held <= 0) return
    const travelled = clamp((NAV - rect.top) / held) * count
    const index = Math.min(count - 1, Math.floor(travelled))
    const within = clamp(travelled - index)
    setActive(index)
    setZoomed(within > 0.24)
    tabRefs.current.forEach((tab, i) => tab?.style.setProperty('--fill', String(i < index ? 1 : i === index ? within : 0)))
  })

  // Take a reading as soon as the pinned layout exists.
  useEffect(() => {
    if (pinned) window.dispatchEvent(new Event('scroll'))
  }, [pinned])

  const goTo = (index: number) => {
    const section = sectionRef.current
    const pin = pinRef.current
    if (!section || !pin) return
    const held = section.offsetHeight - pin.offsetHeight
    const start = section.getBoundingClientRect().top + window.scrollY - NAV
    window.scrollTo({ top: start + (held * (index + 0.6)) / count, behavior: 'smooth' })
  }

  return (
    <section
      ref={sectionRef}
      className={styles.journey}
      data-pinned={pinned ? '' : undefined}
      style={{ '--moments': count } as CSSProperties}
    >
      <div ref={pinRef} className={styles.journeyPin}>
        <div className={styles.journeyHead}>
          <div className={styles.journeyName}>
            <Label n={3}>The buying journey</Label>
            <h2 data-glitch="">{study.journeyTitle}</h2>
          </div>
          {pinned && (
            <div className={styles.tabs}>
              {study.moments.map((moment, i) => (
                <button
                  key={moment.stage}
                  type="button"
                  ref={(node) => {
                    tabRefs.current[i] = node
                  }}
                  aria-current={i === active ? 'step' : undefined}
                  onClick={() => goTo(i)}
                >
                  {moment.stage}
                </button>
              ))}
            </div>
          )}
        </div>
        <ol className={styles.steps}>
          {study.moments.map((moment, i) => (
            <li
              key={moment.stage}
              className={styles.step}
              data-state={pinned ? (i < active ? 'past' : i === active ? 'active' : 'next') : undefined}
              data-zoomed={pinned && i === active && zoomed ? '' : undefined}
            >
              <div className={styles.copy}>
                <p className={styles.stage}>{moment.stage}</p>
                <h3>{moment.question}</h3>
                <p>{moment.design}</p>
                <p className={styles.shopper}>{moment.buyer}</p>
                <p className={styles.trade}>
                  <strong>For the business.</strong> {moment.business}
                </p>
              </div>
              <Screen moment={moment} domain={study.domain} />
            </li>
          ))}
        </ol>
      </div>
    </section>
  )
}

/* ── Photographs ─────────────────────────────────────────── */

/** On wide screens, scrolling down carries the photographs sideways. */
function PhotoReel({ photos, n }: { photos: NonNullable<Study['photos']>; n: number }) {
  const sectionRef = useRef<HTMLElement>(null)
  const pinRef = useRef<HTMLDivElement>(null)
  const trackRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const section = sectionRef.current
    const pin = pinRef.current
    const track = trackRef.current
    if (!section || !pin || !track || reducedMotion()) return
    const wide = window.matchMedia('(min-width: 901px)')
    let raf = 0
    const draw = () => {
      raf = 0
      if (!wide.matches) {
        delete section.dataset.pinned
        section.style.height = ''
        track.style.transform = ''
        return
      }
      section.dataset.pinned = ''
      const extra = Math.max(0, track.scrollWidth - pin.clientWidth)
      section.style.height = `${pin.offsetHeight + extra}px`
      const progress = extra ? clamp((NAV - section.getBoundingClientRect().top) / extra) : 0
      track.style.transform = `translate3d(${-progress * extra}px, 0, 0)`
    }
    const request = () => {
      if (!raf) raf = requestAnimationFrame(draw)
    }
    const resizer = new ResizeObserver(request)
    resizer.observe(track)
    resizer.observe(pin)
    draw()
    window.addEventListener('scroll', request, { passive: true })
    window.addEventListener('resize', request)
    return () => {
      cancelAnimationFrame(raf)
      resizer.disconnect()
      window.removeEventListener('scroll', request)
      window.removeEventListener('resize', request)
    }
  }, [photos])

  const [first] = photos.items
  const frame = { aspectRatio: `${first.width} / ${first.height}` }

  return (
    <section ref={sectionRef} className={styles.reel}>
      <div ref={pinRef} className={styles.reelPin}>
        <div ref={trackRef} className={styles.reelTrack}>
          <div className={styles.reelIntro}>
            <Label n={n}>On site</Label>
            <h2 className={styles.title} data-glitch="">{photos.title}</h2>
            <p>{photos.intro}</p>
          </div>
          {photos.items.map(({ caption, ...photo }) => (
            <figure key={photo.src}>
              <img {...photo} style={frame} loading="lazy" decoding="async" />
              <figcaption>{caption}</figcaption>
            </figure>
          ))}
        </div>
      </div>
    </section>
  )
}

/* ── Phones ──────────────────────────────────────────────── */

/** The phone screens drift past each other a little. */
function Phones({ phones }: { phones: Study['phones'] }) {
  const ref = useRef<HTMLDivElement>(null)
  useScrollFrame(ref, (el, rect, vh) => {
    const offset = passage(rect, vh) - 0.5
    const wide = window.innerWidth > 900
    Array.from(el.children).forEach((child, i) => {
      ;(child as HTMLElement).style.translate = wide ? `0 ${offset * (i % 2 ? 56 : -40)}px` : ''
    })
  })
  return (
    <div ref={ref} className={styles.phones}>
      {phones.shots.map((shot) => (
        <div key={shot.src} className={styles.phone}>
          <img {...shot} loading="lazy" decoding="async" />
        </div>
      ))}
    </div>
  )
}

/* ── Process ─────────────────────────────────────────────── */

const MOVE_ART: Record<ProcessStep['move'], IllustrationName> = {
  Understand: 'understand',
  Probe: 'probe',
  Layout: 'layout',
  Shape: 'shape',
  Engage: 'engage',
}

function Process({ process, n }: { process: NonNullable<Study['process']>; n: number }) {
  return (
    <section className={styles.process}>
      <div className={styles.sectionHead}>
        <div>
          <Label n={n}>How we worked</Label>
          <h2 className={styles.title} data-glitch="">{process.title}</h2>
        </div>
        <p>{process.intro}</p>
      </div>
      <ol className={styles.moves}>
        {process.steps.map((step, i) => (
          <li key={step.move} data-reveal="" style={{ '--i': i } as CSSProperties}>
            <Illustration name={MOVE_ART[step.move]} />
            <h3>
              <span>{String(i + 1).padStart(2, '0')}</span>
              {step.move}
            </h3>
            <p>{step.text}</p>
          </li>
        ))}
      </ol>
    </section>
  )
}

/* ── Features ────────────────────────────────────────────── */

/** A screen in a browser frame. */
function Browser({ shot, domain }: { shot: Study['hero']; domain: string }) {
  return (
    <figure className={styles.frame}>
      <div className={styles.bar} aria-hidden="true">
        <i />
        <i />
        <i />
        <span>{domain}</span>
      </div>
      <div className={styles.page}>
        <img {...shot} loading="lazy" decoding="async" />
      </div>
    </figure>
  )
}

/**
 * Wide screens: a list of features on the left; the screen of whichever is chosen on
 * the right. Phones: one feature after another.
 */
function Features({ features, domain, n }: { features: NonNullable<Study['features']>; domain: string; n: number }) {
  const [active, setActive] = useState(0)
  const item = features.items[active]
  return (
    <section className={styles.features}>
      <div className={styles.sectionHead}>
        <div>
          <Label n={n}>Features</Label>
          <h2 className={styles.title} data-glitch="">{features.title}</h2>
        </div>
        <p>{features.intro}</p>
      </div>
      <div className={styles.featureDesk}>
        <ul className={styles.featureList} role="tablist" aria-label={features.title}>
          {features.items.map((f, i) => (
            <li key={f.name}>
              <button
                type="button"
                role="tab"
                aria-selected={i === active}
                onClick={() => setActive(i)}
                onMouseEnter={() => setActive(i)}
                onFocus={() => setActive(i)}
              >
                <span>{String(i + 1).padStart(2, '0')}</span>
                {f.name}
              </button>
            </li>
          ))}
        </ul>
        <div className={styles.featureStage} role="tabpanel">
          <div className={styles.featureScreens}>
            {features.items.map((f, i) => (
              <div key={f.name} data-on={i === active ? '' : undefined} aria-hidden={i !== active}>
                <Browser shot={f.shot} domain={domain} />
              </div>
            ))}
          </div>
          <div className={styles.featureCopy} key={item.name}>
            <h3>{item.title}</h3>
            <p>{item.text}</p>
            <p className={styles.detail}>
              <strong>The detail.</strong> {item.detail}
            </p>
          </div>
        </div>
      </div>
      <ol className={styles.featurePhone}>
        {features.items.map((f) => (
          <li key={f.name} data-reveal="">
            <p className={styles.stage}>{f.name}</p>
            <h3>{f.title}</h3>
            <Browser shot={f.shot} domain={domain} />
            <p>{f.text}</p>
            <p className={styles.detail}>
              <strong>The detail.</strong> {f.detail}
            </p>
          </li>
        ))}
      </ol>
    </section>
  )
}

/* ── Trust ───────────────────────────────────────────────── */

function Trust({ trust, n }: { trust: NonNullable<Study['trust']>; n: number }) {
  return (
    <section className={styles.trust}>
      <div className={styles.sectionHead}>
        <div>
          <Label n={n}>Credibility</Label>
          <h2 className={styles.title} data-glitch="">{trust.title}</h2>
        </div>
        <p>{trust.intro}</p>
      </div>
      <ul className={styles.proofs}>
        {trust.items.map((item, i) => (
          <li key={item.signal} data-reveal="" style={{ '--i': i } as CSSProperties}>
            <span className={styles.where}>{item.where}</span>
            <h3>{item.signal}</h3>
            <p>{item.why}</p>
          </li>
        ))}
      </ul>
    </section>
  )
}

/* ── Heuristic evaluation ────────────────────────────────── */

function Heuristics({ heuristics, n }: { heuristics: NonNullable<Study['heuristics']>; n: number }) {
  const strong = heuristics.items.filter((h) => h.status === 'strong').length
  const total = heuristics.items.length
  return (
    <section className={styles.heuristics}>
      <div className={styles.sectionHead}>
        <div>
          <Label n={n}>Heuristic evaluation</Label>
          <h2 className={styles.title} data-glitch="">{heuristics.title}</h2>
        </div>
        <div>
          <p>{heuristics.intro}</p>
          <div className={styles.score} aria-label={`${strong} of ${total} strong`}>
            <strong>
              {strong}
              <small>/{total}</small>
            </strong>
            <span className={styles.meter} aria-hidden="true">
              {heuristics.items.map((h) => (
                <i key={h.name} data-status={h.status} />
              ))}
            </span>
          </div>
        </div>
      </div>
      <ol className={styles.rubric}>
        {heuristics.items.map((h, i) => (
          <li key={h.name} data-status={h.status} data-reveal="">
            <span className={styles.rubricN}>{String(i + 1).padStart(2, '0')}</span>
            <h3>{h.name}</h3>
            <p>{h.finding}</p>
            <span className={styles.chip}>{h.status === 'strong' ? 'Strong' : 'Room to grow'}</span>
          </li>
        ))}
      </ol>
      <p className={styles.method}>{heuristics.method}</p>
    </section>
  )
}

/* ── Next steps ──────────────────────────────────────────── */

function NextSteps({ next, n }: { next: NonNullable<Study['next']>; n: number }) {
  return (
    <section className={styles.nextSteps}>
      <div className={styles.sectionHead}>
        <div>
          <Label n={n}>From here</Label>
          <h2 className={styles.title} data-glitch="">{next.title}</h2>
        </div>
        <p>{next.intro}</p>
      </div>
      <ol className={styles.plan}>
        {next.items.map((item, i) => (
          <li key={item.title} data-reveal="" style={{ '--i': i } as CSSProperties}>
            <span>{String(i + 1).padStart(2, '0')}</span>
            <h3>{item.title}</h3>
            <p>{item.text}</p>
          </li>
        ))}
      </ol>
    </section>
  )
}

/* ── Colour ──────────────────────────────────────────────── */

/** Black or white lettering, whichever reads better on a colour. */
function readableOn(hex: string) {
  const [r, g, b] = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255)
  return 0.2126 * r + 0.7152 * g + 0.0722 * b > 0.55 ? '#141414' : '#FFFFFF'
}

/** Bands of colour that open one after another as the page moves. */
function Look({ look, n }: { look: Study['look']; n: number }) {
  const ref = useRef<HTMLElement>(null)
  const [open, setOpen] = useState(0)
  useScrollFrame(ref, (_, rect, vh) => {
    const progress = clamp((vh * 0.75 - rect.top) / (rect.height * 0.9))
    setOpen(Math.min(look.colours.length - 1, Math.floor(progress * look.colours.length)))
  })
  return (
    <section ref={ref} className={styles.look}>
      <div className={styles.lookHead}>
        <div>
          <Label n={n}>Look and feel</Label>
          <h2 className={styles.title} data-glitch="">{look.title}</h2>
        </div>
        <p>{look.text}</p>
      </div>
      <ul className={styles.bands}>
        {look.colours.map((colour, i) => (
          <li
            key={colour.name}
            data-open={i === open ? '' : undefined}
            onMouseEnter={() => setOpen(i)}
            style={{ background: colour.hex, color: readableOn(colour.hex) }}
          >
            <h3>{colour.name}</h3>
            <p>
              <span className={styles.hex}>{colour.hex}</span> {colour.use}
            </p>
          </li>
        ))}
      </ul>
      <p className={styles.typeNote}>{look.type}</p>
    </section>
  )
}

/* ── Closing ─────────────────────────────────────────────── */

/**
 * Counts up the first time it is seen, in the pixel face, with a digit swapped now and
 * then, and settles into its normal type. The server renders the real figure, and the
 * space for it is always held, so nothing moves.
 */
function CountUp({ value }: { value: number }) {
  const ref = useRef<HTMLSpanElement>(null)
  const final = value.toLocaleString('en-US')
  const [shown, setShown] = useState(final)
  const [counting, setCounting] = useState(false)

  useEffect(() => {
    const el = ref.current
    if (!el || reducedMotion()) return
    let raf = 0
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return
        observer.disconnect()
        setCounting(true)
        const start = performance.now()
        let drawn = 0
        const step = (now: number) => {
          const t = clamp((now - start) / 1300)
          if (t < 1 && now - drawn < 56) {
            raf = requestAnimationFrame(step)
            return
          }
          drawn = now
          let text = Math.round(value * (1 - (1 - t) ** 3)).toLocaleString('en-US')
          if (t < 1 && Math.random() < 0.4) {
            const digits = [...text]
            const at = Math.floor(Math.random() * digits.length)
            if (/\d/.test(digits[at])) digits[at] = String(Math.floor(Math.random() * 10))
            text = digits.join('')
          }
          setShown(t < 1 ? text : final)
          if (t < 1) raf = requestAnimationFrame(step)
          else setCounting(false)
        }
        raf = requestAnimationFrame(step)
      },
      { threshold: 0.6 }
    )
    observer.observe(el)
    return () => {
      observer.disconnect()
      cancelAnimationFrame(raf)
    }
  }, [value, final])

  return (
    <span ref={ref} className={styles.count}>
      <span className={styles.countSizer} aria-hidden="true">{final}</span>
      <span className={`${styles.countLive} ${counting ? styles.countPixel : ''}`} aria-hidden="true">{shown}</span>
      <span className="sr-only">{final}</span>
    </span>
  )
}

/** Big figures with short captions, in a ruled row. */
function Numbers({ proof }: { proof: Study['proof'] }) {
  const name = proof.lead.replace(/:$/, '')
  return (
    <section className={styles.numbers} aria-label={name}>
      <Label n={2}>{name}</Label>
      <ul style={{ '--count': proof.items.length } as CSSProperties}>
        {proof.items.map((item) => (
          <li key={item.label} data-reveal="">
            <strong>
              <CountUp value={item.value} />
              {item.suffix}
            </strong>
            <span>{item.label}</span>
          </li>
        ))}
      </ul>
    </section>
  )
}

function Closing({ study, n }: { study: Study; n: number }) {
  const { closing } = study
  return (
    <section className={styles.closing}>
      <Label n={n}>The result</Label>
      {closing && (
        <div className={styles.verdict}>
          <div data-reveal="">
            <h2>If you are buying</h2>
            <p>{closing.shopper}</p>
          </div>
          <div data-reveal="">
            <h2>If you run the business</h2>
            <p>{closing.business}</p>
          </div>
        </div>
      )}
      <p className={styles.legal}>All brand names, product imagery and photographs belong to their owners.</p>
    </section>
  )
}

/* ── The page ────────────────────────────────────────────── */

export function WebsiteCaseStudy({
  study,
  onBack,
  onNavigate,
}: {
  study: Study
  onBack: () => void
  onNavigate?: (path: string) => void
}) {
  const rootRef = useRef<HTMLElement>(null)

  // Lets the stylesheets adjust page overflow (so things can stick on phones)
  // and keep the cursor visible over the client's colours.
  useEffect(() => {
    const root = document.documentElement
    root.dataset.caseStudy = ''
    // The nav sits outside this page, so it reads the client's colours from here.
    const { paper, ink } = study.theme
    root.style.setProperty('--cs-paper', paper)
    root.style.setProperty('--cs-ink', ink)
    return () => {
      delete root.dataset.caseStudy
      root.style.removeProperty('--cs-paper')
      root.style.removeProperty('--cs-ink')
    }
  }, [study.theme])

  // Blocks marked data-reveal rise into place when first seen. They are only
  // hidden once this runs, so the page is complete without scripts.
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
      { threshold: 0.2 }
    )
    article.querySelectorAll('[data-reveal]').forEach((el) => observer.observe(el))
    return () => observer.disconnect()
  }, [study.slug])

  const studies = WORK_SAMPLES.map((w) => WEBSITE_CASE_STUDIES[w.slug]).filter((s): s is Study => Boolean(s))
  const next = studies[(studies.findIndex((s) => s.slug === study.slug) + 1) % studies.length]

  const openNext = (e: MouseEvent<HTMLAnchorElement>) => {
    if (e.metaKey || e.ctrlKey || e.shiftKey || !onNavigate) return
    e.preventDefault()
    onNavigate(`/work/${next.slug}`)
  }

  // Sections after the journey (03) number themselves in the order they appear.
  let sectionN = 3
  const nextN = () => ++sectionN

  const colours = {
    '--paper': study.theme.paper,
    '--ink': study.theme.ink,
    '--soft': study.theme.soft,
    '--deep': study.theme.deep,
    '--on-deep': study.theme.onDeep,
    '--brand': study.theme.accent,
  } as CSSProperties

  return (
    <article key={study.slug} ref={rootRef} className={styles.study} style={colours}>
      <IpadHero
        site={study.hero}
        domain={study.domain}
        tools={
          <button type="button" className={styles.back} onClick={onBack}>
            <span aria-hidden="true"><PixelArrow dir="left" size={18} /></span> All work
          </button>
        }
      />

      <header className={styles.heroHead} data-reveal="title">
        <h1 className={styles.client} aria-label={study.client} style={{ '--letters': study.client.length } as CSSProperties}>
          {study.client.split(' ').map((word, w, words) => (
            <span key={w} className={styles.word} aria-hidden="true">
              {[...word].map((letter, i) => (
                <span key={i} style={{ '--i': words.slice(0, w).join('').length + i } as CSSProperties}>
                  {letter}
                </span>
              ))}
              {w < words.length - 1 ? ' ' : ''}
            </span>
          ))}
        </h1>
        <div className={styles.heroAside}>
          <p>{study.headline}</p>
          <span>Website case study · {study.domain}</span>
        </div>
      </header>

      {study.draft && (
        <p className={styles.draft} role="note">
          {study.draft}
        </p>
      )}

      <Intro study={study} />
      <Numbers proof={study.proof} />
      <Journey study={study} />
      {study.photos && <PhotoReel photos={study.photos} n={nextN()} />}
      {study.process && <Process process={study.process} n={nextN()} />}
      {study.features && <Features features={study.features} domain={study.domain} n={nextN()} />}
      {study.trust && <Trust trust={study.trust} n={nextN()} />}
      {study.heuristics && <Heuristics heuristics={study.heuristics} n={nextN()} />}
      {study.next && <NextSteps next={study.next} n={nextN()} />}

      <section className={styles.pocket}>
        <div className={styles.pocketText} data-reveal="">
          <Label n={nextN()}>On the phone</Label>
          <h2 className={styles.title} data-glitch="">{study.phones.title}</h2>
          <p>{study.phones.text}</p>
        </div>
        <Phones phones={study.phones} />
      </section>

      <Look look={study.look} n={nextN()} />
      <Closing study={study} n={nextN()} />
      <SiteFloat url={study.url} domain={study.domain} shot={study.hero} />

      {next && next.slug !== study.slug && (
        <a
          className={styles.next}
          href={`/work/${next.slug}`}
          onClick={openNext}
          data-float-stop=""
          data-cursor-label="View"
          style={{ '--next-paper': next.theme.paper, '--next-ink': next.theme.ink } as CSSProperties}
        >
          <span className={styles.nextText}>
            <span className={styles.nextLabel}>Next website</span>
            <strong>{next.client}</strong>
            <span className={styles.nextLine}>{next.headline}</span>
            <span className={styles.nextGo}>
              View case study <PixelArrow dir="right" size={18} />
            </span>
          </span>
          <span className={styles.nextScreen} aria-hidden="true">
            <IpadScreen slug={next.slug} />
          </span>
        </a>
      )}
    </article>
  )
}
