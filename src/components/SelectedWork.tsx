import type { MouseEvent } from 'react'
import { WORK_SAMPLES } from '../data/workSamples'
import { IpadScreen } from './IpadScreen'
import styles from './SelectedWork.module.css'
import { PixelArrow } from './PixelArrow'

// The home page's proof: the newest projects, each shown on an iPad. A website
// shows its own home page, which scrolls when pointed at; any other project
// shows its cover.

const ITEMS = WORK_SAMPLES.filter((s) => s.slug !== 'renderfolio')
  .sort((a, b) => Number(b.year) - Number(a.year))
  .slice(0, 6)

const shortName = (title: string) => title.split(/ - | \| /)[0]

export function SelectedWork({ onNavigate }: { onNavigate: (path: string) => void }) {
  const open = (path: string) => (e: MouseEvent<HTMLAnchorElement>) => {
    if (e.metaKey || e.ctrlKey || e.shiftKey) return
    e.preventDefault()
    onNavigate(path)
  }

  return (
    <section id="selected-work" className={styles.section} aria-labelledby="selected-work-title">
      <div className="section-head">
        <p className="section-kicker">Selected work</p>
        <h2 id="selected-work-title" className="section-title reveal" data-glitch="">
          Recent projects, from the website a customer browses to the object they hold.
        </h2>
      </div>

      <ul className={styles.grid}>
        {ITEMS.map((item, i) => {
          return (
            <li key={item.slug} className="reveal" style={{ transitionDelay: `${(i % 2) * 90}ms` }}>
              <a href={`/work/${item.slug}`} className={styles.card} data-cursor-label="View" onClick={open(`/work/${item.slug}`)}>
                <IpadScreen slug={item.slug} className={styles.ipad} alt={`${shortName(item.title)} on an iPad`} />
                <div className={styles.meta}>
                  <span className={styles.index}>{String(i + 1).padStart(2, '0')}</span>
                  <span className={styles.name}>{shortName(item.title)}</span>
                  <span className={styles.format}>
                    {item.format} · {item.year}
                  </span>
                  <span className={styles.arrow} aria-hidden="true">
                    <PixelArrow dir="right" size={27} />
                  </span>
                </div>
              </a>
            </li>
          )
        })}
      </ul>

      <a href="/work" className={styles.all} onClick={open('/work')}>
        All work <span aria-hidden="true"><PixelArrow dir="right" size={18} /></span>
      </a>
    </section>
  )
}
