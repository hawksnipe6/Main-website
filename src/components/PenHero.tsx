import { useEffect, useRef, useState } from 'react'
import type { CSSProperties, RefObject } from 'react'
import styles from './PenHero.module.css'
import { CHAPTERS, TRACK_SCREENS, chapterAt, smoothstep } from '../lib/penStage/chapters'
import type { Stage } from '../lib/penStage/engine'
import { PixelArrow } from './PixelArrow'

// The top of the Martand page: the pen itself, straight away, with no film to wait for. It stands in a studio,
// turns by itself until the visitor starts to scroll, and can be dragged round. Scrolling carries the camera
// along the pen, from the crown down to the foot, stopping at each part of the design the words describe.
// Nothing moves the camera but the scroll.
//
// The picture is drawn by lib/penStage, which loads on its own once the page is up (about 11 MB of three.js and
// model on a desktop, a third of that on a phone). Until then a still of the same opening frame stands in for it,
// in the active theme, so the page is never empty. On a screen held upright the pen stands in the upper part of
// the screen and the words come below it; the stylesheet lays that out, and the engine reads the layout back.

type Status = 'loading' | 'ready' | 'error'

type Connection = { saveData?: boolean; effectiveType?: string }

/** A phone, a tablet, a slow connection: the lighter model and effects. */
function wantsLite() {
  if (import.meta.env.DEV && (window as unknown as { __penFull?: boolean }).__penFull) return false // for making the stills
  const conn = (navigator as Navigator & { connection?: Connection }).connection
  if (conn && (conn.saveData || /(^|-)2g$|3g/.test(conn.effectiveType ?? ''))) return true
  return window.matchMedia('(max-width: 1100px), (pointer: coarse)').matches
}

const clamp01 = (v: number) => Math.min(1, Math.max(0, v))
const pad2 = (n: number) => String(n).padStart(2, '0')

export function PenHero({ scrollerRef, onBack }: { scrollerRef: RefObject<HTMLDivElement | null>; onBack: () => void }) {
  const trackRef = useRef<HTMLDivElement>(null)
  const hostRef = useRef<HTMLDivElement>(null)
  const bandRef = useRef<HTMLDivElement>(null)
  const stripRef = useRef<HTMLDivElement>(null)
  const stageRef = useRef<Stage | null>(null)
  const progressRef = useRef(0)
  const paintRef = useRef<((p: number) => void) | null>(null)
  const chapterRefs = useRef<(HTMLElement | null)[]>([])
  const tickRefs = useRef<(HTMLLIElement | null)[]>([])
  const counterRef = useRef<HTMLSpanElement>(null)
  const [status, setStatus] = useState<Status>('loading')
  const [loaded, setLoaded] = useState(0)

  // ── the picture ───────────────────────────────────────────────────────────
  useEffect(() => {
    const host = hostRef.current
    if (!host) return
    let cancelled = false
    let stage: Stage | null = null
    const theme = () => (document.documentElement.getAttribute('data-theme') === 'dark' ? 'dark' : 'light')
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches

    import('../lib/penStage/engine')
      .then(({ createStage }) =>
        createStage({ host, band: bandRef.current, theme: theme(), lite: wantsLite(), reducedMotion, onProgress: setLoaded, isCancelled: () => cancelled, onMove: (p) => paintRef.current?.(p) })
      )
      .then((s) => {
        if (!s) return
        if (cancelled) { s.teardown(); return }
        stage = s
        stageRef.current = s
        s.setProgress(progressRef.current)
        setStatus('ready')
      })
      .catch(() => { if (!cancelled) setStatus('error') })

    // The theme toggle: the studio is rebuilt to suit.
    const observer = new MutationObserver(() => stage?.setTheme(theme()))
    observer.observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] })

    return () => {
      cancelled = true
      observer.disconnect()
      stage?.teardown()
      stageRef.current = null
    }
  }, [])

  // ── the scroll ────────────────────────────────────────────────────────────
  useEffect(() => {
    const scroller = scrollerRef.current
    const track = trackRef.current
    if (!scroller || !track) return

    let raf = 0
    let shown = -1
    const paint = (p: number) => {
      const u = chapterAt(p)
      // each chapter's words are there while the camera rests on its part of the pen, and away while it travels.
      // They follow the scroll: they rise in from below as the camera arrives and carry on upward as it leaves,
      // one line after the other (the kicker, then the heading, then the body).
      CHAPTERS.forEach((_, i) => {
        const node = chapterRefs.current[i]
        if (!node) return
        const d = u - i // above 0 once the camera has passed this chapter
        const away = Math.abs(d)
        const lines = node.firstElementChild?.children
        let any = 0
        if (lines) for (let k = 0; k < lines.length; k++) {
          const shift = (d > 0 ? 1 : -1) * k * 0.03 // in order on the way in and on the way out
          const vis = 1 - smoothstep(0.17 + shift, 0.33 + shift, away)
          any = Math.max(any, vis)
          const line = lines[k] as HTMLElement
          line.style.opacity = String(vis)
          line.style.transform = vis >= 1 ? '' : `translate3d(0, ${(d > 0 ? -1 : 1) * (1 - vis) * 28}px, 0)`
        }
        node.style.opacity = any > 0 ? '1' : '0'
      })
      const current = Math.round(u)
      if (current !== shown) {
        shown = current
        tickRefs.current.forEach((tick, i) => {
          if (!tick) return
          if (i === current) tick.setAttribute('data-active', '')
          else tick.removeAttribute('data-active')
        })
        if (counterRef.current) counterRef.current.textContent = `${pad2(current + 1)} / ${pad2(CHAPTERS.length)}`
      }
      // how much of the opening is left (the hints are there only while the pen turns by itself at the top)
      stripRef.current?.style.setProperty('--lead', String(1 - smoothstep(0.004, 0.03, p)))
    }

    const read = () => {
      raf = 0
      const max = Math.max(1, track.offsetHeight - scroller.clientHeight)
      const p = clamp01(scroller.scrollTop / max)
      progressRef.current = p
      // once the picture is running, the words follow the camera (see onMove); until then, and without it, the scroll
      if (stageRef.current) stageRef.current.setProgress(p)
      else paint(p)
    }
    paintRef.current = paint
    const schedule = () => { if (!raf) raf = requestAnimationFrame(read) }

    scroller.addEventListener('scroll', schedule, { passive: true })
    window.addEventListener('resize', schedule)
    read()
    return () => {
      paintRef.current = null
      cancelAnimationFrame(raf)
      scroller.removeEventListener('scroll', schedule)
      window.removeEventListener('resize', schedule)
    }
  }, [scrollerRef])

  const ready = status === 'ready'

  return (
    <div ref={trackRef} className={styles.track} data-hero-track="" style={{ '--track-screens': TRACK_SCREENS } as CSSProperties}>
      <div className={styles.stage}>
        <div ref={hostRef} className={styles.host} data-cursor-label={ready ? 'Scroll' : undefined} />

        {/* Not seen: a box over exactly the band of the stage the pen is framed in, which the engine measures. */}
        <div ref={bandRef} className={styles.band} aria-hidden="true" />

        {/* The opening frame as a still, until the live one is ready to take its place. It is the same picture, placed
            (in the stylesheet) exactly where the live one will draw it, so the hand-over cannot be seen. */}
        <div
          className={styles.poster}
          data-ready={ready ? '' : undefined}
          role={ready ? undefined : 'img'}
          aria-hidden={ready ? 'true' : undefined}
          aria-label="The Khandoba pen standing upright in front of its name, मार्तंड, in Devanagari"
        >
          <div className={styles.posterFrame} />
        </div>

        <button className={styles.back} onClick={onBack} aria-label="Back to all work">
          <PixelArrow dir="left" size={18} />
          All work
        </button>

        {/* The words. Every chapter stays in the page, so they can be read in order whatever the camera is doing. */}
        <div className={styles.chapters}>
          {CHAPTERS.map((chapter, i) => (
            <article
              key={chapter.id}
              ref={(node) => { chapterRefs.current[i] = node }}
              className={styles.chapter}
              data-side={chapter.side}
              data-hero={i === 0 ? '' : undefined}
              style={{ opacity: i === 0 ? 1 : 0 }}
            >
              <div className={styles.inner}>
                <p className={styles.kicker}>
                  {i === 0 ? 'Product design · The Pen Lounge' : i === CHAPTERS.length - 1 ? 'The Pen Lounge' : <>{pad2(i + 1)} <span aria-hidden="true">/</span> {chapter.label}</>}
                </p>
                {i === 0 ? <h1 className={styles.heading}>{chapter.heading}</h1> : <h2 className={styles.heading}>{chapter.heading}</h2>}
                {chapter.body && <p className={styles.body}>{chapter.body}</p>}
              </div>
            </article>
          ))}
        </div>

        {/* Where the camera is along the pen. */}
        <ol className={styles.index} aria-hidden="true">
          {CHAPTERS.map((chapter, i) => (
            <li key={chapter.id} ref={(node) => { tickRefs.current[i] = node }} data-active={i === 0 ? '' : undefined}>
              <span className={styles.name}>{chapter.label}</span>
              <span className={styles.tick} />
            </li>
          ))}
        </ol>

        <div ref={stripRef} className={styles.strip}>
          <span ref={counterRef} className={styles.counter}>{`01 / ${pad2(CHAPTERS.length)}`}</span>
          <div className={styles.hint}>
            {status === 'loading' ? (
              <span role="status">Loading the model{loaded > 0 ? ` ${Math.round(loaded * 100)}%` : ''}</span>
            ) : (
              <>
                <span>Scroll to explore</span>
                <PixelArrow dir="down" size={18} />
              </>
            )}
          </div>
          <span className={styles.drag}>
            {ready ? 'Drag to turn' : status === 'error' ? (
              <>
                <span className={styles.long}>The 3D view could not start on this device</span>
                <span className={styles.short}>3D view unavailable</span>
              </>
            ) : ''}
          </span>
        </div>
      </div>
    </div>
  )
}
