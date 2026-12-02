import type { MouseEvent } from 'react'
import { GridCanvas } from './GridCanvas'
import { PixelArrow } from './PixelArrow'
import styles from './NotFoundPage.module.css'

// The 404: what happened in one line, the way home, and the pages people most
// likely wanted instead.

const PLACES = [
  { path: '/work', name: 'Work', note: 'Every project, from silver pens to e-commerce stores.' },
  { path: '/blog', name: 'Journal', note: 'Notes on designing websites and products that sell.' },
  { path: '/contact', name: 'Contact', note: 'Book a free 30-minute call or send a short brief.' },
]

export function NotFoundPage({ onNavigate }: { onNavigate: (path: string) => void }) {
  const go = (e: MouseEvent<HTMLAnchorElement>, path: string) => {
    if (e.metaKey || e.ctrlKey || e.shiftKey) return
    e.preventDefault()
    onNavigate(path)
  }

  return (
    <main className={`${styles.page} routeEnter`}>
      <div className={styles.canvasWrap} aria-hidden="true">
        <GridCanvas />
      </div>

      <div className={styles.inner}>
        <div className={styles.top}>
          <p className={styles.code} aria-hidden="true" data-glitch="">
            404
          </p>
          <div className={styles.message}>
            <p className={styles.kicker}>Error 404 · Page not found</p>
            <h1 className={styles.title} data-glitch="">
              This page doesn’t exist.
            </h1>
            <p className={styles.body}>
              The link may be broken, or the page has moved. Nothing is lost: everything on the site is one click away.
            </p>
            <a href="/" className={styles.home} onClick={(e) => go(e, '/')}>
              Back to home <PixelArrow dir="right" size={18} />
            </a>
          </div>
        </div>

        <nav className={styles.places} aria-label="Try one of these">
          <p className={styles.placesLabel}>Try one of these</p>
          <ul>
            {PLACES.map((place) => (
              <li key={place.path}>
                <a href={place.path} onClick={(e) => go(e, place.path)}>
                  <strong>{place.name}</strong>
                  <span>{place.note}</span>
                  <PixelArrow dir="right" size={18} />
                </a>
              </li>
            ))}
          </ul>
        </nav>
      </div>
    </main>
  )
}
