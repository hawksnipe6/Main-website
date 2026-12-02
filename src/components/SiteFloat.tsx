import { useEffect, useState } from 'react'
import type { Shot } from '../data/websiteCaseStudies'
import { PixelArrow } from './PixelArrow'
import styles from './SiteFloat.module.css'

// A small card in the bottom right of a website case study, just above the
// back-to-top button: the live home page in a browser frame, one click from the
// real website. It shows once the hero has scrolled away and steps aside when the
// "Next website" banner or the footer comes into view. On phones it is a pill.

export function SiteFloat({ url, domain, shot }: { url: string; domain: string; shot: Shot }) {
  const [past, setPast] = useState(false)
  const [blocked, setBlocked] = useState(false)

  useEffect(() => {
    let raf = 0
    const read = () => {
      raf = 0
      setPast(window.scrollY > window.innerHeight * 1.1)
    }
    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(read)
    }
    read()
    window.addEventListener('scroll', onScroll, { passive: true })

    // Anything that should have the corner to itself.
    const seen = new Set<Element>()
    const observer = new IntersectionObserver((entries) => {
      for (const entry of entries) {
        if (entry.isIntersecting) seen.add(entry.target)
        else seen.delete(entry.target)
      }
      setBlocked(seen.size > 0)
    })
    const watch = () => document.querySelectorAll('footer, [data-float-stop]').forEach((el) => observer.observe(el))
    watch()
    const late = window.setTimeout(watch, 1200)

    return () => {
      cancelAnimationFrame(raf)
      window.clearTimeout(late)
      window.removeEventListener('scroll', onScroll)
      observer.disconnect()
    }
  }, [])

  const shown = past && !blocked

  return (
    <a
      className={styles.float}
      data-shown={shown ? '' : undefined}
      href={url}
      target="_blank"
      rel="noreferrer"
      data-cursor-label="Visit website"
      aria-label={`Visit ${domain} (opens in a new tab)`}
      aria-hidden={!shown}
      tabIndex={shown ? 0 : -1}
    >
      <span className={styles.bar} aria-hidden="true">
        <i />
        <i />
        <i />
        <span>{domain}</span>
      </span>
      <span className={styles.screen} aria-hidden="true">
        <img src={shot.src} alt="" width={shot.width} height={shot.height} loading="lazy" decoding="async" />
      </span>
      <span className={styles.caption}>
        <span>Visit {domain}</span>
        <PixelArrow dir="up-right" size={9} />
      </span>
    </a>
  )
}
