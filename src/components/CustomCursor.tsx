import { useEffect, useRef, useState } from 'react'
import styles from './CustomCursor.module.css'

// Share of the remaining distance the dot covers each 60fps frame. Lower floats more.
const FOLLOW = 0.18

function canUseCustomCursor() {
  const finePointer = window.matchMedia('(hover: hover) and (pointer: fine)').matches
  const desktopViewport = window.matchMedia('(min-width: 1025px)').matches
  return finePointer && desktopViewport
}

export function CustomCursor() {
  const cursorRef = useRef<HTMLDivElement>(null)
  const labelRef = useRef<HTMLSpanElement>(null)
  const [enabled, setEnabled] = useState(false)

  useEffect(() => {
    const pointerQuery = window.matchMedia('(hover: hover) and (pointer: fine)')
    const viewportQuery = window.matchMedia('(min-width: 1025px)')
    const update = () => setEnabled(canUseCustomCursor())

    update()
    pointerQuery.addEventListener('change', update)
    viewportQuery.addEventListener('change', update)

    return () => {
      pointerQuery.removeEventListener('change', update)
      viewportQuery.removeEventListener('change', update)
    }
  }, [])

  useEffect(() => {
    if (!enabled) return

    const cursor = cursorRef.current
    if (!cursor) return

    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    let targetX = 0
    let targetY = 0
    let x = 0
    let y = 0
    let raf = 0
    let last = 0
    let visible = false

    // The second translate centres the dot at any size, so growing doesn't make it jump.
    const draw = () => {
      cursor.style.transform = `translate3d(${x}px, ${y}px, 0) translate(-50%, -50%)`
    }

    const tick = (now: number) => {
      const frames = Math.min(Math.max(now - last, 0), 50) / (1000 / 60)
      last = now
      const ease = 1 - (1 - FOLLOW) ** frames
      x += (targetX - x) * ease
      y += (targetY - y) * ease
      const arrived = Math.abs(targetX - x) < 0.1 && Math.abs(targetY - y) < 0.1
      if (arrived) {
        x = targetX
        y = targetY
      }
      draw()
      raf = arrived ? 0 : requestAnimationFrame(tick)
    }

    const move = (e: MouseEvent) => {
      targetX = e.clientX
      targetY = e.clientY
      // First sighting appears under the pointer instead of flying in from the corner.
      if (!visible || reducedMotion) {
        visible = true
        x = targetX
        y = targetY
        cursor.style.display = 'block'
        draw()
        return
      }
      if (!raf) {
        last = performance.now()
        raf = requestAnimationFrame(tick)
      }
    }

    // Checked on every element the pointer enters, so the ring can't get stuck
    // when a hovered button disappears.
    const over = (e: MouseEvent) => {
      const target = e.target as Element
      cursor.classList.toggle(styles.hover, !!target.closest('a, button'))
      // Dark surfaces (dark buttons, and sections that are dark in both themes) ask for a white square, or the ink one would vanish.
      cursor.classList.toggle(styles.light, !!target.closest('[data-cursor="light"]'))
      // Some things ask for a word beside the square ("View", "Drag"). The last word stays
      // in place while it fades out.
      const label = target.closest('[data-cursor-label]')?.getAttribute('data-cursor-label') ?? ''
      if (label && labelRef.current) labelRef.current.textContent = label
      cursor.classList.toggle(styles.labelled, !!label)
    }

    window.addEventListener('mousemove', move)
    window.addEventListener('mouseover', over)

    return () => {
      cancelAnimationFrame(raf)
      window.removeEventListener('mousemove', move)
      window.removeEventListener('mouseover', over)
    }
  }, [enabled])

  if (!enabled) return null

  return (
    <div ref={cursorRef} className={styles.cursor} style={{ display: 'none' }}>
      <span ref={labelRef} className={styles.label} aria-hidden="true" />
    </div>
  )
}
