import { useEffect, useId, useRef, useState } from 'react'
import styles from './CalBooking.module.css'

// The strategy call, booked on cal.com. Their official inline embed loads only
// when the booker nears the screen and sizes itself to its content. Before that
// (and without scripts) a plain link opens the same booking page.

export const CAL_LINK = 'nocturnal-ho0mx3/30min'
export const CAL_URL = `https://cal.com/${CAL_LINK}`

type CalFn = ((...args: unknown[]) => void) & { ns: Record<string, (...args: unknown[]) => void>; loaded?: boolean; q?: unknown[] }

declare global {
  interface Window {
    Cal?: CalFn
  }
}

/** cal.com's own loader, as published in their embed snippet. */
function loadCal() {
  if (window.Cal) return window.Cal
  const queue = (api: { q: unknown[] }, args: unknown) => api.q.push(args)
  const cal = function (this: unknown, ...args: unknown[]) {
    const self = window.Cal as CalFn & { q: unknown[] }
    if (!self.loaded) {
      self.ns = {}
      self.q = self.q || []
      document.head.appendChild(document.createElement('script')).src = 'https://app.cal.com/embed/embed.js'
      self.loaded = true
    }
    if (args[0] === 'init') {
      const api = function (...a: unknown[]) {
        queue(api as unknown as { q: unknown[] }, a)
      } as unknown as ((...a: unknown[]) => void) & { q: unknown[] }
      const namespace = args[1]
      api.q = api.q || []
      if (typeof namespace === 'string') {
        self.ns[namespace] = self.ns[namespace] || api
        queue(self.ns[namespace] as unknown as { q: unknown[] }, args)
        queue(self, ['initNamespace', namespace])
      } else queue(self, args)
      return
    }
    queue(self, args)
  } as CalFn
  window.Cal = cal
  return cal
}

export function CalBooking({ compact = false }: { compact?: boolean }) {
  const holder = useRef<HTMLDivElement>(null)
  const raw = useId()
  const namespace = `noc${raw.replace(/[^a-zA-Z0-9]/g, '')}`
  const [started, setStarted] = useState(false)

  useEffect(() => {
    const el = holder.current
    if (!el) return
    const start = () => {
      if (started) return
      setStarted(true)
      const theme = document.documentElement.dataset.theme === 'dark' ? 'dark' : 'light'
      const Cal = loadCal()
      Cal('init', namespace, { origin: 'https://cal.com' })
      Cal.ns[namespace]('inline', {
        elementOrSelector: `#${namespace}`,
        calLink: CAL_LINK,
        config: { layout: 'month_view', theme },
      })
      Cal.ns[namespace]('ui', {
        theme,
        hideEventTypeDetails: false,
        layout: 'month_view',
        cssVarsPerTheme: {
          light: { 'cal-brand': '#0D0D0D' },
          dark: { 'cal-brand': '#F5F4F0' },
        },
      })
    }
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return
        observer.disconnect()
        start()
      },
      { rootMargin: '600px 0px' }
    )
    observer.observe(el)
    return () => observer.disconnect()
    // Starts once; cal.com keeps its own state after that.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [namespace])

  return (
    <div className={`${styles.wrap} ${compact ? styles.compact : ''}`}>
      <div ref={holder} id={namespace} className={styles.cal} data-started={started ? '' : undefined} />
      <p className={styles.fallback}>
        Prefer a bigger view?{' '}
        <a href={CAL_URL} target="_blank" rel="noreferrer">
          Open the calendar in a new window
        </a>
      </p>
    </div>
  )
}
