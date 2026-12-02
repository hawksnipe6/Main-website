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

// A logo that already spells the name, shown on its own like the websites above.
const STEX: Client = { name: 'STEX', logo: '/logos/stex-ink.webp', wordmark: true, width: 282, height: 77 }

// Its logo is a small colour tile, so, like the testimonial logos, it sits beside the name.
const LOWKEY_DOUGH: Client = { name: 'Lowkey Dough', logo: '/case-studies/lowkey-dough/logo.webp', width: 150, height: 150 }

const CLIENTS: Client[] = [
  ...BUILT,
  STEX,
  LOWKEY_DOUGH,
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
