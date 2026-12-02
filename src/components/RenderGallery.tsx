import { useEffect, useRef, useState } from 'react'
import { RENDERS } from '../data/renders'
import styles from './RenderGallery.module.css'

// An endless, draggable grid of renders. A fixed pool of cells wraps around the
// viewport on both axes, so the grid never runs out in any direction.

const TOTAL = RENDERS.length
const DRAG_ZOOM = 0.8 // canvas scale while dragging
const CLICK_SLOP = 6 // px of travel before a press counts as a drag
const FRICTION = 0.94 // share of throw velocity kept per 60fps frame
const STAGGER = 0.25 // odd columns sit lower by this share of a cell
const FRAME = 1000 / 60

type Layout = { w: number; h: number; cols: number; rows: number; measured: boolean }

// What the server renders: at least one cell for every render, so all are in the HTML.
const SERVER_LAYOUT: Layout = { w: 264, h: 288, cols: 8, rows: Math.ceil(TOTAL / 8), measured: false }

// Enough cells to cover the viewport at drag zoom, plus a spare ring so cells wrap off screen.
function layoutFor(width: number, height: number): Layout {
  const { w, h } = width < 640 ? { w: 170, h: 196 } : { w: 264, h: 288 }
  let cols = Math.max(6, Math.ceil(width / DRAG_ZOOM / w) + 2)
  cols += cols % 2 // even, so the stagger still alternates across the wrap seam
  const rows = Math.max(Math.ceil(height / DRAG_ZOOM / h) + 2, Math.ceil(TOTAL / cols))
  return { w, h, cols, rows, measured: true }
}

const wrap = (value: number, period: number) => ((value % period) + period) % period
const thumbOf = (src: string) => src.replace('/renders/', '/renders/thumbs/')

export function RenderGallery() {
  const [layout, setLayout] = useState(SERVER_LAYOUT)
  const [open, setOpen] = useState<number | null>(null)

  const stageRef = useRef<HTMLDivElement>(null)
  const planeRef = useRef<HTMLDivElement>(null)
  const closeRef = useRef<HTMLButtonElement>(null)
  const openerRef = useRef<HTMLButtonElement | null>(null)
  const cellRefs = useRef<(HTMLButtonElement | null)[]>([])
  // Canvas motion lives in a ref: it changes every frame and must not re-render React.
  const motion = useRef({
    x: 0, y: 0, vx: 0, vy: 0, panX: 0, panY: 0, scale: 1, zoom: 1,
    pointer: null as number | null, dragging: false, dragged: false,
    startX: 0, startY: 0, lastX: 0, lastY: 0, lastT: 0, placed: false,
  })

  useEffect(() => {
    const stage = stageRef.current
    if (!stage) return
    const measure = () => {
      const next = layoutFor(stage.clientWidth, stage.clientHeight)
      setLayout((prev) =>
        prev.measured && prev.w === next.w && prev.cols === next.cols && prev.rows === next.rows ? prev : next
      )
    }
    const observer = new ResizeObserver(measure)
    observer.observe(stage)
    measure()
    return () => observer.disconnect()
  }, [])

  useEffect(() => {
    const stage = stageRef.current
    const plane = planeRef.current
    if (!stage || !plane || !layout.measured) return

    const m = motion.current
    const { w, h, cols, rows } = layout
    const periodX = cols * w
    const periodY = rows * h
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    const positions: [number, number][] = []
    let raf = 0
    let last = 0

    // Start with the first render in the top-left corner.
    if (!m.placed) {
      m.x = periodX / 2 - stage.clientWidth / 2
      m.y = periodY / 2 - stage.clientHeight / 2
      m.placed = true
    }

    const place = () => {
      for (let i = 0; i < cols * rows; i++) {
        const col = i % cols
        const row = Math.floor(i / cols)
        const x = wrap(col * w + m.x, periodX) - periodX / 2
        const y = wrap(row * h + (col % 2) * h * STAGGER + m.y, periodY) - periodY / 2
        positions[i] = [x, y]
        const cell = cellRefs.current[i]
        if (cell) cell.style.transform = `translate3d(${x}px, ${y}px, 0)`
      }
      plane.style.transform = `scale(${m.scale})`
    }

    const tick = (now: number) => {
      const dt = Math.min(Math.max(now - last, 0), 40)
      last = now
      const frames = dt / FRAME

      if (!m.dragging) {
        m.x += m.vx * dt
        m.y += m.vy * dt
        m.vx *= FRICTION ** frames
        m.vy *= FRICTION ** frames
        if (Math.hypot(m.vx, m.vy) < 0.02) m.vx = m.vy = 0
      }

      // Ease out any pending wheel / keyboard movement.
      const ease = 1 - 0.8 ** frames
      const stepX = Math.abs(m.panX) < 0.5 ? m.panX : m.panX * ease
      const stepY = Math.abs(m.panY) < 0.5 ? m.panY : m.panY * ease
      m.x += stepX
      m.y += stepY
      m.panX -= stepX
      m.panY -= stepY

      m.scale += (m.zoom - m.scale) * (1 - 0.85 ** frames)
      if (Math.abs(m.zoom - m.scale) < 0.001) m.scale = m.zoom

      place()
      const moving = m.dragging || m.vx || m.vy || m.panX || m.panY || m.scale !== m.zoom
      raf = moving ? requestAnimationFrame(tick) : 0
    }

    const wake = () => {
      if (raf) return
      last = performance.now()
      raf = requestAnimationFrame(tick)
    }

    const pan = (dx: number, dy: number) => {
      m.vx = m.vy = 0
      if (reduced) {
        m.x += dx
        m.y += dy
        place()
        return
      }
      m.panX += dx
      m.panY += dy
      wake()
    }

    const onDown = (e: PointerEvent) => {
      if (e.button !== 0 || m.pointer !== null) return
      // A press that catches a moving canvas only stops it; it shouldn't open an image.
      m.dragged = Math.hypot(m.vx, m.vy) > 0.15
      m.vx = m.vy = m.panX = m.panY = 0
      m.pointer = e.pointerId
      m.startX = m.lastX = e.clientX
      m.startY = m.lastY = e.clientY
      m.lastT = e.timeStamp
    }

    const onMove = (e: PointerEvent) => {
      if (e.pointerId !== m.pointer) return
      if (!m.dragging) {
        if (Math.hypot(e.clientX - m.startX, e.clientY - m.startY) < CLICK_SLOP) return
        m.dragging = m.dragged = true
        m.zoom = reduced ? 1 : DRAG_ZOOM
        stage.setPointerCapture(e.pointerId)
        stage.dataset.dragging = 'true'
      }
      const dx = (e.clientX - m.lastX) / m.scale
      const dy = (e.clientY - m.lastY) / m.scale
      const dt = Math.max(e.timeStamp - m.lastT, 8)
      m.x += dx
      m.y += dy
      m.vx = 0.8 * (dx / dt) + 0.2 * m.vx
      m.vy = 0.8 * (dy / dt) + 0.2 * m.vy
      m.lastX = e.clientX
      m.lastY = e.clientY
      m.lastT = e.timeStamp
      wake()
    }

    const release = () => {
      m.pointer = null
      m.dragging = false
      m.zoom = 1
      delete stage.dataset.dragging
    }

    const onUp = (e: PointerEvent) => {
      if (e.pointerId !== m.pointer) return
      // No throw if the pointer rested before letting go.
      if (!m.dragging || reduced || e.timeStamp - m.lastT > 90) m.vx = m.vy = 0
      release()
      wake()
    }

    const onWheel = (e: WheelEvent) => {
      if (e.ctrlKey) return // leave pinch-zoom alone
      e.preventDefault()
      e.stopPropagation() // keep the site-wide smooth scroll out of it
      const unit = e.deltaMode === 1 ? 16 : 1
      const sideways = e.shiftKey && !e.deltaX
      pan(-(sideways ? e.deltaY : e.deltaX) * unit, -(sideways ? 0 : e.deltaY) * unit)
    }

    const onKey = (e: KeyboardEvent) => {
      if (e.target !== document.body && !stage.contains(e.target as Node)) return
      if (document.body.style.overflow === 'hidden') return // viewer is open
      const step: Record<string, [number, number]> = {
        ArrowLeft: [w, 0], ArrowRight: [-w, 0], ArrowUp: [0, h], ArrowDown: [0, -h],
      }
      if (!step[e.key]) return
      e.preventDefault()
      pan(...step[e.key])
    }

    // Tabbing to a cell that is off screen brings it to the centre.
    const onFocus = (e: FocusEvent) => {
      const index = cellRefs.current.indexOf(e.target as HTMLButtonElement)
      if (index < 0 || !(e.target as HTMLElement).matches(':focus-visible')) return
      const [x, y] = positions[index]
      m.vx = m.vy = m.panX = m.panY = 0
      m.x -= x + w / 2
      m.y -= y + h / 2
      place()
    }

    stage.addEventListener('pointerdown', onDown)
    stage.addEventListener('wheel', onWheel, { passive: false })
    stage.addEventListener('focusin', onFocus)
    window.addEventListener('pointermove', onMove)
    window.addEventListener('pointerup', onUp)
    window.addEventListener('pointercancel', onUp)
    window.addEventListener('keydown', onKey)
    place()

    return () => {
      cancelAnimationFrame(raf)
      release()
      stage.removeEventListener('pointerdown', onDown)
      stage.removeEventListener('wheel', onWheel)
      stage.removeEventListener('focusin', onFocus)
      window.removeEventListener('pointermove', onMove)
      window.removeEventListener('pointerup', onUp)
      window.removeEventListener('pointercancel', onUp)
      window.removeEventListener('keydown', onKey)
    }
  }, [layout])

  // Full-size viewer
  useEffect(() => {
    if (open === null) return
    document.body.style.overflow = 'hidden'
    closeRef.current?.focus({ preventScroll: true })
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(null)
      if (e.key === 'Tab') e.preventDefault() // Close is the only control
    }
    window.addEventListener('keydown', onKey)
    return () => {
      document.body.style.overflow = ''
      window.removeEventListener('keydown', onKey)
      openerRef.current?.focus({ preventScroll: true })
    }
  }, [open])

  return (
    <main className={`${styles.page} routeEnter`}>
      <h1 className="sr-only">Render Gallery — Nocturnal CGI and product visualization</h1>

      <div ref={stageRef} className={styles.stage}>
        <div ref={planeRef} className={styles.plane} data-ready={layout.measured || undefined}>
          {Array.from({ length: layout.cols * layout.rows }, (_, i) => {
            const index = i % TOTAL
            const render = RENDERS[index]
            const repeat = i >= TOTAL // copies that only fill out the endless grid
            return (
              <button
                key={i}
                ref={(el) => { cellRefs.current[i] = el }}
                type="button"
                className={styles.cell}
                style={{ width: layout.w, height: layout.h }}
                tabIndex={repeat ? -1 : 0}
                aria-hidden={repeat || undefined}
                onClick={(e) => {
                  if (e.detail !== 0 && motion.current.dragged) return // end of a drag
                  openerRef.current = e.currentTarget
                  setOpen(index)
                }}
              >
                <span className={styles.frame}>
                  <img
                    src={thumbOf(render.src)}
                    alt={repeat ? '' : render.alt}
                    loading="lazy"
                    decoding="async"
                    draggable={false}
                  />
                </span>
              </button>
            )
          })}
        </div>
      </div>

      {open !== null && (
        <div
          className={styles.viewer}
          role="dialog"
          aria-modal="true"
          aria-label={RENDERS[open].alt}
          onClick={() => setOpen(null)}
        >
          <img className={styles.viewerImage} src={RENDERS[open].src} alt={RENDERS[open].alt} />
          <button ref={closeRef} type="button" className={styles.close}>Close</button>
        </div>
      )}
    </main>
  )
}
