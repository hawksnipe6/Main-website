import { useState, type CSSProperties, type MouseEvent } from 'react'
import { WORK_SAMPLES, type WorkSample } from '../data/workSamples'
import { TICKER, type TickerItem } from '../data/ticker'
import styles from './SelectedWork.module.css'
import { PixelArrow } from './PixelArrow'

// The home page's proof: a ticker of selected projects that drifts across the page by itself, each on
// the mockup that suits it (a monitor, a laptop, phones, or the render itself), with a link to all of
// the work below. It stops when pointed at or focused, and can be paused. People who ask for less
// motion get the same cards as a row they swipe or scroll.
//
// The list is shown twice so the loop has no seam; the second copy is hidden from assistive tech and
// the tab order.

const BY_SLUG: Record<string, WorkSample> = Object.fromEntries(WORK_SAMPLES.map((s) => [s.slug, s]))
const ITEMS = TICKER.filter((t) => BY_SLUG[t.slug])
const WORK_COUNT = WORK_SAMPLES.filter((s) => s.slug !== 'renderfolio').length

const shortName = (title: string) => title.split(/ - | \| /)[0]

function Phone({ src, alt, n }: { src: string; alt: string; n: 1 | 2 }) {
  return (
    <span className={styles.phone} data-n={n}>
      <span className={styles.screen}>
        <img src={src} alt={alt} loading="lazy" decoding="async" draggable={false} />
      </span>
    </span>
  )
}

function Scene({ item, alt }: { item: TickerItem; alt: string }) {
  const s = item.scene
  switch (s.kind) {
    case 'render':
      return (
        <>
          <img className={styles.render} src={s.src} alt={alt} style={{ objectPosition: s.position }} loading="lazy" decoding="async" draggable={false} />
          {s.logo && (
            <span className={styles.logo} style={{ background: s.logo.bg }}>
              <img src={s.logo.src} alt={alt ? s.logo.alt : ''} width={s.logo.width} height={s.logo.height} loading="lazy" decoding="async" draggable={false} />
            </span>
          )}
        </>
      )
    case 'phones':
      return (
        <>
          <Phone src={s.screens[0]} alt={alt} n={1} />
          <Phone src={s.screens[1]} alt="" n={2} />
        </>
      )
    case 'laptop':
      return (
        <span className={styles.laptop}>
          <span className={styles.lid}>
            <span className={styles.screen}>
              <img src={s.screen} alt={alt} loading="lazy" decoding="async" draggable={false} />
            </span>
          </span>
          <span className={styles.deck} />
        </span>
      )
    default:
      return (
        <span className={styles.monitor}>
          <span className={styles.bezel}>
            <span className={styles.screen}>
              <img src={s.screen} alt={alt} loading="lazy" decoding="async" draggable={false} />
            </span>
          </span>
          <span className={styles.neck} />
          <span className={styles.foot} />
        </span>
      )
  }
}

export function SelectedWork({ onNavigate }: { onNavigate: (path: string) => void }) {
  const [paused, setPaused] = useState(false)

  const open = (path: string) => (e: MouseEvent<HTMLAnchorElement>) => {
    if (e.metaKey || e.ctrlKey || e.shiftKey) return
    e.preventDefault()
    onNavigate(path)
  }

  const group = (copy: boolean) => (
    <ul className={styles.group} aria-hidden={copy || undefined} data-copy={copy || undefined}>
      {ITEMS.map((item) => {
        const project = BY_SLUG[item.slug]
        const name = shortName(project.title)
        const path = `/work/${item.slug}`
        return (
          <li key={item.slug} className={styles.item}>
            <a
              href={path}
              className={styles.card}
              data-shape={item.shape}
              data-cursor-label="View"
              tabIndex={copy ? -1 : undefined}
              onClick={open(path)}
            >
              <span className={styles.media} style={{ '--bg': item.scene.bg } as CSSProperties}>
                <Scene item={item} alt={copy ? '' : `${name}, ${project.format.toLowerCase()}`} />
              </span>
              <span className={styles.meta}>
                <span className={styles.name}>{name}</span>
                <span className={styles.format}>
                  {project.format} · {project.year}
                </span>
              </span>
            </a>
          </li>
        )
      })}
    </ul>
  )

  return (
    <section id="selected-work" className={styles.section} aria-labelledby="selected-work-title">
      <div className="section-head">
        <p className="section-kicker">01 / Selected work</p>
        <h2 id="selected-work-title" className="section-title reveal" data-glitch="">
          Recent work, from websites to objects.
        </h2>
      </div>

      <div className={styles.ticker}>
        <div className={styles.track} data-paused={paused || undefined}>
          {group(false)}
          {group(true)}
        </div>
      </div>

      <div className={styles.actions}>
        <a href="/work" className={styles.cta} onClick={open('/work')}>
          View all work
          <span className={styles.count} aria-hidden="true">
            {WORK_COUNT}
          </span>
          <span className={styles.ctaArrow} aria-hidden="true">
            <PixelArrow dir="right" size={18} />
          </span>
        </a>
        <button type="button" className={styles.pause} aria-pressed={paused} onClick={() => setPaused((p) => !p)}>
          {paused ? 'Play' : 'Pause'}
          <span className="sr-only"> the moving projects</span>
        </button>
      </div>
    </section>
  )
}
