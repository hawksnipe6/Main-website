import { TESTIMONIALS } from './Testimonials'
import styles from './ClientStrip.module.css'

// The people who have worked with the studio, sliding past under the hero.
// Pointing at the strip pauses it.

type Client = { name: string; logo?: string; invertLogo?: boolean; wordmark?: boolean; width?: number; height?: number }

// Websites the studio built: their logo already carries the name, so it stands alone.
const BUILT: Client[] = [
  { name: 'LAVA CASA', logo: '/logos/lava-casa-ink.webp', wordmark: true, width: 352, height: 120 },
  { name: 'Anaah', logo: '/logos/anaah-ink.webp', wordmark: true, width: 416, height: 120 },
]

const CLIENTS: Client[] = [
  ...BUILT,
  ...TESTIMONIALS.map((t) => ({ name: t.company, logo: t.logo, invertLogo: t.invertLogo })),
]

export function ClientStrip() {
  const run = [...CLIENTS, ...CLIENTS]
  return (
    <section className={styles.strip} aria-label="Clients">
      <div className={styles.window}>
        <ul className={styles.track}>
          {run.map((client, i) => (
            <li key={i} aria-hidden={i >= CLIENTS.length || undefined}>
              {client.logo && (
                <img
                  src={client.logo}
                  alt={client.wordmark ? client.name : ''}
                  width={client.width ?? 30}
                  height={client.height ?? 30}
                  className={client.wordmark ? styles.wordmark : client.invertLogo ? styles.inverted : undefined}
                  loading="lazy"
                  decoding="async"
                />
              )}
              {!client.wordmark && <span>{client.name}</span>}
            </li>
          ))}
        </ul>
      </div>
    </section>
  )
}
