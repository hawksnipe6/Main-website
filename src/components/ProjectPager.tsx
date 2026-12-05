import type { MouseEvent } from 'react'
import { WORK_SAMPLES } from '../data/workSamples'
import { PixelArrow } from './PixelArrow'
import styles from './ProjectPager.module.css'

// The end of every project page: the project before it and the one after, in the order
// of the work page (the last one leads round to the first). It takes its colours from the
// page it sits on (--ink, --paper, --line) and falls back to the site's own.

const LIST = WORK_SAMPLES.filter((work) => work.slug !== 'renderfolio')
const shortName = (title: string) => title.split(/ - | \| /)[0]

/** `flush`: the page already pads its content, so the pager adds no edge padding of its own. */
export function ProjectPager({ slug, onNavigate, flush = false }: { slug: string; onNavigate?: (path: string) => void; flush?: boolean }) {
  const at = LIST.findIndex((work) => work.slug === slug)
  if (at < 0 || LIST.length < 2) return null
  const prev = LIST[(at - 1 + LIST.length) % LIST.length]
  const next = LIST[(at + 1) % LIST.length]

  const go = (e: MouseEvent<HTMLAnchorElement>, path: string) => {
    if (e.metaKey || e.ctrlKey || e.shiftKey || !onNavigate) return
    e.preventDefault()
    onNavigate(path)
  }

  return (
    <div className={styles.end} data-flush={flush ? '' : undefined}>
      <a className={styles.build} href="/contact" onClick={(e) => go(e, '/contact')}>
        Want to build one like it?
        <PixelArrow dir="right" size={27} />
      </a>
      <nav className={styles.pager} aria-label="More projects">
        <a className={`${styles.link} ${styles.prev}`} href={`/work/${prev.slug}`} onClick={(e) => go(e, `/work/${prev.slug}`)} data-cursor-label="View">
          <span className={styles.label}>
            <PixelArrow dir="left" size={18} /> Previous
          </span>
          <strong className={styles.name}>{shortName(prev.title)}</strong>
          <span className={styles.meta}>
            {prev.category} · {prev.year}
          </span>
        </a>
        <a className={`${styles.link} ${styles.next}`} href={`/work/${next.slug}`} onClick={(e) => go(e, `/work/${next.slug}`)} data-cursor-label="View">
          <span className={styles.label}>
            Next <PixelArrow dir="right" size={18} />
          </span>
          <strong className={styles.name}>{shortName(next.title)}</strong>
          <span className={styles.meta}>
            {next.category} · {next.year}
          </span>
        </a>
      </nav>
    </div>
  )
}
