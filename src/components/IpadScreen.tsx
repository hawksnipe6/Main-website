import { WEBSITE_CASE_STUDIES } from '../data/websiteCaseStudies'
import { BrowserBar } from './BrowserBar'
import styles from './IpadScreen.module.css'

// Any project on a landscape iPad with a Safari bar, and nothing behind it.
// A website shows its own home page (from the top); anything else its cover.

export function IpadScreen({ slug, className = '', alt = '' }: { slug: string; className?: string; alt?: string }) {
  const site = WEBSITE_CASE_STUDIES[slug]
  return (
    <div className={`${styles.ipad} ${className}`}>
      <div className={styles.screen}>
        <BrowserBar address={site ? site.domain : `getnctrnl.com/work/${slug}`} />
        <div className={styles.view}>
          <img
            src={site ? site.hero.src : `/work-index/${slug}.webp`}
            alt={alt}
            width={site?.hero.width}
            height={site?.hero.height}
            data-site={site ? '' : undefined}
            loading="lazy"
            decoding="async"
          />
        </div>
      </div>
    </div>
  )
}
