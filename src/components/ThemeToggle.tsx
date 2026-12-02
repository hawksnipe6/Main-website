import { useState, useEffect } from 'react'
import styles from './ThemeToggle.module.css'

const STORAGE_KEY = 'noc-theme'

// Read the theme already applied by the pre-paint script in index.html so the
// toggle's initial UI state matches what's on screen (no flash, no mismatch).
function getInitialDark(): boolean {
  if (typeof document !== 'undefined') {
    const current = document.documentElement.getAttribute('data-theme')
    if (current === 'dark') return true
    if (current === 'light') return false
  }
  if (typeof localStorage !== 'undefined') {
    const stored = localStorage.getItem(STORAGE_KEY)
    if (stored === 'dark') return true
  }
  return false // light is the default experience
}

const Sun = ({ className }: { className?: string }) => (
  <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
    <circle cx="12" cy="12" r="4" />
    <path d="M12 2.5v2.2M12 19.3v2.2M2.5 12h2.2M19.3 12h2.2M5.3 5.3l1.6 1.6M17.1 17.1l1.6 1.6M5.3 18.7l1.6-1.6M17.1 6.9l1.6-1.6" />
  </svg>
)

const Moon = ({ className }: { className?: string }) => (
  <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M20.5 14.2A8.5 8.5 0 0 1 9.8 3.5a8.5 8.5 0 1 0 10.7 10.7Z" />
  </svg>
)

export function ThemeToggle() {
  const [dark, setDark] = useState(getInitialDark)

  // There can be two switches (top bar and phone menu), so each follows the theme
  // that is actually applied.
  useEffect(() => {
    const root = document.documentElement
    const observer = new MutationObserver(() => setDark(root.getAttribute('data-theme') === 'dark'))
    observer.observe(root, { attributes: true, attributeFilter: ['data-theme'] })
    return () => observer.disconnect()
  }, [])

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', dark ? 'dark' : 'light')
    // The browser's own chrome (the address bar on phones) follows the theme too.
    document.querySelector('meta[name="theme-color"]')?.setAttribute('content', dark ? '#0D0D0D' : '#F5F4F0')
    try {
      localStorage.setItem(STORAGE_KEY, dark ? 'dark' : 'light')
    } catch {
      /* localStorage unavailable (private mode) — theme still applies for the session */
    }
  }, [dark])

  return (
    <button
      className={`${styles.toggle} ${dark ? styles.dark : styles.light}`}
      onClick={() => setDark((d) => !d)}
      aria-label={dark ? 'Switch to light theme' : 'Switch to dark theme'}
      aria-pressed={dark}
      // getInitialDark() reads the real DOM/localStorage theme — correct, but
      // by design it can legitimately differ from the server's render (which
      // has neither). That's the standard React theme-toggle hydration case;
      // suppress the warning rather than force a match that would fight the
      // pre-paint script for returning dark-mode visitors.
      suppressHydrationWarning
    >
      {/* Both modes sit on the track; the knob covers the one in use and carries its icon. */}
      <Sun className={`${styles.mode} ${styles.sun}`} />
      <Moon className={`${styles.mode} ${styles.moon}`} />
      <span className={styles.knob}>
        <Sun className={styles.sunIcon} />
        <Moon className={styles.moonIcon} />
      </span>
    </button>
  )
}
