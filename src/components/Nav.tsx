import { useEffect, useRef, useState, type MouseEvent } from 'react'
import { CAL_URL } from './CalBooking'
import { useScrollNav } from '../hooks/useScrollNav'
import { ThemeToggle } from './ThemeToggle'
import { startButtonClass, startButtonProps } from './StartButton'
import { SOCIAL_LINKS } from './Footer'
import { PixelArrow } from './PixelArrow'
import styles from './Nav.module.css'

// The bar is a menu button and the studio's name; everything else is in the menu that opens from the left.
const DRAWER_LINKS: { label: string; path: string; page: string; external?: boolean }[] = [
  { label: 'Home', path: '/', page: 'home' },
  { label: 'Projects', path: '/work', page: 'work' },
  { label: 'Render Gallery', path: '/renders', page: 'renders' },
  { label: 'Journal', path: '/blog', page: 'blog' },
  { label: 'Contact', path: '/contact', page: 'contact' },
  // Not a page of this site: opens the studio founder's own site in a new tab.
  { label: 'About', path: 'https://abeer.getnctrnl.com', page: 'about', external: true },
]

const STUDIO_MAIL = 'work@getnctrnl.com'

type NavProps = {
  page: string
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

  useEffect(() => {
    if (!menuOpen) return
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') setMenuOpen(false) }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [menuOpen])

  const close = () => setMenuOpen(false)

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

  return (
    <>
      <nav id="nav" className={`${styles.nav} ${menuOpen ? styles.navMenuOpen : ''}`}>
        <button
          className={`${styles.hamburger} ${menuOpen ? styles.hamburgerOpen : ''}`}
          onClick={() => setMenuOpen(o => !o)}
          aria-label="Toggle menu"
          aria-expanded={menuOpen}
          aria-controls="nav-drawer"
        >
          <span /><span /><span />
        </button>

        <div className={styles.brand}>
          <a href="/" className={styles.logo} onClick={navigateHome} aria-label="Nocturnal home">
            <span className={styles.wordmark} aria-hidden="true">NOCTURNAL</span>
          </a>
        </div>

        <div className={styles.right}>
          <LocalTime />
          <ThemeToggle />
          <a className={styles.call} href={CAL_URL} target="_blank" rel="noopener noreferrer">
            <span className="live-dot" aria-hidden="true" />
            Schedule a Call
          </a>
          <a
            {...startButtonProps}
            href="/contact"
            className={`${styles.cta} ${startButtonClass}`}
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
      <div id="nav-drawer" className={`${styles.drawer} ${menuOpen ? styles.drawerOpen : ''}`} {...({ inert: menuOpen ? undefined : '' } as object)}>
        {/* The pages, large and numbered, one to a row; the arrow shows where a row leads. */}
        <ul className={styles.drawerLinks}>
          {DRAWER_LINKS.map((item, i) => (
            <li key={item.path} className={styles.drawerItem} style={{ transitionDelay: menuOpen ? `${60 + i * 45}ms` : '0ms' }}>
              <a
                href={item.path}
                aria-current={item.page === page ? 'page' : undefined}
                {...(item.external ? { target: '_blank', rel: 'noopener noreferrer' } : {})}
                onClick={(e) => {
                  if (item.external) return close()
                  if (item.page === 'home') return navigateHome(e)
                  e.preventDefault()
                  close()
                  onNavigate(item.path)
                }}
              >
                <span className={styles.drawerNum} aria-hidden="true">{String(i + 1).padStart(2, '0')}</span>
                <span className={styles.drawerLabel}>{item.label}</span>
                <span className={styles.drawerGo} aria-hidden="true">
                  <PixelArrow dir={item.external ? 'up-right' : 'right'} size={16} />
                </span>
              </a>
            </li>
          ))}
        </ul>

        {/* Below the pages: who and where the studio is, how to follow it, and the two ways to begin. */}
        <div className={styles.drawerBottom} style={{ transitionDelay: menuOpen ? `${60 + DRAWER_LINKS.length * 45}ms` : '0ms' }}>
          <div className={styles.drawerInfo}>
            <div>
              <h2>Studio</h2>
              <a href={`mailto:${STUDIO_MAIL}`}>{STUDIO_MAIL}</a>
              <LocalTime />
            </div>
            <div>
              <h2>Follow</h2>
              {SOCIAL_LINKS.map((s) => (
                <a key={s.label} href={s.href} target="_blank" rel="noopener noreferrer">
                  {s.label}
                </a>
              ))}
            </div>
          </div>
          <div className={styles.drawerFoot}>
            <a className={styles.drawerCall} href={CAL_URL} target="_blank" rel="noopener noreferrer" onClick={close}>
              <span className="live-dot" aria-hidden="true" />
              Schedule a Call
            </a>
            <a {...startButtonProps} href="/contact" className={`${styles.drawerCta} ${startButtonClass}`} onClick={navigateContact}>
              Start a Project
            </a>
          </div>
        </div>
      </div>
    </>
  )
}
