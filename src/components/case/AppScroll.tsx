import { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react'
import type { PreviewTab } from '../../data/productCaseStudies'
import styles from './AppScroll.module.css'

// The app, clicked through, played like a video that you scroll. The window is held still while
// the page scrolls. Scrolling only chooses which step the tour should be on; a playhead then
// travels there on its own clock: the cursor glides to the next thing to click, presses, and the
// screen changes. Because the playhead runs on time and not on the scroll position, the motion
// has one steady pace however the wheel or trackpad behaves, it never stops half way through a
// change, and scrolling back plays the same moves in reverse. Sidebars slide in and out as
// panels; everything else dissolves quickly. The clicks are the ones the clickable prototype has
// (see PreviewStep.click), so a screen is only ever reached by something you could click.
// Phones, reduced motion and the page before scripts run get the tabbed window (AppPreview).

const W = 1612
const H = 907
const NAV = 72 // the site's fixed header; the window is held just under it
const STEP_VH = 46 // how much scrolling one step takes
const START: [number, number] = [806, 640] // where the cursor waits on the first screen
const STEP_MS = 1500 // how long one click takes to play at normal pace
const BAND = 0.56 // how far past a step the scroll must go before the tour moves on (or back)

// Where the sidebar starts, as a share of the screen, and how far it travels to leave.
const SIDE = (1075 / W) * 100
const TRAVEL = 100 - SIDE
const SCENE = `inset(0 ${100 - SIDE - 0.4}% 0 0)` // everything left of the sidebar (a hair over, so no seam)
const PANEL = `inset(0 0 0 ${SIDE}%)` // the sidebar alone

const clamp = (n: number, lo = 0, hi = 1) => Math.min(hi, Math.max(lo, n))
const smooth = (t: number) => {
  const x = clamp(t)
  return x * x * (3 - 2 * x)
}
const lerp = (a: number, b: number, t: number) => a + (b - a) * t

/** True where the pinned, scroll-driven version should be used. */
export function useScrolly() {
  const [scrolly, setScrolly] = useState(false)
  useEffect(() => {
    const query = window.matchMedia('(min-width: 900px) and (prefers-reduced-motion: no-preference)')
    const read = () => setScrolly(query.matches)
    read()
    query.addEventListener('change', read)
    return () => query.removeEventListener('change', read)
  }, [])
  return scrolly
}

export function AppScroll({ tabs }: { tabs: PreviewTab[] }) {
  const steps = useMemo(() => tabs.flatMap((tab, chapter) => tab.steps.map((step) => ({ ...step, chapter }))), [tabs])
  const count = steps.length
  const firstOf = useMemo(() => tabs.map((_, c) => steps.findIndex((s) => s.chapter === c)), [tabs, steps])
  // A screen needs a second, sidebar-only copy where a sidebar slides in on it or out from it.
  const hasPanel = useMemo(() => steps.map((s, j) => s.slide === 'in' || steps[j + 1]?.slide === 'out'), [steps])

  const trackRef = useRef<HTMLDivElement>(null)
  const overlayRef = useRef<HTMLDivElement>(null)
  const screens = useRef<(HTMLImageElement | null)[]>([])
  const panels = useRef<(HTMLImageElement | null)[]>([])
  const cursor = useRef<HTMLDivElement>(null)
  const pointer = useRef<HTMLDivElement>(null)
  const fill = useRef<HTMLDivElement>(null)
  const [active, setActive] = useState(0)

  // Decode every screen up front, so a change never waits on one.
  useEffect(() => {
    ;[...screens.current, ...panels.current].forEach((img) => img?.decode?.().catch(() => {}))
  }, [])

  useLayoutEffect(() => {
    const track = trackRef.current
    const overlay = overlayRef.current
    if (!track || !overlay) return

    let raf = 0
    let last = -1 // time of the previous frame while the playhead is moving
    let shown = -1
    let held = 1 // how far the page scrolls while the window is held
    let width = W // the overlay's size on screen, to turn the screens' pixels into real ones
    let height = H
    let at = -1 // the playhead, in steps: k + f is f of the way from screen k to screen k + 1
    let speed = 0 // steps per ms, eased so a change of direction has no kink
    let want = 0 // the step the scroll is asking for
    const looks = new WeakMap<HTMLElement, string>()
    let lit = new Set<HTMLElement>()

    const measure = () => {
      const pin = track.firstElementChild as HTMLElement
      held = Math.max(1, track.offsetHeight - pin.offsetHeight)
      width = overlay.clientWidth
      height = overlay.clientHeight
    }

    /** What the scroll asks for: a step, with a little give either side so a small shake does not flip it. */
    const ask = (first: boolean) => {
      const rect = track.getBoundingClientRect()
      // Half a step of stillness at the end lets the last screen be read.
      const s = clamp(clamp((NAV - rect.top) / held) * (count - 0.5), 0, count - 1)
      if (first || Math.abs(s - want) > BAND) want = Math.round(s)
      return { off: rect.bottom < 0 || rect.top > window.innerHeight }
    }

    const style = (el: HTMLElement, key: string, z: number, o: number, clip: string, x: number) => {
      if (looks.get(el) === key) return
      looks.set(el, key)
      el.style.zIndex = String(z)
      el.style.opacity = String(o)
      el.style.clipPath = clip
      el.style.transform = x ? `translateX(${x}%)` : ''
    }

    /** Lays out the screens for step k, T of the way through its change into step k + 1. */
    const layers = (k: number, T: number) => {
      const next = new Set<HTMLElement>()
      const put = (el: HTMLElement | null | undefined, z: number, o: number, clip = 'none', x = 0) => {
        if (!el) return
        next.add(el)
        style(el, `${z}|${o}|${clip}|${x}`, z, o, clip, x)
      }
      const a = k
      const b = k + 1
      const kind = steps[b].slide
      if (T <= 0) put(screens.current[a], 1, 1)
      else if (T >= 1) put(screens.current[b], 1, 1)
      else if (kind === 'in') {
        // The new sidebar slides in from the edge over the whole change; the rest of the screen
        // dissolves in the middle of it, quickly, so two layouts are never on show for long.
        put(screens.current[a], 1, 1)
        put(screens.current[b], 2, smooth((T - 0.2) / 0.45), SCENE)
        put(panels.current[b], 3, 1, PANEL, (1 - T) * TRAVEL)
      } else if (kind === 'out') {
        // The old sidebar slides away, uncovering the new screen underneath.
        put(screens.current[b], 1, 1)
        put(screens.current[a], 2, 1 - smooth((T - 0.2) / 0.45), SCENE)
        put(panels.current[a], 3, 1, PANEL, T * TRAVEL)
      } else {
        put(screens.current[a], 1, 1)
        put(screens.current[b], 2, smooth((T - 0.1) / 0.6))
      }
      lit.forEach((el) => {
        if (!next.has(el)) style(el, 'off', 0, 0, 'none', 0)
      })
      lit = next
    }

    const paint = (s: number) => {
      const k = Math.min(Math.floor(s), count - 2)
      const f = s - k

      layers(k, smooth((f - 0.55) / 0.27))

      // Cursor: glides to the next thing to click, then presses where it clicked.
      const from = k === 0 ? START : steps[k].click!
      const to = steps[k + 1].click!
      const glide = smooth(f / 0.5)
      const x = (lerp(from[0], to[0], glide) / W) * width
      const y = (lerp(from[1], to[1], glide) / H) * height
      const press = f > 0.5 && f < 0.62 ? 1 - 0.2 * Math.sin(((f - 0.5) / 0.12) * Math.PI) : 1
      if (cursor.current) cursor.current.style.transform = `translate3d(${x}px, ${y}px, 0)`
      if (pointer.current) pointer.current.style.transform = `translate(-19%, -10%) scale(${press})`

      if (fill.current) fill.current.style.transform = `scaleX(${s / (count - 1)})`

      const now = f < 0.55 ? k : k + 1
      if (now !== shown) {
        shown = now
        setActive(now)
      }
    }

    const frame = (time: number) => {
      raf = 0
      const { off } = ask(at < 0)
      if (at < 0 || off) {
        // First draw, or the window is out of sight: go straight there, nothing to watch.
        at = want
        speed = 0
      } else {
        const dt = last < 0 ? 16 : clamp(time - last, 0, 50)
        const gap = want - at
        const away = Math.abs(gap)
        // Normal pace, faster the further behind it is (a chapter jump plays as a fast-forward),
        // and slowing over the last stretch so it settles rather than stops.
        const pace = (clamp(away, 1, 4) / STEP_MS) * Math.min(1, away / 0.06)
        speed += (Math.sign(gap) * pace - speed) * (1 - Math.exp(-dt / 90))
        const to = at + speed * dt
        at = (want - at) * (want - to) <= 0 || Math.abs(want - to) < 0.002 ? want : to
        if (at === want) speed = 0
      }
      last = time
      paint(at)
      if (at !== want) raf = requestAnimationFrame(frame)
      else last = -1
    }

    const wake = () => {
      if (!raf) raf = requestAnimationFrame(frame)
    }

    // A resize (of the window, or of the page around it) redraws at once, in the same frame.
    const resized = () => {
      measure()
      ask(true)
      at = want
      speed = 0
      paint(at)
    }

    resized()
    const observer = new ResizeObserver(resized)
    observer.observe(track)
    observer.observe(overlay)
    window.addEventListener('scroll', wake, { passive: true })
    return () => {
      cancelAnimationFrame(raf)
      observer.disconnect()
      window.removeEventListener('scroll', wake)
    }
  }, [count, steps])

  // A chapter label scrolls to the moment its first screen is fully on.
  const goTo = (index: number) => {
    const track = trackRef.current
    if (!track) return
    const pin = track.firstElementChild as HTMLElement
    const held = track.offsetHeight - pin.offsetHeight
    const top = track.getBoundingClientRect().top + window.scrollY - NAV
    window.scrollTo({ top: top + (index / (count - 0.5)) * held + 2, behavior: 'smooth' })
  }

  const current = steps[active]

  return (
    // data-float-stop: the floating "Visit" card steps aside while the window is on screen.
    <section className={styles.scroll} data-float-stop="" aria-label="The app, clicked through">
      <div ref={trackRef} className={styles.track} style={{ ['--moves' as string]: count - 0.5, ['--step' as string]: `${STEP_VH}svh` }}>
        <div className={styles.pin}>
          <div className={styles.chapters}>
            {tabs.map((tab, c) => (
              <button key={tab.id} type="button" className={styles.chapter} aria-current={c === current.chapter ? 'true' : undefined} onClick={() => goTo(firstOf[c])}>
                {tab.label}
              </button>
            ))}
            <div className={styles.progress} aria-hidden="true">
              <div ref={fill} className={styles.fill} />
            </div>
          </div>

          <div className={styles.stage}>
            <div className={styles.window}>
              {steps.map((s, i) => (
                <img
                  key={`${s.chapter}-${s.src}`}
                  ref={(el) => {
                    screens.current[i] = el
                  }}
                  className={styles.screen}
                  src={s.src}
                  width={W}
                  height={H}
                  alt={i === active ? s.alt : ''}
                  aria-hidden={i !== active}
                  decoding="async"
                />
              ))}
              {steps.map(
                (s, i) =>
                  hasPanel[i] && (
                    <img
                      key={`panel-${s.chapter}-${s.src}`}
                      ref={(el) => {
                        panels.current[i] = el
                      }}
                      className={styles.screen}
                      src={s.src}
                      width={W}
                      height={H}
                      alt=""
                      aria-hidden="true"
                      decoding="async"
                    />
                  )
              )}
              <div ref={overlayRef} className={styles.overlay} aria-hidden="true">
                <div ref={cursor} className={styles.cursor}>
                  <div ref={pointer} className={styles.pointer}>
                    <svg viewBox="0 0 24 24" width="100%" height="100%">
                      <path d="M4.5 2.5 L19 11.2 L12.6 12.9 L9.2 19.2 Z" fill="#14131a" stroke="#fff" strokeWidth="1.6" strokeLinejoin="round" />
                    </svg>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <div className={styles.foot}>
            <div className={styles.captions} aria-live="polite">
              {steps.map((s, i) => (
                <p key={`${s.chapter}-${s.src}`} className={styles.caption} data-on={i === active ? '' : undefined} aria-hidden={i !== active}>
                  {s.caption}
                </p>
              ))}
            </div>
            <p className={styles.count} aria-hidden="true">
              {active === 0 ? 'Scroll to click through' : `${active + 1} / ${count}`}
            </p>
          </div>
        </div>
      </div>
    </section>
  )
}
