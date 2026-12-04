import styles from './ComingSoon.module.css'

// A teaser for the next project. It shows in both themes but always as a dark environment,
// so it reads as a dark band on the light site. The only motion is the glow behind the words
// lifting when they are hovered; there is no reveal and no link. The project has no name
// yet, so the page does not give one: just the two words, the object, and one line.

export function ComingSoon() {
  return (
    <section className={styles.soon} aria-labelledby="coming-soon-title" data-cursor="light">
      <h2 id="coming-soon-title" className="sr-only">
        Coming soon
      </h2>

      <div className={styles.stage}>
        <span className={styles.word} data-side="left" data-text="Coming" aria-hidden="true">
          Coming
        </span>
        <img
          className={styles.pen}
          src="/coming-soon-pen.webp"
          width={300}
          height={1703}
          alt="A tall dark object with a gold diamond pattern running down its edges, lit from one side."
          loading="lazy"
          decoding="async"
        />
        <span className={styles.word} data-side="right" data-text="Soon" aria-hidden="true">
          Soon
        </span>
      </div>

      <p className={styles.caption}>Inspired by the Sikandarah book.</p>
    </section>
  )
}
