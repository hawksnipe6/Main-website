// The images that belong to each project, shared by the case studies and the work page.
import { WEBSITE_CASE_STUDIES } from './websiteCaseStudies'

export type ProjectImage = { src: string; width?: number; height?: number }

// Martand's photos. Natural pixel sizes let layouts reserve space before they load.
export const MARTAND_PHOTOS = [
  { src: '/pen-lounge/1.webp', width: 1200, height: 900 },
  { src: '/pen-lounge/2.webp', width: 1200, height: 1601 },
  { src: '/pen-lounge/4.webp', width: 1200, height: 1500 },
  { src: '/pen-lounge/5.webp', width: 1200, height: 1500 },
]

// Self-hosted process imagery pulled from each project's Behance case study.
// public/work/<slug>/01.webp … NN.webp, in Behance display order.
const GALLERY_COUNTS: Record<string, number> = {
  alivio: 10,
  'audio-1': 9,
  armor: 10,
  osmo: 10,
  bedizen: 10,
  'ice-tray': 8,
  sailfish: 6,
  medwise: 9,
  palan: 6,
  'ev-charging': 10,
}

export function galleryFor(slug: string): string[] {
  const count = GALLERY_COUNTS[slug] ?? 0
  return Array.from({ length: count }, (_, i) => `/work/${slug}/${String(i + 1).padStart(2, '0')}.webp`)
}

/** The screens and photographs inside a website case study. */
function websiteImages(slug: string): ProjectImage[] | undefined {
  const study = WEBSITE_CASE_STUDIES[slug]
  if (!study) return undefined
  const shots = [...study.moments.map((m) => m.shot), ...(study.photos?.items ?? []), ...study.phones.shots]
  return shots.map(({ src, width, height }) => ({ src, width, height }))
}

/** The work-page cover (101:79) followed by the images inside the project. */
export function showcaseImages(slug: string): ProjectImage[] {
  const inside: ProjectImage[] =
    slug === 'martand' ? MARTAND_PHOTOS : (websiteImages(slug) ?? galleryFor(slug).map((src) => ({ src })))
  return [{ src: `/work-index/${slug}.webp`, width: 808, height: 632 }, ...inside]
}
