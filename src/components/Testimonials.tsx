import { useMemo, useState } from 'react'
import styles from './Testimonials.module.css'
import { PixelArrow } from './PixelArrow'

type Testimonial = {
  quote: string
  company: string
  logo?: string
  person: string
  invertLogo?: boolean
}

export const TESTIMONIALS: Testimonial[] = [
  { quote: 'Clear thinking. Fast execution. No wasted motion.', company: 'Armor', logo: '/logos/armor-new.webp', person: 'Sidhdhi Subhedar' },
  { quote: 'They simplified the brief and made the outcome sharper.', company: 'Pixelpaw Labs', logo: '/logos/pixelpaw-new.webp', person: 'Sharath Naik' },
  { quote: 'Strong craft, tight process, and clean handoff.', company: "D'MOS", logo: '/logos/dmos-new.webp', person: 'Rithvick' },
  { quote: 'Every decision felt intentional from first call to final file.', company: 'WEHEAR', logo: '/logos/wehear-new.webp', person: 'Devansu Khorasia' },
  { quote: 'The work felt precise, useful, and built to scale.', company: 'Khamir', logo: '/logos/khamir-new.webp', person: 'Design Lead' },
  { quote: 'A studio that understands brand thinking as deeply as visual craft.', company: 'Aerpace', logo: '/logos/aerpace-new.webp', person: 'Ksihtij Srivastava' },
  { quote: 'They understood the brief before we even finished explaining it.', company: 'Pen Lounge', logo: '/logos/penlounge-new.webp', person: 'Vikrant Mahadane' },
  { quote: 'Sharp output, clean handoff, and a team that actually listens.', company: 'Mirch Masala Media', logo: '/logos/MIRCHMASALAMEDA_LOGO.webp', person: 'Kevin Kanani', invertLogo: true },
]

/** A drawn arrow, twice: on hover the first slides out and the second slides in. */
function Arrow({ dir }: { dir: 'prev' | 'next' }) {
  return (
    <>
      {[0, 1].map((i) => (
        <PixelArrow key={i} dir={dir === 'next' ? 'right' : 'left'} size={18} />
      ))}
    </>
  )
}

export function Testimonials() {
  const [start, setStart] = useState(0)
  const [direction, setDirection] = useState<1 | -1>(1)
  const [motionKey, setMotionKey] = useState(0)
  const visible = useMemo(
    () => Array.from({ length: 3 }, (_, i) => TESTIMONIALS[(start + i) % TESTIMONIALS.length]),
    [start]
  )

  const move = (step: 1 | -1) => {
    setDirection(step)
    setMotionKey((current) => current + 1)
    setStart((current) => (current + step + TESTIMONIALS.length) % TESTIMONIALS.length)
  }

  return (
    <section id="testimonials" className={styles.section}>
      <div className={`${styles.header} section-head`}>
        <h2 className="section-title reveal" data-glitch="">What the work feels like.</h2>
      </div>

      <div className={`${styles.carousel} reveal reveal-d2`} aria-label="Testimonials carousel">
        <div
          key={motionKey}
          className={`${styles.row} ${direction === 1 ? styles.fromRight : styles.fromLeft}`}
        >
          {visible.map((testimonial, i) => (
            <article key={`${testimonial.company}-${i}`} className={styles.card}>
              <div className={styles.cardHeader}>
                <div className={styles.logoWrap}>
                  {testimonial.logo ? (
                    <img
                      src={testimonial.logo}
                      alt={testimonial.company}
                      width={40}
                      height={40}
                      className={testimonial.invertLogo ? styles.logoInverted : styles.logo}
                      draggable={false}
                      loading="lazy"
                      decoding="async"
                    />
                  ) : (
                    <span className={styles.logoMark}>
                      {testimonial.company.slice(0, 2).toUpperCase()}
                    </span>
                  )}
                </div>
                <div className={styles.byline}>
                  <span className={styles.person}>{testimonial.person}</span>
                  <span className={styles.company}>{testimonial.company}</span>
                </div>
              </div>
              <p className={styles.quote}>{testimonial.quote}</p>
            </article>
          ))}
        </div>

        <div className={styles.controls}>
          <div className={styles.arrows}>
            <button className={`${styles.arrow} ${styles.prev}`} onClick={() => move(-1)} aria-label="Previous testimonial">
              <Arrow dir="prev" />
            </button>
            <button className={`${styles.arrow} ${styles.next}`} onClick={() => move(1)} aria-label="Next testimonial">
              <Arrow dir="next" />
            </button>
          </div>
        </div>
      </div>
    </section>
  )
}
