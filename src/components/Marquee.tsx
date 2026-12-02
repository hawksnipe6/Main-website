import styles from './Marquee.module.css'

const ITEMS = [
  {
    title: 'Audio 1',
    href: 'https://www.behance.net/gallery/190090001/Audio-1',
    image: '/carousel-05.webp',
  },
  {
    title: 'OSMO VISION 1',
    href: 'https://www.behance.net/gallery/192907129/OSMO-VISION-1',
    image: '/carousel-08.webp',
  },
  {
    title: 'Visual Design for armor',
    href: 'https://www.behance.net/gallery/249160397/Visual-Design-for-armor',
    image: '/carousel-03.webp',
  },
  {
    title: 'Bedizen',
    href: 'https://www.behance.net/gallery/190092645/Bedizen-Cranial-Audio-Headset',
    image: '/carousel-12.webp',
  },
  {
    title: 'Alivio',
    href: 'https://www.behance.net/gallery/227654211/Alivio-Posture-Corrector-and-TENS-Device',
    image: '/carousel-15.webp',
  },
  {
    title: 'Motion sample',
    href: 'https://www.instagram.com/p/DNrwFQgUkcR/?utm_source=ig_web_copy_link&igsh=MzRlODBiNWFlZA==',
    image: '/ssofa.webp',
  },
  {
    title: 'EV Charging ecosystem',
    href: 'https://www.behance.net/gallery/229720139/EV-Charging-ecosystem-System-Design',
    image: '/carousel-16.webp',
  },
  {
    title: 'Ice Tray',
    href: 'https://www.behance.net/gallery/210538601/Ice-Tray-Universal-Design',
    image: '/carousel-14.webp',
  },
  {
    title: 'Audio 1 Process',
    href: 'https://www.behance.net/gallery/190090001/Audio-1',
    image: '/carousel-07.webp',
  },
  {
    title: 'OSMO Prototype',
    href: 'https://www.behance.net/gallery/192907129/OSMO-VISION-1',
    image: '/carousel-11.webp',
  },
  {
    title: 'Alivio Research',
    href: 'https://www.behance.net/gallery/227654211/Alivio-Posture-Corrector-and-TENS-Device',
    image: '/carousel-04.webp',
  },
  {
    title: 'Bedizen Interface',
    href: 'https://www.behance.net/gallery/190092645/Bedizen-Cranial-Audio-Headset',
    image: '/carousel-13.webp',
  },
  {
    title: 'Motion still',
    href: 'https://www.instagram.com/designwithabeer/',
    image: '/carousel-01.webp',
  },
  {
    title: 'EV Charging Map',
    href: 'https://www.behance.net/gallery/229720139/EV-Charging-ecosystem-System-Design',
    image: '/carousel-17.webp',
  },
  {
    title: 'OSMO Ideation',
    href: 'https://www.behance.net/gallery/192907129/OSMO-VISION-1',
    image: '/carousel-09.webp',
  },
  {
    title: 'Audio 1 Braun Study',
    href: 'https://www.behance.net/gallery/190090001/Audio-1',
    image: '/carousel-06.webp',
  },
  {
    title: 'OSMO Form Exploration',
    href: 'https://www.behance.net/gallery/192907129/OSMO-VISION-1',
    image: '/carousel-10.webp',
  },
]

export function Marquee() {
  const doubled = [...ITEMS, ...ITEMS]

  return (
    <section className={styles.wrapper} aria-label="Work sample carousel">
      <div className={styles.header}>
        <h2 className={`section-title reveal reveal-d1 ${styles.heading}`}>Work sample.</h2>
      </div>

      <div className={`${styles.viewport} reveal reveal-d2`}>
        <div className={styles.track}>
          {doubled.map((item, i) => (
            <a
              key={`${item.title}-${i}`}
              className={styles.card}
              href={item.href}
              target="_blank"
              rel="noreferrer"
              aria-label={`Open ${item.title}`}
            >
              <img
                className={styles.image}
                src={item.image}
                alt={item.title}
                loading="lazy" decoding="async"
              />
            </a>
          ))}
        </div>
      </div>
    </section>
  )
}
