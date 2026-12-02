// The images that belong to each project, shared by the case studies and the work page.
import { WEBSITE_CASE_STUDIES } from './websiteCaseStudies'
import { PRODUCT_CASE_STUDIES } from './productCaseStudies'
import { BRAND_CASE_STUDIES } from './brandCaseStudies'

export type ProjectImage = { src: string; width?: number; height?: number }

// Martand's photos. Natural pixel sizes let layouts reserve space before they load.
export const MARTAND_PHOTOS = [
  { src: '/pen-lounge/1.webp', width: 1200, height: 900 },
  { src: '/pen-lounge/2.webp', width: 1200, height: 1601 },
  { src: '/pen-lounge/4.webp', width: 1200, height: 1500 },
  { src: '/pen-lounge/5.webp', width: 1200, height: 1500 },
]

// Armor's process imagery, pulled from its Behance case study (public/work/armor/01.webp …).
// The other product projects now use their own case-study pictures (see productImages below).
const GALLERY_COUNTS: Record<string, number> = {
  armor: 10,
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

/**
 * The pictures of a product case study that read well on their own in a gallery:
 * photographs and finished renders. Transparent line art and single phone screens stay
 * on the case-study page.
 */
function productImages(slug: string): ProjectImage[] | undefined {
  const study = PRODUCT_CASE_STUDIES[slug]
  if (!study) return undefined
  const all = [study.hero, ...study.decisions.flatMap((d) => d.pics), ...study.product.pics, ...study.details.pics]
  const seen = new Set<string>()
  return all
    .filter((p) => ['photo', 'band', 'paper', 'deep'].includes(p.mode) && !seen.has(p.src) && seen.add(p.src))
    .map(({ src, width, height }) => ({ src, width, height }))
}

/** The posters of a brand case study. */
function brandImages(slug: string): ProjectImage[] | undefined {
  const study = BRAND_CASE_STUDIES[slug]
  return study?.posters.map(({ pic }) => ({ src: pic.src, width: pic.width, height: pic.height }))
}

/** The work-page cover (101:79) followed by the images inside the project. */
export function showcaseImages(slug: string): ProjectImage[] {
  const inside: ProjectImage[] =
    slug === 'martand' ? MARTAND_PHOTOS : (websiteImages(slug) ?? productImages(slug) ?? brandImages(slug) ?? galleryFor(slug).map((src) => ({ src })))
  return [{ src: `/work-index/${slug}.webp`, width: 808, height: 632 }, ...inside]
}
