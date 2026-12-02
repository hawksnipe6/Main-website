import { useEffect, useRef, type KeyboardEvent, type MouseEvent } from 'react'
import type { ProjectImage } from '../data/projectImages'
import type { WorkSample } from '../data/workSamples'
import styles from './FeaturedProject.module.css'
import { PixelArrow } from './PixelArrow'

// One project: its title and summary above a sideways gallery of its images.
// With the pointer on this side, scrolling down slides the images right to left and
// scrolling up slides them back. At either end the next scroll moves the page again.
// It can also be dragged, swiped, or stepped with the keyboard arrow keys.

const WHEEL_SPEED = 1.25
const GESTURE_GAP = 300 // ms of quiet that separates one scroll from the next
const DRAG_SLOP = 6 // px before a press counts as a drag
const FRAME = 1000 / 60

type LinkProps = { href: string; onClick: (e: MouseEvent<HTMLAnchorElement>) => void }

export function FeaturedProject({
  project,
  name,
  images,
  link,
}: {
  project: WorkSample
  name: string
  images: ProjectImage[]
  link: LinkProps
}) {
  const areaRef = useRef<HTMLElement>(null)
  const stripRef = useRef<HTMLDivElement>(null)
  const thumbRef = useRef<HTMLSpanElement>(null)
  const dragged = useRef(false)
  const stepRef = useRef<(direction: number) => void>(() => {})

  useEffect(() => {
    const area = areaRef.current
    const strip = stripRef.current
    const thumb = thumbRef.current
    if (!area || !strip || !thumb) return

    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    let position = strip.scrollLeft
    let target = position
    let raf = 0
    let last = 0
    let lastWheelAt = -Infinity
    let gestureMoved = false // has this scroll already moved the gallery?
    let pointer: number | null = null
    let dragging = false
    let startX = 0
    let startLeft = 0
    let lastX = 0
    let lastT = 0
    let velocity = 0

    const max = () => strip.scrollWidth - strip.clientWidth

    // The progress line follows wherever the gallery really is.
    const sync = () => {
      const limit = max()
      const size = strip.scrollWidth ? strip.clientWidth / strip.scrollWidth : 1
      thumb.style.width = `${size * 100}%`
      thumb.style.left = `${limit > 0 ? (strip.scrollLeft / limit) * (1 - size) * 100 : 0}%`
    }

    const tick = (now: number) => {
      const frames = Math.min(Math.max(now - last, 0), 50) / FRAME
      last = now
      position += (target - position) * (1 - 0.86 ** frames)
      if (Math.abs(target - position) < 0.6) position = target
      strip.scrollLeft = position
      raf = position === target ? 0 : requestAnimationFrame(tick)
    }

    const stop = () => {
      cancelAnimationFrame(raf)
      raf = 0
    }

    const glideTo = (x: number) => {
      target = Math.min(Math.max(x, 0), max())
      if (reducedMotion) {
        position = target
        strip.scrollLeft = target
        return
      }
      if (raf) return
      position = strip.scrollLeft
      last = performance.now()
      raf = requestAnimationFrame(tick)
    }

    stepRef.current = (direction) => {
      const slides = [...strip.children] as HTMLElement[]
      const stops = slides.map((slide) => slide.offsetLeft - slides[0].offsetLeft)
      const from = raf ? target : strip.scrollLeft
      glideTo(
        direction > 0
          ? stops.find((x) => x > from + 8) ?? max()
          : [...stops].reverse().find((x) => x < from - 8) ?? 0
      )
    }

    const onWheel = (e: WheelEvent) => {
      if (e.ctrlKey) return // leave pinch-zoom alone
      if (window.scrollY > 4) return // the page has moved down: let it come back up first
      const raw = Math.abs(e.deltaX) > Math.abs(e.deltaY) ? e.deltaX : e.deltaY
      const delta = raw * (e.deltaMode === 1 ? 16 : 1)
      if (!delta) return
      if (e.timeStamp - lastWheelAt > GESTURE_GAP) gestureMoved = false
      lastWheelAt = e.timeStamp
      const from = raf ? target : strip.scrollLeft
      const atEnd = delta > 0 ? from >= max() - 1 : from <= 1
      if (atEnd) {
        // The scroll that got here stops here, momentum and all. The next one moves the page.
        if (gestureMoved) {
          e.preventDefault()
          e.stopPropagation()
        }
        return
      }
      e.preventDefault()
      e.stopPropagation() // keep the site-wide smooth scroll out of it
      gestureMoved = true
      glideTo(from + delta * WHEEL_SPEED)
    }

    // Mouse drag. Touch screens use the browser's own swiping.
    const onDown = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse' || e.button !== 0) return
      stop()
      pointer = e.pointerId
      dragged.current = false
      startX = lastX = e.clientX
      startLeft = strip.scrollLeft
      lastT = e.timeStamp
      velocity = 0
    }

    const onMove = (e: PointerEvent) => {
      if (e.pointerId !== pointer) return
      if (!dragging) {
        if (Math.abs(e.clientX - startX) < DRAG_SLOP) return
        dragging = true
        dragged.current = true
        strip.setPointerCapture(e.pointerId)
        strip.dataset.dragging = 'true'
      }
      strip.scrollLeft = startLeft - (e.clientX - startX)
      velocity = (e.clientX - lastX) / Math.max(e.timeStamp - lastT, 8)
      lastX = e.clientX
      lastT = e.timeStamp
    }

    const onUp = (e: PointerEvent) => {
      if (e.pointerId !== pointer) return
      pointer = null
      if (!dragging) return
      dragging = false
      delete strip.dataset.dragging
      if (e.timeStamp - lastT < 90) glideTo(strip.scrollLeft - velocity * 220)
    }

    const onScroll = () => {
      sync()
      if (!raf) position = target = strip.scrollLeft // a swipe or scrollbar moved it
    }

    const observer = new ResizeObserver(sync)
    observer.observe(strip)
    area.addEventListener('wheel', onWheel, { passive: false })
    strip.addEventListener('pointerdown', onDown)
    strip.addEventListener('scroll', onScroll, { passive: true })
    strip.addEventListener('load', sync, true) // image widths change as they arrive
    window.addEventListener('pointermove', onMove)
    window.addEventListener('pointerup', onUp)
    window.addEventListener('pointercancel', onUp)
    sync()

    return () => {
      stop()
      observer.disconnect()
      area.removeEventListener('wheel', onWheel)
      strip.removeEventListener('pointerdown', onDown)
      strip.removeEventListener('scroll', onScroll)
      strip.removeEventListener('load', sync, true)
      window.removeEventListener('pointermove', onMove)
      window.removeEventListener('pointerup', onUp)
      window.removeEventListener('pointercancel', onUp)
    }
  }, [images])

  const onKeyDown = (e: KeyboardEvent) => {
    const direction = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0
    if (!direction) return
    e.preventDefault()
    stepRef.current(direction)
  }

  return (
    <article ref={areaRef} className={styles.feature}>
      <header className={styles.head}>
        <div className={styles.title}>
          <h2>{name}</h2>
          <p>{project.format} · {project.year}</p>
        </div>
        <div className={styles.intro}>
          <p>{project.description}</p>
          <a {...link} aria-label={`View project: ${name}`}>
            View project <span aria-hidden="true"><PixelArrow dir="right" /></span>
          </a>
        </div>
      </header>

      <div
        ref={stripRef}
        className={styles.strip}
        tabIndex={0}
        role="group"
        data-cursor-label="Drag"
        aria-label={`${name} images. Use the left and right arrow keys to browse.`}
        onKeyDown={onKeyDown}
        onClickCapture={(e) => {
          if (e.detail !== 0 && dragged.current) {
            e.preventDefault() // the end of a drag, not a click
            e.stopPropagation()
          }
        }}
      >
        {images.map((image, i) => (
          <a key={image.src} {...link} className={styles.slide} tabIndex={-1} draggable={false} data-cursor="light">
            <img
              src={image.src}
              alt={i === 0 ? `${project.title} project cover` : `${name} project image ${i}`}
              width={image.width}
              height={image.height}
              loading="lazy" // phones hide this gallery, and shouldn't download it
              decoding="async"
              draggable={false}
            />
          </a>
        ))}
      </div>

      <div className={styles.track} aria-hidden="true">
        <span ref={thumbRef} />
      </div>
    </article>
  )
}
