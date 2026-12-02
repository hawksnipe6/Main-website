import { useEffect, useState, type MouseEvent } from 'react'
import { WORK_SAMPLES } from '../data/workSamples'
import { showcaseImages } from '../data/projectImages'
import { FeaturedProject } from './FeaturedProject'
import { WorkPages } from './WorkPages'
import { IpadScreen } from './IpadScreen'
import styles from './WorkIndex.module.css'

// The /work page, laid out like an editorial spread.
// Desktop: a small index of every project on the left; on the right, the most recent
// project with its images as a sideways gallery. The index marks that project,
// previews the others when pointed at, and opens whichever is clicked.
// Phones and touch screens: see WorkPages, one project to a screen.
//
// Covers come from public/work-index (see scripts/make-work-images.mjs).

// Newest first; projects from the same year keep their order in the data,
// so the first entry of the newest year is the one featured.
const ITEMS = WORK_SAMPLES.filter((s) => s.slug !== 'renderfolio').sort((a, b) => Number(b.year) - Number(a.year))
const LATEST = ITEMS[0]
const LATEST_IMAGES = showcaseImages(LATEST.slug)

const PEEK_WIDTH = 320
const PEEK_HEIGHT = Math.round(PEEK_WIDTH / 1.43) // an iPad, landscape

const shortName = (title: string) => title.split(/ - | \| /)[0]

export function WorkIndex({ onNavigate }: { onNavigate: (path: string) => void }) {
  const [peek, setPeek] = useState({ index: 1, x: 0, y: 0, show: false })

  // The floating preview would drift away from its row once the page moves.
  useEffect(() => {
    const hide = () => setPeek((p) => (p.show ? { ...p, show: false } : p))
    window.addEventListener('scroll', hide, { passive: true })
    return () => window.removeEventListener('scroll', hide)
  }, [])

  const showPeek = (e: MouseEvent<HTMLAnchorElement>, index: number) => {
    const row = e.currentTarget.getBoundingClientRect()
    const y = Math.min(Math.max(row.top + row.height / 2 - PEEK_HEIGHT / 2, 84), window.innerHeight - PEEK_HEIGHT - 16)
    // Beside the list, so it never covers the names. The featured project is already on show.
    setPeek({ index, x: row.right + 20, y, show: index !== 0 })
  }

  const hidePeek = () => setPeek((p) => ({ ...p, show: false }))

  const linkTo = (slug: string) => ({
    href: `/work/${slug}`,
    onClick: (e: MouseEvent<HTMLAnchorElement>) => {
      if (e.metaKey || e.ctrlKey || e.shiftKey) return // open in a new tab as usual
      e.preventDefault()
      onNavigate(`/work/${slug}`)
    },
  })

  return (
    <main className={`${styles.page} routeEnter`}>
      <h1 className="sr-only">Work — Nocturnal industrial design, UI/UX, and CGI work</h1>

      <div className={styles.layout}>
        <nav className={styles.index} aria-label="All projects" onMouseLeave={hidePeek}>
          <ul>
            {ITEMS.map((item, i) => (
              <li key={item.slug}>
                <a
                  {...linkTo(item.slug)}
                  className={styles.row}
                  aria-current={i === 0 ? 'true' : undefined}
                  onMouseEnter={(e) => showPeek(e, i)}
                >
                  <span className={styles.rowName}>{shortName(item.title)}</span>
                  <span className={styles.rowType}>{item.format}</span>
                  <span className={styles.rowYear}>{item.year}</span>
                </a>
              </li>
            ))}
          </ul>
        </nav>

        <div className={styles.featured}>
          <FeaturedProject project={LATEST} name={shortName(LATEST.title)} images={LATEST_IMAGES} link={linkTo(LATEST.slug)} />
        </div>
      </div>

      <WorkPages projects={ITEMS} nameOf={(project) => shortName(project.title)} onNavigate={onNavigate} />

      <div
        className={styles.peek}
        data-show={peek.show || undefined}
        style={{ transform: `translate3d(${peek.x}px, ${peek.y}px, 0)` }}
        aria-hidden="true"
      >
        <IpadScreen key={ITEMS[peek.index].slug} slug={ITEMS[peek.index].slug} />
      </div>
    </main>
  )
}
