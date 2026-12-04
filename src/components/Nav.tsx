import { useEffect, useRef, useState, type MouseEvent } from 'react'
import { useScrollNav } from '../hooks/useScrollNav'
import { ThemeToggle } from './ThemeToggle'
import { NavProjectsMenu } from './NavProjectsMenu'
import { startButtonClass, startButtonProps } from './StartButton'
import styles from './Nav.module.css'

// The phone and tablet menu.
const DRAWER_LINKS: { label: string; path: string; page: string; section?: string }[] = [
  { label: 'Home', path: '/', page: 'home' },
  { label: 'Projects', path: '/work', page: 'work', section: 'Work' },
  { label: 'Render Gallery', path: '/renders', page: 'renders', section: 'Work' },
  { label: 'Journal', path: '/blog', page: 'blog' },
  { label: 'Contact', path: '/contact', page: 'contact' },
]

type NavProps = {
  page: 'home' | 'work' | 'renders' | 'contact'
  onNavigateHome: () => void
  onNavigateContact: () => void
  onNavigate: (path: string) => void
}

/** The studio's local time, like a clock on the office wall. Filled in after load. */
function LocalTime() {
  const [time, setTime] = useState('')
  useEffect(() => {
    const format = new Intl.DateTimeFormat('en-GB', { timeZone: 'Asia/Kolkata', hour: '2-digit', minute: '2-digit', second: '2-digit' })
    const tick = () => setTime(format.format(new Date()))
    tick()
    const timer = window.setInterval(tick, 1000)
    return () => window.clearInterval(timer)
  }, [])
  return (
    <span className={styles.clock}>
      Mumbai <span aria-hidden="true">·</span> <time>{time || '--:--:--'}</time>
    </span>
  )
}

export function Nav({ page, onNavigateHome, onNavigateContact, onNavigate }: NavProps) {
  useScrollNav('#nav', styles.scrolled)
  const progressRef = useRef<HTMLDivElement>(null)
  const [menuOpen, setMenuOpen] = useState(false)

  useEffect(() => {
    const bar = progressRef.current
    if (!bar) return
    const update = () => {
      const scrollTop = window.scrollY
      const docHeight = document.documentElement.scrollHeight - window.innerHeight
      bar.style.width = docHeight > 0 ? `${(scrollTop / docHeight) * 100}%` : '0%'
    }
    window.addEventListener('scroll', update, { passive: true })
    update()
    return () => window.removeEventListener('scroll', update)
  }, [])

  useEffect(() => {
    document.body.style.overflow = menuOpen ? 'hidden' : ''
    return () => { document.body.style.overflow = '' }
  }, [menuOpen])

  const close = () => setMenuOpen(false)
  // On the render gallery, phones and tablets keep the theme switch inside the menu.
  const onGallery = page === 'renders'

  const navigateHome = (event: MouseEvent<HTMLAnchorElement>) => {
    event.preventDefault()
    close()
    if (page === 'home') {
      const hero = document.querySelector('#hero')
      hero?.scrollIntoView({ behavior: 'smooth', block: 'center' })
      window.history.pushState(null, '', '#hero')
      return
    }
    onNavigateHome()
  }

  const navigateContact = (event: MouseEvent<HTMLAnchorElement>) => {
    event.preventDefault()
    close()
    onNavigateContact()
  }

  const navigateToSection = (event: MouseEvent<HTMLAnchorElement>, href: string) => {
    event.preventDefault()
    close()
    const section = document.querySelector(href)
    if (!section) return
    section.scrollIntoView({ behavior: 'smooth', block: 'center' })
    window.history.pushState(null, '', href)
  }

  return (
    <>
      <nav id="nav" className={`${styles.nav} ${menuOpen ? styles.navMenuOpen : ''} ${onGallery ? styles.onGallery : ''}`}>
        {/* Phones and tablets: the menu button takes the links' place on the left. */}
        <button
          className={`${styles.hamburger} ${menuOpen ? styles.hamburgerOpen : ''}`}
          onClick={() => setMenuOpen(o => !o)}
          aria-label="Toggle menu"
          aria-expanded={menuOpen}
        >
          <span /><span /><span />
        </button>

        <ul className={styles.links}>
          <li>
            <a href="/" data-flicker="" onClick={navigateHome}
              style={{ color: page === 'home' ? 'var(--noc-white)' : undefined }}>
              Home
            </a>
          </li>
          <li className={styles.linksItem}>
            <NavProjectsMenu page={page} onSelect={(path) => { close(); onNavigate(path) }} />
          </li>
          <li>
            <a
              href="/blog"
              data-flicker=""
              onClick={(e) => {
                if (e.metaKey || e.ctrlKey || e.shiftKey) return
                e.preventDefault()
                close()
                onNavigate('/blog')
              }}
              style={{ color: page === 'blog' ? 'var(--noc-white)' : undefined }}
            >
              Journal
            </a>
          </li>
          <li>
            <a href="/contact" data-flicker="" onClick={navigateContact}
              style={{ color: page === 'contact' ? 'var(--noc-white)' : undefined }}>
              Contact
            </a>
          </li>
        </ul>

        <div className={styles.brand}>
          <a href="/" className={styles.logo} onClick={navigateHome} aria-label="Nocturnal home">
            <span className={styles.wordmark} aria-hidden="true">NOCTURNAL</span>
          </a>
        </div>

        <div className={styles.right}>
          <LocalTime />
          <span className={styles.barToggle}>
            <ThemeToggle />
          </span>
          <a
            {...startButtonProps}
            href="/contact"
            className={`${styles.cta} ${styles.ctaDesktop} ${startButtonClass}`}
            onClick={navigateContact}
          >
            Start a Project
          </a>
        </div>

        <div className={styles.progressTrack}>
          <div ref={progressRef} className={styles.progressBar} />
        </div>
      </nav>

      <div
        className={`${styles.overlay} ${menuOpen ? styles.overlayOpen : ''}`}
        onClick={close}
        aria-hidden="true"
      />
      <div className={`${styles.drawer} ${menuOpen ? styles.drawerOpen : ''}`}>
        {onGallery && (
          <div className={styles.drawerToggle}>
            <ThemeToggle />
          </div>
        )}
        {/* One list of equal rows. The small tag shows which ones belong to "Work". */}
        <ul className={styles.drawerLinks}>
          {DRAWER_LINKS.map((item, i) => (
            <li key={item.path} className={styles.drawerItem} style={{ transitionDelay: menuOpen ? `${60 + i * 45}ms` : '0ms' }}>
              <a
                href={item.path}
                aria-current={item.page === page ? 'page' : undefined}
                onClick={(e) => {
                  if (item.page === 'home') return navigateHome(e)
                  e.preventDefault()
                  close()
                  onNavigate(item.path)
                }}
              >
                {item.label}
                {item.section && <span aria-hidden="true">{item.section}</span>}
              </a>
            </li>
          ))}
        </ul>
        <a {...startButtonProps} href="/contact" className={`${styles.drawerCta} ${startButtonClass}`} onClick={navigateContact}>
          Start a Project
        </a>
      </div>
    </>
  )
}
