import { useEffect, useRef, useState, type MouseEvent } from 'react'
import { showcaseImages } from '../data/projectImages'
import type { WorkSample } from '../data/workSamples'
import styles from './WorkPages.module.css'
import { PixelArrow } from './PixelArrow'

// The /work page on phones and touch screens: one project to a screen, swiped through
// vertically, newest first. Each has a "View project" link to its case study; tapping the
// cover slides in the project's images instead, to be swiped sideways.

const NAV_HEIGHT = 72

// The project last opened from here, so coming back lands on it again.
let returnTo: string | null = null

export function WorkPages({
  projects,
  nameOf,
  onNavigate,
}: {
  projects: WorkSample[]
  nameOf: (project: WorkSample) => string
  onNavigate: (path: string) => void
}) {
  const [viewing, setViewing] = useState<WorkSample | null>(null)
  const screenRefs = useRef<(HTMLElement | null)[]>([])
  const thumbRef = useRef<HTMLSpanElement>(null)
  const stripRef = useRef<HTMLDivElement>(null)
  const backRef = useRef<HTMLButtonElement>(null)
  const openerRef = useRef<HTMLElement | null>(null)
  const pending = useRef<string | null>(null) // case study to open once the viewer has closed
  const navigateRef = useRef(onNavigate)
  navigateRef.current = onNavigate

  // Swipes settle on one project at a time, only while this page is up.
  useEffect(() => {
    const root = document.documentElement
    root.dataset.workSnap = ''
    return () => { delete root.dataset.workSnap }
  }, [])

  useEffect(() => {
    if (!returnTo) return
    const index = projects.findIndex((p) => p.slug === returnTo)
    // Two frames: after the router has scrolled the new page to the top.
    let frame = requestAnimationFrame(() => {
      frame = requestAnimationFrame(() => {
        returnTo = null
        const screen = screenRefs.current[index]
        if (!screen?.offsetParent) return // this layout is hidden (desktop)
        let top = 0
        for (let el: HTMLElement | null = screen; el; el = el.offsetParent as HTMLElement | null) top += el.offsetTop
        window.scrollTo({ top: top - NAV_HEIGHT, behavior: 'instant' })
      })
    })
    return () => cancelAnimationFrame(frame)
  }, [projects])

  // The viewer has its own history entry, so the phone's back button closes it.
  useEffect(() => {
    const onPop = () => {
      setViewing(null)
      const slug = pending.current
      if (!slug) return
      pending.current = null
      setTimeout(() => navigateRef.current(`/work/${slug}`), 0)
    }
    window.addEventListener('popstate', onPop)
    return () => window.removeEventListener('popstate', onPop)
  }, [])

  const openViewer = (project: WorkSample) => (e: MouseEvent<HTMLButtonElement>) => {
    openerRef.current = e.currentTarget
    window.history.pushState({ workImages: project.slug }, '')
    setViewing(project)
  }

  const closeViewer = () => window.history.back()

  const syncProgress = () => {
    const strip = stripRef.current
    const thumb = thumbRef.current
    if (!strip || !thumb) return
    const limit = strip.scrollWidth - strip.clientWidth
    const size = strip.scrollWidth ? strip.clientWidth / strip.scrollWidth : 1
    thumb.style.width = `${size * 100}%`
    thumb.style.left = `${limit > 0 ? (strip.scrollLeft / limit) * (1 - size) * 100 : 0}%`
  }

  useEffect(() => {
    if (!viewing) return
    // On phones <html> is what scrolls, so lock it as well as <body>.
    document.body.style.overflow = document.documentElement.style.overflow = 'hidden'
    backRef.current?.focus({ preventScroll: true })
    syncProgress()
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') closeViewer()
    }
    window.addEventListener('keydown', onKey)
    return () => {
      document.body.style.overflow = document.documentElement.style.overflow = ''
      window.removeEventListener('keydown', onKey)
      openerRef.current?.focus({ preventScroll: true })
    }
  }, [viewing])

  return (
    <div className={styles.pages}>
      {projects.map((project, i) => {
        const name = nameOf(project)
        return (
          <section
            key={project.slug}
            ref={(el) => { screenRefs.current[i] = el }}
            className={styles.screen}
            aria-label={name}
          >
            <header className={styles.head}>
              <h2>{name}</h2>
              <p>{project.format} · {project.year}</p>
            </header>

            <button type="button" className={styles.media} onClick={openViewer(project)} aria-label={`See ${name} images`}>
              <img
                src={`/work-index/${project.slug}.webp`}
                alt={`${project.title} project cover`}
                width={808}
                height={632}
                loading="lazy"
                decoding="async"
              />
            </button>

            <div className={styles.foot}>
              <p>{project.description}</p>
              <a
                href={`/work/${project.slug}`}
                onClick={(e) => {
                  if (e.metaKey || e.ctrlKey || e.shiftKey) return // open in a new tab as usual
                  e.preventDefault()
                  returnTo = project.slug // coming back lands on this project again
                  onNavigate(`/work/${project.slug}`)
                }}
              >
                View project <span aria-hidden="true"><PixelArrow dir="right" size={18} /></span>
              </a>
            </div>
          </section>
        )
      })}

      {viewing && (
        <div className={styles.viewer} role="dialog" aria-modal="true" aria-label={`${nameOf(viewing)} images`}>
          <div className={styles.viewerBar}>
            <button ref={backRef} type="button" onClick={closeViewer}>
              <span aria-hidden="true"><PixelArrow dir="left" size={18} /></span> Work
            </button>
            <p>{nameOf(viewing)}</p>
          </div>

          <div ref={stripRef} className={styles.strip} onScroll={syncProgress} onLoadCapture={syncProgress}>
            {showcaseImages(viewing.slug).map((image, i) => (
              // A tall board scrolls up and down inside its own slide, at full width.
              <div key={image.src} className={styles.slide}>
                <img
                  src={image.src}
                  alt={`${nameOf(viewing)} image ${i + 1}`}
                  width={image.width}
                  height={image.height}
                  loading={i < 2 ? 'eager' : 'lazy'}
                  decoding="async"
                />
              </div>
            ))}
          </div>

          <div className={styles.track} aria-hidden="true">
            <span ref={thumbRef} />
          </div>

          <a
            className={styles.viewProject}
            href={`/work/${viewing.slug}`}
            onClick={(e) => {
              e.preventDefault()
              // Close the viewer first, so "back" from the case study is a single step.
              pending.current = returnTo = viewing.slug
              closeViewer()
            }}
          >
            View project <span aria-hidden="true"><PixelArrow dir="right" size={18} /></span>
          </a>
        </div>
      )}
    </div>
  )
}
