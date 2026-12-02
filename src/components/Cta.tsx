import { CalBooking } from './CalBooking'
import styles from './Cta.module.css'

// "Work with us": the strategy call, booked right here on the page through
// cal.com's inline booker.
export function Cta() {
  return (
    <section id="cta" className={styles.cta}>
      <div className={styles.inner}>
        <header className={`section-head ${styles.head}`}>
          <p className="section-kicker reveal">Work with us</p>
          <div>
            <h2 className={`section-title ${styles.title} reveal reveal-d1`} data-glitch="">
              Book a strategy call.
            </h2>
            <div className={styles.lead}>
              <p className={`${styles.body} reveal reveal-d2`}>
                Thirty minutes, no pitch decks. We find the friction in your brand, product or website and tell you
                what to fix first, before any commitment.
              </p>
              <ul className={`${styles.meta} reveal reveal-d2`} aria-label="About the call">
                <li><span className={styles.metaDot} />30 min</li>
                <li><span className={styles.metaDot} />Google Meet</li>
                <li><span className={styles.metaDot} />Free</li>
                <li><span className={styles.metaDot} />Your time zone</li>
              </ul>
            </div>
          </div>
        </header>

        <div className={`${styles.booker} reveal reveal-d1`}>
          <CalBooking />
        </div>
      </div>
    </section>
  )
}
