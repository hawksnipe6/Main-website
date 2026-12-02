import type { ReactNode } from 'react'
import styles from './BrowserBar.module.css'

// Safari's top bar on an iPad, drawn with simple line icons. Sizes are in units
// of the iPad's width (the iPad must be an inline-size container).

const Icon = ({ children }: { children: ReactNode }) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">
    {children}
  </svg>
)

export function BrowserBar({ address, children }: { address: ReactNode; children?: ReactNode }) {
  return (
    <div className={styles.bar} aria-hidden="true">
      <span className={styles.side}>
        <Icon>
          <rect x="3" y="5" width="18" height="14" rx="3" />
          <path d="M9 5v14" />
        </Icon>
        <Icon>
          <path d="M15 5l-7 7 7 7" />
        </Icon>
        <span className={styles.off}>
          <Icon>
            <path d="M9 5l7 7-7 7" />
          </Icon>
        </span>
      </span>

      <span className={styles.field}>
        <span className={styles.aa}>
          a<b>A</b>
        </span>
        <span className={styles.url}>
          <Icon>
            <rect x="6" y="11" width="12" height="9" rx="2" />
            <path d="M8.5 11V8a3.5 3.5 0 0 1 7 0v3" />
          </Icon>
          <span>{address}</span>
        </span>
        <Icon>
          <path d="M19 12a7 7 0 1 1-2.05-4.95" />
          <path d="M19 5v4h-4" />
        </Icon>
      </span>

      <span className={`${styles.side} ${styles.end}`}>
        <Icon>
          <path d="M12 15V4M8 8l4-4 4 4" />
          <path d="M6 11v8a1 1 0 0 0 1 1h10a1 1 0 0 0 1-1v-8" />
        </Icon>
        <Icon>
          <path d="M12 5v14M5 12h14" />
        </Icon>
        <Icon>
          <rect x="4" y="8" width="12" height="12" rx="2.5" />
          <path d="M8 4h9.5A2.5 2.5 0 0 1 20 6.5V16" />
        </Icon>
      </span>
      {children}
    </div>
  )
}
