import { useEffect, useState } from 'react'
import { startButtonClass, startButtonProps } from './StartButton'
import styles from './MobileCta.module.css'

/**
 * "Start a Project" floating at the bottom of the screen, phones only. Hidden on
 * the contact page (where the form already is) and while the privacy notice is up.
 */
export function MobileCta({
  page,
  suppressed,
  onStart,
}: {
  page: string
  suppressed?: boolean
  onStart: () => void
}) {
  // Two identical buttons on one screen is one too many: step aside while the page's own is visible.
  const [heroCtaShown, setHeroCtaShown] = useState(false)
  useEffect(() => {
    const own = document.querySelector('[data-hero-cta]')
    if (!own) {
      setHeroCtaShown(false)
      return
    }
    const observer = new IntersectionObserver(([entry]) => setHeroCtaShown(entry.isIntersecting))
    observer.observe(own)
    return () => observer.disconnect()
  }, [page])

  if (page === 'contact' || page === 'notFound') return null
  const hidden = suppressed || heroCtaShown

  return (
    <div className={`${styles.bar} ${hidden ? styles.hidden : ''}`} aria-hidden={hidden} data-floating-cta>
      <button {...startButtonProps} type="button" tabIndex={hidden ? -1 : undefined} className={`${styles.button} ${startButtonClass}`} onClick={onStart}>
        Start a Project
      </button>
    </div>
  )
}
