import type { CSSProperties, MouseEvent } from 'react'
import type { Discipline } from '../data/disciplines'
import type { WorkSample } from '../data/workSamples'
import styles from './WorkGrid.module.css'

// The /work page as a grid: every project on one page of square tiles, in a fixed
// number of columns for the width, packed close, each with a one-line caption (name, year) and its
// type beneath. Nothing scrolls sideways. A tile opens the project.

export type WorkGroup = Discipline & { items: WorkSample[] }

type Props = {
  groups: WorkGroup[]
  nameOf: (project: WorkSample) => string
  coverOf: (project: WorkSample) => string
  pathOf: (project: WorkSample) => string
  onNavigate: (path: string) => void
}

export function WorkGrid({ groups, nameOf, coverOf, pathOf, onNavigate }: Props) {
  const open = (path: string) => (e: MouseEvent<HTMLAnchorElement>) => {
    if (e.metaKey || e.ctrlKey || e.shiftKey) return // open in a new tab as usual
    e.preventDefault()
    onNavigate(path)
  }

  // One run of tiles with no dividers (the switch above names them), newest first. Projects of the
  // same year keep their order: by discipline, then as the discipline lists them.
  const items = groups.flatMap((g) => g.items).sort((a, b) => Number(b.year) - Number(a.year))

  return (
    <div className={styles.grid}>
      <ul className={styles.cards}>
        {items.map((item, n) => (
          <li key={item.slug} style={{ '--i': Math.min(n, 8) } as CSSProperties}>
            <a href={pathOf(item)} className={styles.card} data-cursor-label="View" onClick={open(pathOf(item))}>
              <span className={styles.media}>
                <img src={coverOf(item)} alt={`${item.title} project cover`} width={808} height={632} loading="lazy" decoding="async" />
              </span>
              <span className={styles.meta}>
                <span className={styles.name}>{nameOf(item)}</span>
                <span className={styles.year}>{item.year}</span>
                <span className={styles.format}>{item.format}</span>
              </span>
            </a>
          </li>
        ))}
      </ul>
    </div>
  )
}
