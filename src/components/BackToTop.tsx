import { useEffect, useRef, useState } from 'react'
import styles from './BackToTop.module.css'
import { PixelArrow } from './PixelArrow'
import { surfaceBehind, type Surface } from '../lib/surfaceBehind'

// Show once the user has scrolled past roughly one viewport.
const SHOW_AFTER_VH = 1

export function BackToTop({
  suppressed = false,
  raised = false,
}: { suppressed?: boolean; raised?: boolean } = {}) {
  const [scrolled, setScrolled] = useState(false)
  const visible = scrolled && !suppressed
  const buttonRef = useRef<HTMLButtonElement>(null)

  useEffect(() => {
    let ticking = false
    const onScroll = () => {
      if (ticking) return
      ticking = true
      requestAnimationFrame(() => {
        setScrolled(window.scrollY > window.innerHeight * SHOW_AFTER_VH)
        ticking = false
      })
    }
    window.addEventListener('scroll', onScroll, { passive: true })
    onScroll()
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  // The arrow takes the colour that shows on whatever is behind it: light on a dark section, dark on a light one,
  // whatever the theme is. (Coming soon is dark in both themes, and a website case study wears its client's colours.)
  // Where a picture is behind it and the tone cannot be told, it keeps the theme's own colours.
  useEffect(() => {
    const button = buttonRef.current
    if (!visible || !button) return
    let raf = 0
    let shown: Surface | null | undefined
    const read = () => {
      raf = 0
      const box = button.getBoundingClientRect()
      const next = surfaceBehind(box.left + box.width / 2, box.top + box.height / 2, button)
      if (next === shown) return
      shown = next
      if (next) button.dataset.surface = next
      else delete button.dataset.surface
    }
    const schedule = () => {
      if (!raf) raf = requestAnimationFrame(read)
    }
    read()
    window.addEventListener('scroll', schedule, { passive: true })
    window.addEventListener('resize', schedule)
    // A theme change, or a page that changes under a button nobody is scrolling.
    const observer = new MutationObserver(schedule)
    observer.observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme', 'data-case-study'] })
    const poll = window.setInterval(() => { if (!document.hidden) schedule() }, 700)
    return () => {
      cancelAnimationFrame(raf)
      window.clearInterval(poll)
      observer.disconnect()
      window.removeEventListener('scroll', schedule)
      window.removeEventListener('resize', schedule)
      delete button.dataset.surface
    }
  }, [visible])

  const toTop = () => {
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    window.scrollTo({ top: 0, behavior: reduced ? 'auto' : 'smooth' })
  }

  return (
    <button
      ref={buttonRef}
      type="button"
      className={`${styles.btn} ${visible ? styles.visible : ''} ${raised ? styles.raised : ''}`}
      onClick={toTop}
      aria-label="Back to top"
      aria-hidden={!visible}
      tabIndex={visible ? 0 : -1}
    >
      <PixelArrow dir="up" size={18} />
    </button>
  )
}
