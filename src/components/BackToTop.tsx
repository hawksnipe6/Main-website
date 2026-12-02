import { useEffect, useState } from 'react'
import styles from './BackToTop.module.css'
import { PixelArrow } from './PixelArrow'

// Show once the user has scrolled past roughly one viewport.
const SHOW_AFTER_VH = 1

export function BackToTop({
  suppressed = false,
  raised = false,
}: { suppressed?: boolean; raised?: boolean } = {}) {
  const [scrolled, setScrolled] = useState(false)
  const visible = scrolled && !suppressed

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

  const toTop = () => {
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    window.scrollTo({ top: 0, behavior: reduced ? 'auto' : 'smooth' })
  }

  return (
    <button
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
