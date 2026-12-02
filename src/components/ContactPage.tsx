import type { MouseEvent } from 'react'
import { Cta } from './Cta'
import { ProjectIntake } from './ProjectIntake'
import { PixelArrow } from './PixelArrow'
import styles from './ContactPage.module.css'

// /contact, ordered by what a visitor wants to do: choose a way to start, do it,
// then see what happens next. Hiring and the fraud notice sit quietly at the end.

const ROUTES = [
  {
    id: 'book',
    step: 'Talk it through',
    title: 'Book a 30-minute call',
    text: 'Free, on Google Meet. Pick a time that suits you; we come prepared with questions.',
    action: 'Choose a time',
  },
  {
    id: 'intake',
    step: 'Write it down',
    title: 'Send a short brief',
    text: 'Pick the kind of work and write two lines about the product. We reply within two working days.',
    action: 'Start the brief',
  },
] as const

const NEXT = [
  { title: 'We reply', text: 'A person from the studio answers every enquiry within two working days.' },
  { title: 'We talk', text: 'Thirty minutes to understand the problem, the people it is for and the deadline.' },
  { title: 'We propose', text: 'A written scope with timeline and cost, so you can decide with everything in front of you.' },
]

const jump = (e: MouseEvent<HTMLAnchorElement>, id: string) => {
  const target = document.getElementById(id)
  if (!target) return
  e.preventDefault()
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
  target.scrollIntoView({ behavior: reduced ? 'auto' : 'smooth', block: 'start' })
  history.replaceState(null, '', `#${id}`)
}

export function ContactPage({ onNavigate }: { onNavigate?: (path: string) => void }) {
  return (
    <main className={`${styles.page} routeEnter`}>
      {/* ── Choose how to start ─────────────────── */}
      <section className={styles.hero}>
        <p className={`${styles.kicker} reveal`}>Contact</p>
        <h1 className={`${styles.title} reveal reveal-d1`} data-glitch="">
          Let’s make something that lasts.
        </h1>
        <p className={`${styles.lead} reveal reveal-d1`}>Three ways to start. Pick the one that suits you.</p>

        <ol className={styles.routes}>
          {ROUTES.map((route, i) => (
            <li key={route.id} className={`reveal reveal-d${i + 1}`}>
              <a href={`#${route.id}`} onClick={(e) => jump(e, route.id)} className={styles.route}>
                <span className={styles.step}>
                  <span>{String(i + 1).padStart(2, '0')}</span>
                  {route.step}
                </span>
                <strong>{route.title}</strong>
                <span className={styles.routeText}>{route.text}</span>
                <span className={styles.routeGo}>
                  {route.action} <PixelArrow dir="down" size={18} />
                </span>
              </a>
            </li>
          ))}
          <li className={`${styles.direct} reveal reveal-d3`}>
            <span className={styles.step}>
              <span>03</span>
              Get in touch directly
            </span>
            <strong>Email or call the studio</strong>
            <a className={styles.directLink} href="mailto:work@getnctrnl.com">
              work@getnctrnl.com
            </a>
            <a className={styles.directLink} href="tel:+917045421516">
              +91 70454 21516
            </a>
            <span className={styles.routeText}>Based in Mumbai, India (IST, GMT+5:30). We work with clients worldwide.</span>
          </li>
        </ol>
      </section>

      {/* ── 01 Book ─────────────────────────────── */}
      <div id="book" className={styles.anchor}>
        <Cta />
      </div>

      {/* ── 02 Brief ────────────────────────────── */}
      <div className={styles.anchor}>
        <ProjectIntake onDone={onNavigate ? () => onNavigate('/thank-you') : undefined} />
      </div>

      {/* ── What happens next ───────────────────── */}
      <section className={styles.next}>
        <div className="section-head">
          <p className="section-kicker reveal">What happens next</p>
          <ol className={styles.nextSteps}>
            {NEXT.map((step, i) => (
              <li key={step.title} className={`reveal reveal-d${i + 1}`}>
                <span>{String(i + 1).padStart(2, '0')}</span>
                <h2>{step.title}</h2>
                <p>{step.text}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* ── Careers ─────────────────────────────── */}
      <section className={styles.careers}>
        <div className="section-head">
          <p className="section-kicker reveal">Join the team</p>
          <div className={styles.careersBody}>
            <div>
              <p className={`${styles.careersText} reveal`}>
                We are a small team, and everyone works on projects from brief to delivery. If you design with
                intention and can say what you are making and why, write to us.
              </p>
              <a className={`${styles.directLink} reveal`} href="mailto:work@getnctrnl.com?subject=Joining%20Nocturnal">
                work@getnctrnl.com
              </a>
            </div>
            <p className={`${styles.fraud} reveal`}>
              <strong>A note on fraud.</strong> Nocturnal does not use third-party recruiters or interview over text, and
              will never ask for personal or financial details. A message claiming to be from us on any domain other
              than getnctrnl.com is not from us; please report it to your service provider.
            </p>
          </div>
        </div>
      </section>
    </main>
  )
}
