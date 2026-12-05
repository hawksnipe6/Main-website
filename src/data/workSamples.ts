export type WorkSample = {
  slug: string
  title: string
  category: string
  year: string
  /** Short type label, used by the work page and the case-study header. */
  format: string
  description: string
  /** The page title for search results, when the display title is too short to say what the work is. */
  seoTitle?: string
  href: string
  image: string
  /** Visible on the local dev server only: left out of the built site until confirmed. */
  draft?: boolean
}

const ALL_WORK_SAMPLES: WorkSample[] = [
  {
    slug: 'martand',
    seoTitle: 'Martand Silver Fountain Pen Design',
    title: 'Martand',
    category: 'Industrial design',
    year: '2026',
    format: 'Industrial design',
    description:
      'A sterling silver fountain pen for The Pen Lounge, its cap and barrel shaped from the temple and story of Lord Khandoba.',
    href: '',
    image: '/work-cover-martand.webp',
  },
  {
    slug: 'lava-casa',
    seoTitle: 'LAVA CASA Website Design Case Study',
    title: 'LAVA CASA',
    category: 'Website design and development',
    year: '2026',
    format: 'E-commerce website',
    description:
      'A storefront for a Dubai maker of stone counters, bathrooms and interiors, built so a made-to-measure enquiry arrives with the exact products listed.',
    href: 'https://lava-casa.com',
    image: '/work-cover-lava-casa.webp',
  },
  {
    slug: 'anaah',
    seoTitle: 'Anaah E-commerce Website Design',
    title: 'Anaah',
    category: 'Website design and development',
    year: '2026',
    format: 'Brand store website',
    description:
      'An online store for water-free hair, face and body care from India, built to explain a new idea quickly and make five products easy to tell apart.',
    href: 'https://anaah.care',
    image: '/work-cover-anaah.webp',
  },
  {
    slug: 'lowkey-dough',
    seoTitle: 'Lowkey Dough Brand Identity and Posters',
    title: 'Lowkey Dough',
    category: 'Brand identity and poster design',
    year: '2026',
    format: 'Brand and posters',
    description:
      'A round, loud wordmark, one orange and three slang-heavy posters for Lowkey Dough, a cookie brand that takes its orders by direct message.',
    href: '/work/lowkey-dough',
    image: '/work-cover-lowkey-dough.webp',
  },
  {
    slug: 'pixelplay',
    seoTitle: 'PixelPlay Desktop App UI/UX Design for Pixelpaw Labs',
    title: 'PixelPlay',
    category: 'UI/UX design',
    year: '2026',
    format: 'Desktop app UI',
    description:
      'Phase mode, custom macros and app-based profiles for the desktop app of a hybrid mouse and gamepad, designed to sit inside the finished app as if they had always been there.',
    href: 'https://pixelpawlabs.com',
    image: '/work-cover-pixelplay.webp',
  },
  {
    slug: 'pen-lounge',
    seoTitle: 'The Pen Lounge Website Design',
    title: 'The Pen Lounge',
    category: 'Website case study',
    year: '2026',
    format: 'Online pen store',
    description:
      'An online store for fountain pens, inks and fine stationery in India, with Martand at the front of its home page.',
    href: 'https://thepenlounge.com',
    image: '/work-cover-pen-lounge.webp',
    draft: true,
  },
  {
    slug: 'alivio',
    seoTitle: 'Alivio Posture Corrector & TENS Device Design',
    title: 'Alivio - Posture Corrector and TENS Device',
    category: 'Medical product design',
    year: '2025',
    format: 'Medical product design',
    description:
      'A posture and TENS device concept shaped through body research, form exploration, engineering logic, and prototype validation.',
    href: 'https://www.behance.net/gallery/227654211/Alivio-Posture-Corrector-and-TENS-Device',
    image: '/work-cover-alivio.webp',
  },
  {
    slug: 'audio-1',
    seoTitle: 'Audio 1 Speaker Industrial Design',
    title: 'Audio 1',
    category: 'Industrial design and interface detailing',
    year: '2024',
    format: 'Consumer electronics concept',
    description:
      'A home-audio concept influenced by restrained consumer electronics, with attention to interface hierarchy, CMF, and product presence.',
    href: 'https://www.behance.net/gallery/190090001/Audio-1',
    image: '/work-cover-audio-1.webp',
  },
  {
    slug: 'renderfolio',
    seoTitle: 'Renderfolio: 3D Product Render Studies',
    title: 'renderfolio.',
    category: '3D visualisation and render studies',
    year: '2026',
    format: 'CGI study',
    description:
      'A compact collection of rendered product studies focused on material behaviour, lighting control, and object storytelling.',
    href: 'https://www.behance.net/gallery/235226069/renderfolio',
    image: '/work-cover-renderfolio-custom.webp',
  },
  {
    slug: 'armor',
    seoTitle: 'Armor Brand Visuals & Campaign Design',
    title: 'Visual Design for armor',
    category: 'Brand visuals and campaign systems',
    year: '2026',
    format: 'Brand visual system',
    description:
      'A visual design system for Armor that turns product features into crisp campaign assets, launch moments, and social-first compositions.',
    href: 'https://www.behance.net/gallery/249160397/Visual-Design-for-armor',
    image: '/work-cover-armor-custom.webp',
  },
  {
    slug: 'osmo',
    seoTitle: 'OSMO Vision 1 Binocular Product Design',
    title: 'OSMO VISION 1',
    category: 'Ideation, prototyping, and product development',
    year: '2024',
    format: 'Product development study',
    description:
      'A binocular design study that moves from early sketches into foam models, prototype logic, and ergonomic refinement.',
    href: 'https://www.behance.net/gallery/192907129/OSMO-VISION-1',
    image: '/work-cover-osmo.webp',
  },
  {
    slug: 'bedizen',
    seoTitle: 'Bedizen Cranial Audio Headset Design',
    title: 'Bedizen - Cranial Audio Headset',
    category: 'Wearable product and UI system',
    year: '2024',
    format: 'Wearable product and UI system',
    description:
      'A cranial audio headset explored as both physical object and connected digital system, pairing device form with tuning controls.',
    href: 'https://www.behance.net/gallery/190092645/Bedizen-Cranial-Audio-Headset',
    image: '/work-cover-bedizen.webp',
  },
  {
    slug: 'ice-tray',
    seoTitle: 'Ice Tray Universal Design Study',
    title: 'Ice Tray - Universal Design',
    category: 'Everyday product and usability study',
    year: '2024',
    format: 'Universal design study',
    description:
      'A universal-design exercise around a simple kitchen object, improving grip, sequence, clarity, and use for different bodies.',
    href: 'https://www.behance.net/gallery/210538601/Ice-Tray-Universal-Design',
    image: '/work-cover-ice-tray-custom.webp',
  },
  {
    slug: 'sailfish',
    seoTitle: 'Sailfish Hyperloop Commuting App UX',
    title: 'Sailfish - Hyperloop Commuting app',
    category: 'Mobility product interface',
    year: '2025',
    format: 'Mobility app design',
    description:
      'A commuting app concept for a future mobility system, focused on route clarity, information hierarchy, and calm trip planning.',
    href: 'https://www.behance.net/gallery/225607573/Sailfish-Hyperloop-Commuting-app',
    image: '/work-cover-sailfish.webp',
  },
  {
    slug: 'medwise',
    seoTitle: 'Medwise Drug Interaction App UX Design',
    title: 'Medwise - Drug-Drug Interaction App',
    category: 'Healthcare interface and decision support',
    year: '2025',
    format: 'Healthcare decision-support app',
    description:
      'A healthcare app concept that simplifies medication interaction checks through accessible flows and clear warning hierarchy.',
    href: 'https://www.behance.net/gallery/214356855/Medwise-Drug-Drug-Interaction-App',
    image: '/work-cover-medwise.webp',
  },
  {
    slug: 'palan',
    seoTitle: 'Palan Packaging Design',
    title: 'Palan - Packaging Design',
    category: 'Packaging and visual communication',
    year: '2024',
    format: 'Packaging design',
    description:
      'A packaging design project shaped around shelf presence, hierarchy, material impression, and distinct brand recall.',
    href: 'https://www.behance.net/gallery/210581509/Palan-Packaging-Design',
    image: '/work-cover-palan.webp',
  },
  {
    slug: 'ev-charging',
    seoTitle: 'EV Charging Ecosystem Service Design',
    title: 'EV Charging ecosystem | System Design',
    category: 'Mobility service and system design',
    year: '2025',
    format: 'Mobility system design',
    description:
      'A systems study mapping the behavioural, infrastructural, and decision-making friction around EV charging ecosystems.',
    href: 'https://www.behance.net/gallery/229720139/EV-Charging-ecosystem-System-Design',
    image: '/work-cover-ev-charging.webp',
  },
]

// The dev server shows drafts; the build (and the prerender script, which has no
// import.meta.env) leaves them out.
export const WORK_SAMPLES: WorkSample[] = ALL_WORK_SAMPLES.filter((work) => !work.draft || Boolean(import.meta.env?.DEV))

export const FEATURED_WORK_SAMPLES = WORK_SAMPLES.slice(0, 7)
