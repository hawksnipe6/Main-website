import { useEffect, useMemo, useRef, useState } from 'react'
import type { PreviewTab } from '../../data/productCaseStudies'
import styles from './AppPreview.module.css'

// The real screens of a desktop app in a window you can click through: tabs pick a part of
// the app, numbered steps walk through its screens, and the screen changes with the app's own
// 0.4s fade. The screens already carry the app's title bar, so the frame adds nothing to them.
// Every screen of every tab is in the page (stacked, only one visible), so it reads fine
// without scripts, and a change of tab fades the same way a change of step does.

export function AppPreview({ tabs }: { tabs: PreviewTab[] }) {
  const screens = useMemo(() => tabs.flatMap((tab, t) => tab.steps.map((step) => ({ ...step, tab: t }))), [tabs])
  const firstOf = useMemo(() => tabs.map((_, t) => screens.findIndex((s) => s.tab === t)), [tabs, screens])
  const [index, setIndex] = useState(0)
  const images = useRef<(HTMLImageElement | null)[]>([])
  const tabIndex = screens[index].tab
  const tab = tabs[tabIndex]
  const first = firstOf[tabIndex]

  // Decode every screen up front, so a fade never waits on one.
  useEffect(() => {
    images.current.forEach((img) => img?.decode?.().catch(() => {}))
  }, [])

  return (
    // data-float-stop: the floating "Visit" card steps aside while the window is on screen.
    <div className={styles.preview} data-float-stop="">
      <div className={styles.tabs} role="tablist" aria-label="Parts of the app">
        {tabs.map((t, i) => (
          <button
            key={t.id}
            type="button"
            role="tab"
            id={`app-tab-${t.id}`}
            aria-selected={i === tabIndex}
            aria-controls="app-window"
            className={styles.tab}
            onClick={() => setIndex(firstOf[i])}
          >
            {t.label}
          </button>
        ))}
      </div>

      <div className={styles.scroller}>
        <div className={styles.window} id="app-window" role="tabpanel" aria-labelledby={`app-tab-${tab.id}`}>
          {screens.map((s, i) => (
            <img
              key={`${s.tab}-${s.src}`}
              ref={(el) => {
                images.current[i] = el
              }}
              className={styles.screen}
              data-active={i === index ? '' : undefined}
              src={s.src}
              width={1612}
              height={907}
              alt={s.alt}
              aria-hidden={i !== index}
              decoding="async"
            />
          ))}
        </div>
      </div>

      <div className={styles.bar}>
        <div className={styles.captions} aria-live="polite">
          {screens.map((s, i) => (
            <p key={`${s.tab}-${s.src}`} className={styles.caption} data-on={i === index ? '' : undefined} aria-hidden={i !== index}>
              {s.caption}
            </p>
          ))}
        </div>
        <div className={styles.steps} role="group" aria-label={`${tab.label} steps`}>
          {tab.steps.map((s, i) => (
            <button
              key={s.src}
              type="button"
              className={styles.step}
              aria-label={`Step ${i + 1} of ${tab.steps.length}`}
              aria-current={first + i === index ? 'step' : undefined}
              onClick={() => setIndex(first + i)}
            >
              {i + 1}
            </button>
          ))}
        </div>
      </div>
    </div>
  )
}
