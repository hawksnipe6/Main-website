import styles from './PulseFramework.module.css'

// PULSE: how Nocturnal works, in one static section on the home page.

const STAGES = [
  { letter: 'P', name: 'Probe', body: 'We start with questions: the users, the market, the business and its constraints.', gain: 'Decisions rest on evidence, not guesswork.' },
  { letter: 'U', name: 'Understand', body: 'Research and references are distilled into one clear insight: what the work has to do, and for whom.', gain: 'One shared brief, so everyone aims at the same target.' },
  { letter: 'L', name: 'Layout', body: 'The journey is mapped end to end: structure, flows, and the route from a first look to action.', gain: 'Problems surface on paper, where they cost least to fix.' },
  { letter: 'S', name: 'Shape', body: 'Ideas are filtered and refined into form, from rough options to one finished system.', gain: 'Fewer rounds of revision. Every iteration moves forward.' },
  { letter: 'E', name: 'Engage', body: 'The work goes out into the world. We watch how people respond, measure it and tune it.', gain: 'Results that are measured and improved, not a handover.' },
]

export function PulseFramework() {
  return (
    <section className={styles.section} id="pulse" aria-labelledby="pulse-title">
      <div className="section-head">
        <p className="section-kicker">02 / How we work</p>
        <h2 id="pulse-title" className="section-title">
          Every project runs on one rhythm. We call it PULSE.
        </h2>
      </div>

      <p className={styles.lede}>
        Five stages, from the first question to the moment people act. The same five whether the work is a silver pen, a speaker or a website.
      </p>

      <ol className={styles.list}>
        {STAGES.map((s) => (
          <li key={s.letter} className={styles.row}>
            <span className={styles.letter} aria-hidden="true">{s.letter}</span>
            <div className={styles.what}>
              <h3 className={styles.name}>{s.name}</h3>
              <p className={styles.body}>{s.body}</p>
            </div>
            <p className={styles.gain}>{s.gain}</p>
          </li>
        ))}
      </ol>
    </section>
  )
}
