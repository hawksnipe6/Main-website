import { useEffect, useState, type MouseEvent } from 'react'
import { DISCIPLINES, type DisciplineId } from '../data/disciplines'
import { WORK_SAMPLES, type WorkSample } from '../data/workSamples'
import { WorkPages } from './WorkPages'
import { WorkGrid, type WorkGroup } from './WorkGrid'
import { IpadScreen } from './IpadScreen'
import { PixelArrow } from './PixelArrow'
import styles from './WorkIndex.module.css'

// The /work page, in two views, over the same four disciplines the home page names.
//
// List (the default). Desktop: the projects of one discipline as large numbered rows, set like the
// menu; a preview of the project floats beside the row being pointed at, and a click opens it.
// Phones and touch screens: see WorkPages, one project to a screen.
// Grid. Every project as a tile, newest first, with nothing that scrolls sideways.
//
// A switch narrows either view to one discipline: the list to one at a time, the grid to one or all.
// The view and the discipline you left are kept while you move around the site, so coming back from
// a project lands where you were.
//
// Covers come from public/work-index (see scripts/make-work-images.mjs).

// Newest first; projects from the same year keep their order in the data.
const ITEMS = WORK_SAMPLES.filter((s) => s.slug !== 'renderfolio').sort((a, b) => Number(b.year) - Number(a.year))

const BY_SLUG = Object.fromEntries(WORK_SAMPLES.map((s) => [s.slug, s]))
const GROUPS: WorkGroup[] = DISCIPLINES.map((d) => ({ ...d, items: d.slugs.map((slug) => BY_SLUG[slug]).filter(Boolean) })).filter((g) => g.items.length > 0)

const PEEK_WIDTH = 320
const PEEK_HEIGHT = Math.round(PEEK_WIDTH / 1.43) // an iPad, landscape

const shortName = (title: string) => title.split(/ - | \| /)[0]
// The render studies are a gallery of their own, not a case study.
const pathOf = (project: WorkSample) => (project.slug === 'renderfolio' ? '/renders' : `/work/${project.slug}`)
const coverOf = (project: WorkSample) => (project.slug === 'renderfolio' ? project.image : `/work-index/${project.slug}.webp`)

type View = 'list' | 'grid'
type Filter = 'all' | DisciplineId
// Each view keeps the discipline it was left on. The list opens on one discipline, so it is short;
// "All" is there in both views.
let lastView: View = 'list'
let lastFilters: Record<View, Filter> = { list: GROUPS[0].id, grid: 'all' }

function ViewIcon({ view }: { view: View }) {
  return (
    <svg width="14" height="14" viewBox="0 0 14 14" fill="none" stroke="currentColor" strokeWidth="1.4" aria-hidden="true">
      {view === 'list' ? (
        <path d="M1 3h12M1 7h12M1 11h12" />
      ) : (
        <>
          <rect x="1.7" y="1.7" width="4.1" height="4.1" />
          <rect x="8.2" y="1.7" width="4.1" height="4.1" />
          <rect x="1.7" y="8.2" width="4.1" height="4.1" />
          <rect x="8.2" y="8.2" width="4.1" height="4.1" />
        </>
      )}
    </svg>
  )
}

export function WorkIndex({ onNavigate }: { onNavigate: (path: string) => void }) {
  const [view, setView] = useState<View>(lastView)
  const [filters, setFilters] = useState(lastFilters)
  const [peek, setPeek] = useState({ slug: ITEMS[0].slug, x: 0, y: 0, show: false })

  const filter = filters[view]
  const pickView = (next: View) => setView((lastView = next))
  const pickFilter = (next: Filter) => setFilters((f) => (lastFilters = { ...f, [view]: next }))
  const groups = filter === 'all' ? GROUPS : GROUPS.filter((g) => g.id === filter)
  // The list is one run of rows, numbered through; "All" puts the disciplines together, newest first.
  const rows = groups.flatMap((g) => g.items).sort((a, b) => Number(b.year) - Number(a.year))
  const choices: { id: Filter; label: string }[] = [
    { id: 'all' as const, label: 'All' },
    ...GROUPS.map((g) => ({ id: g.id, label: g.short })),
  ]

  // The floating preview would drift away from its row once the page moves.
  useEffect(() => {
    const hide = () => setPeek((p) => (p.show ? { ...p, show: false } : p))
    window.addEventListener('scroll', hide, { passive: true })
    return () => window.removeEventListener('scroll', hide)
  }, [])

  const showPeek = (e: MouseEvent<HTMLAnchorElement>, slug: string) => {
    const row = e.currentTarget.getBoundingClientRect()
    const y = Math.min(Math.max(row.top + row.height / 2 - PEEK_HEIGHT / 2, 84), window.innerHeight - PEEK_HEIGHT - 16)
    // In the open middle of the row, between the name and the type and year, so it covers neither.
    // The render studies have no iPad-sized cover to preview.
    setPeek({ slug, x: row.right - PEEK_WIDTH - 360 - 16, y, show: slug !== 'renderfolio' })
  }

  const hidePeek = () => setPeek((p) => ({ ...p, show: false }))

  const linkTo = (path: string) => ({
    href: path,
    onClick: (e: MouseEvent<HTMLAnchorElement>) => {
      if (e.metaKey || e.ctrlKey || e.shiftKey) return // open in a new tab as usual
      e.preventDefault()
      onNavigate(path)
    },
  })

  return (
    <main className={`${styles.page} routeEnter`}>
      <h1 className="sr-only">Work — Nocturnal industrial design, UI/UX, and CGI work</h1>

      <div className={styles.inner}>
        <div className={styles.toolbar} data-view={view}>
          <div className={`${styles.switch} ${styles.cats}`} role="group" aria-label="Show work from">
            {choices.map((c) => (
              <button key={c.id} type="button" className={styles.option} aria-pressed={filter === c.id} onClick={() => pickFilter(c.id)}>
                {c.label}
              </button>
            ))}
          </div>

          <div className={styles.switch} role="group" aria-label="View">
            {(['list', 'grid'] as const).map((mode) => (
              <button key={mode} type="button" className={styles.option} aria-pressed={view === mode} onClick={() => pickView(mode)}>
                <ViewIcon view={mode} />
                {mode === 'list' ? 'List' : 'Grid'}
              </button>
            ))}
          </div>
        </div>

        {view === 'grid' && (
          <div className={styles.swap} key="grid">
            <WorkGrid groups={groups} nameOf={(project) => shortName(project.title)} coverOf={coverOf} pathOf={pathOf} onNavigate={onNavigate} />
          </div>
        )}

        {view === 'list' && (
          <div className={`${styles.layout} ${styles.swap}`} key="list">
            <nav className={styles.index} aria-label="Projects" onMouseLeave={hidePeek}>
              <ul>
                {rows.map((item, i) => (
                  <li key={item.slug}>
                    <a {...linkTo(pathOf(item))} className={styles.row} onMouseEnter={(e) => showPeek(e, item.slug)}>
                      <span className={styles.rowNum} aria-hidden="true">
                        {String(i + 1).padStart(2, '0')}
                      </span>
                      <span className={styles.rowName}>{shortName(item.title)}</span>
                      <span className={styles.rowType}>{item.format}</span>
                      <span className={styles.rowYear}>{item.year}</span>
                      <span className={styles.rowArrow} aria-hidden="true">
                        <PixelArrow dir="right" size={16} />
                      </span>
                    </a>
                  </li>
                ))}
              </ul>
            </nav>
          </div>
        )}
      </div>

      {view === 'list' && <WorkPages projects={ITEMS} nameOf={(project) => shortName(project.title)} onNavigate={onNavigate} />}

      <div
        className={styles.peek}
        data-show={peek.show || undefined}
        style={{ transform: `translate3d(${peek.x}px, ${peek.y}px, 0)` }}
        aria-hidden="true"
      >
        <IpadScreen key={peek.slug} slug={peek.slug} />
      </div>
    </main>
  )
}
