import { useEffect, useRef, useState, type ReactNode } from 'react'
import type { Shot } from '../data/websiteCaseStudies'
import { BrowserBar } from './BrowserBar'
import styles from './IpadHero.module.css'

// The opening of a website case study: an iPad, drawn in CSS, with a plain
// browser on it. The iPad settles into view, the address is typed, the page
// loads, and scrolling then moves through the website on its screen. The
// whole device always fits the window, so nothing is clipped.

type Phase = 'off' | 'in' | 'typing' | 'loading' | 'ready'

const clamp = (t: number) => Math.min(1, Math.max(0, t))
const TYPE_STEP = 42 // ms per letter of the address

export function IpadHero({ site, domain, tools }: { site: Shot; domain: string; tools: ReactNode }) {
  const trackRef = useRef<HTMLDivElement>(null)
  const pinRef = useRef<HTMLDivElement>(null)
  const viewRef = useRef<HTMLDivElement>(null)
  const shotRef = useRef<HTMLImageElement>(null)
  const barRef = useRef<HTMLSpanElement>(null)
  const [phase, setPhase] = useState<Phase>('off')
  const [typed, setTyped] = useState(0)

  // Start once the page is on show, not behind the loading screen (which
  // locks the body's scroll while it is up).
  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      setTyped(domain.length)
      setPhase('ready')
      return
    }
    const timers: number[] = []
    const at = (ms: number, fn: () => void) => timers.push(window.setTimeout(fn, ms))
    let observer: MutationObserver | undefined
    const run = () => {
      at(80, () => setPhase('in'))
      at(900, () => setPhase('typing'))
      for (let i = 1; i <= domain.length; i++) at(900 + i * TYPE_STEP, () => setTyped(i))
      const typedBy = 900 + domain.length * TYPE_STEP
      at(typedBy + 180, () => setPhase('loading'))
      at(typedBy + 1100, () => setPhase('ready'))
    }
    at(100, () => {
      if (document.body.style.overflow !== 'hidden') return run()
      observer = new MutationObserver(() => {
        if (document.body.style.overflow === 'hidden') return
        observer?.disconnect()
        run()
      })
      observer.observe(document.body, { attributes: true, attributeFilter: ['style'] })
    })
    return () => {
      timers.forEach(window.clearTimeout)
      observer?.disconnect()
    }
  }, [domain])

  // Scrolling the page scrolls the website on the screen.
  useEffect(() => {
    const track = trackRef.current
    const pin = pinRef.current
    const view = viewRef.current
    const shot = shotRef.current
    if (!track || !pin || !view || !shot || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    let raf = 0
    const draw = () => {
      raf = 0
      const stuckAt = parseFloat(getComputedStyle(pin).top) || 0
      const distance = track.offsetHeight - pin.offsetHeight
      const progress = distance > 0 ? clamp((stuckAt - track.getBoundingClientRect().top) / distance) : 0
      // A short pause before the page starts moving, and a short one at the end.
      const down = clamp((progress - 0.06) / 0.88)
      shot.style.transform = `translate3d(0, ${-down * Math.max(0, shot.offsetHeight - view.clientHeight)}px, 0)`
      if (barRef.current) barRef.current.style.transform = `scaleX(${progress})`
    }
    const request = () => {
      if (!raf) raf = requestAnimationFrame(draw)
    }
    const resizer = new ResizeObserver(request)
    resizer.observe(view)
    shot.addEventListener('load', request)
    window.addEventListener('scroll', request, { passive: true })
    draw()
    return () => {
      cancelAnimationFrame(raf)
      resizer.disconnect()
      shot.removeEventListener('load', request)
      window.removeEventListener('scroll', request)
    }
  }, [site.src])

  return (
    <div ref={trackRef} className={styles.track} data-phase={phase}>
      <div ref={pinRef} className={styles.pin}>
        <div className={styles.tools}>{tools}</div>
        <div className={styles.stage}>
          <div className={styles.ipad}>
            <span className={styles.camera} aria-hidden="true" />
            <div className={styles.screen}>
              <BrowserBar
                address={
                  <>
                    {domain.slice(0, typed)}
                    <span className={styles.caret} />
                  </>
                }
              >
                <span className={styles.loader} />
              </BrowserBar>
              <div ref={viewRef} className={styles.view}>
                <img ref={shotRef} src={site.src} width={site.width} height={site.height} alt={site.alt} decoding="async" />
              </div>
            </div>
          </div>
        </div>
        <div className={styles.progress} aria-hidden="true">
          <span>Scroll to browse</span>
          <span className={styles.line}>
            <span ref={barRef} />
          </span>
        </div>
      </div>
    </div>
  )
}
