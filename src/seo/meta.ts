import { WORK_SAMPLES } from '../data/workSamples.ts'
import { FAQS } from '../data/faqs.ts'
import { BLOG_POSTS } from '../data/blogPosts.ts'

export const SITE_URL = 'https://getnctrnl.com'
export const LOGO_URL = `${SITE_URL}/logo%20512.png`
export const DEFAULT_OG_IMAGE = `${SITE_URL}/og/default.png`

export type StaticPageKey = 'home' | 'work' | 'blog' | 'renders' | 'contact' | 'privacy' | 'terms' | 'thankYou' | 'notFound'

export type RouteMeta = {
  title: string
  description: string
  canonical: string
  image: string
  imageAlt: string
  ogType: 'website' | 'article'
  robots?: string
  /** Present only for routes that should exist in dist/ as their own prerendered file. */
  outPath?: string
  /** Present only for routes that belong in sitemap.xml. */
  sitemapPath?: string
}

const ROBOTS_NOINDEX = 'noindex,follow'

export const PAGE_META: Record<StaticPageKey, RouteMeta> = {
  home: {
    title: 'Nocturnal | Industrial, UI/UX & Brand Design, Mumbai',
    description:
      'Nocturnal (nctrnl) is a design studio in Mumbai for industrial design, websites, UI/UX and brand, from sterling silver instruments to e-commerce stores.',
    canonical: SITE_URL,
    image: DEFAULT_OG_IMAGE,
    imageAlt: 'Nocturnal — multidisciplinary design studio, Mumbai',
    ogType: 'website',
    outPath: 'dist/index.html',
    sitemapPath: '/',
  },
  work: {
    title: 'Work: Industrial, Website & UI/UX Design | Nocturnal',
    description:
      'Selected Nocturnal projects: industrial and medical product design, mobility UI/UX, EV charging, brand visuals, CGI, packaging and websites.',
    canonical: `${SITE_URL}/work`,
    image: `${SITE_URL}/og/work.png`,
    imageAlt: 'Nocturnal work — industrial design, UI/UX, and CGI portfolio',
    ogType: 'website',
    outPath: 'dist/work/index.html',
    sitemapPath: '/work',
  },
  blog: {
    title: 'Journal: Notes on Website & Product Design | Nocturnal',
    description:
      'Practical writing from Nocturnal on website design, product builders, made-to-order commerce, heuristic evaluations and phygital product design.',
    canonical: `${SITE_URL}/blog`,
    image: DEFAULT_OG_IMAGE,
    imageAlt: 'The Nocturnal journal',
    ogType: 'website',
    outPath: 'dist/blog/index.html',
    sitemapPath: '/blog',
  },
  renders: {
    title: 'Render Gallery — Nocturnal CGI and Product Visualization',
    description:
      'A gallery of Nocturnal CAD visualisations and product render studies focused on material behaviour, lighting control, and object-led storytelling.',
    canonical: `${SITE_URL}/renders`,
    image: `${SITE_URL}/og/renders.jpg`,
    imageAlt: 'CGI product render study by Nocturnal',
    ogType: 'website',
    outPath: 'dist/renders/index.html',
    sitemapPath: '/renders',
  },
  contact: {
    title: 'Contact & Book a Strategy Call | Nocturnal',
    description:
      'Book a free 30-minute strategy call or send a short brief. Nocturnal, a Mumbai design studio for products, websites and brands, replies within two working days.',
    canonical: `${SITE_URL}/contact`,
    image: DEFAULT_OG_IMAGE,
    imageAlt: 'Nocturnal — start a design project',
    ogType: 'website',
    outPath: 'dist/contact/index.html',
    sitemapPath: '/contact',
  },
  privacy: {
    title: 'Privacy Policy | Nocturnal',
    description: 'How Nocturnal collects, uses, and protects the information you share through this site.',
    canonical: `${SITE_URL}/privacy`,
    image: DEFAULT_OG_IMAGE,
    imageAlt: 'Nocturnal — privacy policy',
    ogType: 'website',
    outPath: 'dist/privacy/index.html',
    sitemapPath: '/privacy',
  },
  terms: {
    title: 'Terms of Service | Nocturnal',
    description: 'The terms that govern your use of the Nocturnal website, getnctrnl.com, including the limits of our liability.',
    canonical: `${SITE_URL}/terms`,
    image: DEFAULT_OG_IMAGE,
    imageAlt: 'Nocturnal — terms of service',
    ogType: 'website',
    outPath: 'dist/terms/index.html',
    sitemapPath: '/terms',
  },
  thankYou: {
    title: 'Thank You | Nocturnal Design Studio',
    description: 'Your project brief was received. Nocturnal replies to every inquiry within two working days.',
    canonical: `${SITE_URL}/thank-you`,
    image: DEFAULT_OG_IMAGE,
    imageAlt: 'Nocturnal — thank you',
    ogType: 'website',
    robots: ROBOTS_NOINDEX,
    outPath: 'dist/thank-you/index.html',
  },
  notFound: {
    title: 'Page Not Found | Nocturnal',
    description: 'This page does not exist. Find your way back to Nocturnal, home, work, or contact.',
    canonical: `${SITE_URL}/`,
    image: DEFAULT_OG_IMAGE,
    imageAlt: 'Nocturnal — page not found',
    ogType: 'website',
    robots: ROBOTS_NOINDEX,
    outPath: 'dist/404.html',
  },
}

/** Every route that should be written to its own dist/**\/index.html by the prerender script. */
export const PRERENDER_ROUTES: { path: string; page: StaticPageKey; slug?: string }[] = [
  { path: '/', page: 'home' },
  { path: '/work', page: 'work' },
  ...WORK_SAMPLES.map((w) => ({ path: `/work/${w.slug}`, page: 'work' as const, slug: w.slug })),
  { path: '/blog', page: 'blog' },
  ...BLOG_POSTS.map((p) => ({ path: `/blog/${p.slug}`, page: 'blog' as const, slug: p.slug })),
  { path: '/renders', page: 'renders' },
  { path: '/contact', page: 'contact' },
  { path: '/privacy', page: 'privacy' },
  { path: '/terms', page: 'terms' },
  { path: '/thank-you', page: 'thankYou' },
]

export function workMeta(slug: string): RouteMeta | undefined {
  const work = WORK_SAMPLES.find((w) => w.slug === slug)
  if (!work) return undefined
  return {
    title: `${work.seoTitle ?? work.title} | Nocturnal`,
    description: work.description,
    canonical: `${SITE_URL}/work/${slug}`,
    image: `${SITE_URL}/og/work/${slug}.jpg`,
    imageAlt: `${work.title} — Nocturnal project cover`,
    ogType: 'article',
    outPath: `dist/work/${slug}/index.html`,
    sitemapPath: `/work/${slug}`,
  }
}

export function blogMeta(slug: string): RouteMeta | undefined {
  const post = BLOG_POSTS.find((p) => p.slug === slug)
  if (!post) return undefined
  return {
    title: `${post.title} | Nocturnal`,
    description: post.description,
    canonical: `${SITE_URL}/blog/${slug}`,
    image: `${SITE_URL}/og/blog/${slug}.png`,
    imageAlt: post.title,
    ogType: 'article',
    outPath: `dist/blog/${slug}/index.html`,
    sitemapPath: `/blog/${slug}`,
  }
}

/** BlogPosting structured data for one post. */
export function blogPostSchema(slug: string) {
  const post = BLOG_POSTS.find((p) => p.slug === slug)
  if (!post) return undefined
  return {
    '@context': 'https://schema.org',
    '@type': 'BlogPosting',
    headline: post.title,
    description: post.description,
    datePublished: post.date,
    url: `${SITE_URL}/blog/${slug}`,
    mainEntityOfPage: `${SITE_URL}/blog/${slug}`,
    dateModified: post.updated ?? post.date,
    inLanguage: 'en',
    image: `${SITE_URL}/og/blog/${slug}.png`,
    articleSection: post.category,
    author: { '@id': `${SITE_URL}/#organization` },
    publisher: { '@id': `${SITE_URL}/#organization` },
    isPartOf: { '@id': `${SITE_URL}/blog#blog` },
  }
}

/** The journal as a Blog with its posts. */
export function blogIndexSchema() {
  return {
    '@context': 'https://schema.org',
    '@type': 'Blog',
    '@id': `${SITE_URL}/blog#blog`,
    name: 'Nocturnal Journal',
    url: `${SITE_URL}/blog`,
    description: PAGE_META.blog.description,
    inLanguage: 'en',
    publisher: { '@id': `${SITE_URL}/#organization` },
    blogPost: BLOG_POSTS.map((p) => ({
      '@type': 'BlogPosting',
      headline: p.title,
      url: `${SITE_URL}/blog/${p.slug}`,
      datePublished: p.date,
    })),
  }
}

/** /contact: how to reach the studio. */
export function contactPageSchema() {
  return {
    '@context': 'https://schema.org',
    '@type': 'ContactPage',
    name: PAGE_META.contact.title,
    url: `${SITE_URL}/contact`,
    description: PAGE_META.contact.description,
    about: { '@id': `${SITE_URL}/#organization` },
    potentialAction: {
      '@type': 'ReserveAction',
      name: 'Book a 30-minute strategy call',
      target: 'https://cal.com/nocturnal-ho0mx3/30min',
    },
  }
}

/** Sitemap entries; lastmod only where a real date exists (journal posts). */
export function sitemapEntries(): { loc: string; lastmod?: string }[] {
  const dated = new Map(BLOG_POSTS.map((p) => [`${SITE_URL}/blog/${p.slug}`, p.updated ?? p.date]))
  return sitemapUrls().map((loc) => ({ loc, lastmod: dated.get(loc) }))
}

export function getRouteMeta(page: StaticPageKey, slug?: string): RouteMeta {
  if (page === 'blog' && slug) {
    const meta = blogMeta(slug)
    if (meta) return meta
  }
  if (page === 'work' && slug) {
    const meta = workMeta(slug)
    if (meta) return meta
  }
  return PAGE_META[page]
}

/** Every URL that belongs in sitemap.xml — no fabricated lastmod/changefreq/priority. */
export function sitemapUrls(): string[] {
  const staticUrls = Object.values(PAGE_META)
    .filter((meta) => !meta.robots?.includes('noindex') && meta.sitemapPath)
    .map((meta) => `${SITE_URL}${meta.sitemapPath}`)
  const workUrls = WORK_SAMPLES.map((w) => `${SITE_URL}/work/${w.slug}`)
  const blogUrls = BLOG_POSTS.map((p) => `${SITE_URL}/blog/${p.slug}`)
  const conceptUrls = CONCEPT_PAGES.map((c) => `${SITE_URL}${c.path}`)
  return [...staticUrls, ...workUrls, ...blogUrls, ...conceptUrls]
}

// ── Standalone static concept prototypes under public/, each its own page ──
export const CONCEPT_PAGES: { path: string; title: string; description: string }[] = [
  {
    path: '/densly',
    title: 'Densly — Hair-Loss Outcome Tracking Concept | Nocturnal',
    description:
      'Densly is an independent Nocturnal concept for tracking hair-loss treatment outcomes: logging routines, photo comparisons, and progress over time.',
  },
  {
    path: '/tollgate',
    title: 'Tollgate — AI Spend Controls Concept | Nocturnal',
    description:
      'Tollgate is an independent Nocturnal concept for setting spend rules and approval limits on autonomous AI agents before they act.',
  },
  {
    path: '/voca',
    title: 'Voca — Concept App | Nocturnal',
    description: 'Voca is an independent Nocturnal interactive concept exploring voice-driven product interaction.',
  },
  {
    path: '/firstweeks',
    title: 'Firstweeks — Postpartum Recovery Concept | Nocturnal',
    description:
      'Firstweeks is an independent Nocturnal concept for a postpartum recovery operating system: recovery tracking, guidance, and support in the weeks after birth.',
  },
]

// ── Structured data (@graph), only fields backed by visible page content ──
const SAME_AS = [
  'https://www.behance.net/abeermahad064c',
  'https://www.linkedin.com/in/abeermahadane44/',
  'https://www.instagram.com/designwithabeer/',
]

// The studio's own profiles, listed on the organisation but not on the founder.
const STUDIO_SAME_AS = [
  'https://www.linkedin.com/company/getnctrnl',
  'https://www.instagram.com/get.nctrnl/',
  ...SAME_AS,
]

const BRAND_ALT_NAMES = ['Nocturnal', 'NDS', 'nctrnl', 'getnctrnl', 'Nocturnal Studio']

const STUDIO_ADDRESS = {
  '@type': 'PostalAddress',
  addressLocality: 'Mumbai',
  addressRegion: 'Maharashtra',
  addressCountry: 'IN',
}

export function organizationSchema() {
  return {
    '@type': 'Organization',
    '@id': `${SITE_URL}/#organization`,
    name: 'Nocturnal Design Studio',
    alternateName: BRAND_ALT_NAMES,
    url: SITE_URL,
    logo: LOGO_URL,
    image: LOGO_URL,
    email: 'work@getnctrnl.com',
    telephone: '+91-70454-21516',
    contactPoint: {
      '@type': 'ContactPoint',
      contactType: 'sales',
      email: 'work@getnctrnl.com',
      telephone: '+91-70454-21516',
      areaServed: ['IN', 'Global'],
      availableLanguage: ['en'],
    },
    founder: { '@id': `${SITE_URL}/#founder` },
    address: STUDIO_ADDRESS,
    areaServed: ['India', 'Global'],
    knowsAbout: [
      'Industrial design', 'Product design', 'UI/UX design', 'Brand identity',
      '3D rendering', 'CGI', 'Motion design', 'Design systems', 'CAD', 'Product visualization',
    ],
    sameAs: STUDIO_SAME_AS,
    description:
      'Nocturnal Design Studio, also known as nctrnl, is a multidisciplinary design studio in Mumbai working across industrial design, UI/UX systems, brand and graphic design, motion, and CGI.',
  }
}

export function professionalServiceSchema() {
  return {
    '@type': 'ProfessionalService',
    '@id': `${SITE_URL}/#service`,
    name: 'Nocturnal Design Studio',
    alternateName: ['Nocturnal', 'NDS', 'nctrnl', 'getnctrnl'],
    url: SITE_URL,
    image: LOGO_URL,
    parentOrganization: { '@id': `${SITE_URL}/#organization` },
    areaServed: ['India', 'Global'],
    address: STUDIO_ADDRESS,
    slogan: 'Design systems, not screens.',
    serviceType: [
      'Industrial Design',
      'Product UI/UX Design',
      'Brand Design',
      'CGI and Motion Design',
      'Product Visualization',
      'Design Systems',
    ],
    sameAs: STUDIO_SAME_AS,
    description:
      'Strategic design studio in Mumbai for startups, AI products, physical products, interface systems, and brand-led product companies.',
  }
}

export function websiteSchema() {
  return {
    '@type': 'WebSite',
    '@id': `${SITE_URL}/#website`,
    name: 'Nocturnal',
    alternateName: ['Nocturnal Design Studio', 'nctrnl', 'getnctrnl', 'Nocturnal Studio', 'NDS'],
    url: SITE_URL,
    inLanguage: 'en',
    publisher: { '@id': `${SITE_URL}/#organization` },
  }
}

export function personSchema() {
  return {
    '@type': 'Person',
    '@id': `${SITE_URL}/#founder`,
    name: 'Abeer Mahadane',
    url: SITE_URL,
    jobTitle: 'Industrial & Product Designer',
    worksFor: { '@id': `${SITE_URL}/#organization` },
    sameAs: SAME_AS,
  }
}

/** The single entity graph, present once on every page. */
export function entityGraph() {
  return {
    '@context': 'https://schema.org',
    '@graph': [organizationSchema(), professionalServiceSchema(), websiteSchema(), personSchema()],
  }
}

/** FAQPage schema built from the same FAQS array the accordion renders. */
export function faqSchema() {
  return {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: FAQS.map((faq) => ({
      '@type': 'Question',
      name: faq.question,
      acceptedAnswer: { '@type': 'Answer', text: faq.answer },
    })),
  }
}

export function workCollectionSchema() {
  return {
    '@context': 'https://schema.org',
    '@type': 'CollectionPage',
    name: 'Nocturnal Work',
    url: `${SITE_URL}/work`,
    description: PAGE_META.work.description,
    hasPart: WORK_SAMPLES.map((work) => `${SITE_URL}/work/${work.slug}`),
  }
}

export function breadcrumbSchema(items: { name: string; url: string }[]) {
  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: items.map((item, i) => ({
      '@type': 'ListItem',
      position: i + 1,
      name: item.name,
      item: item.url,
    })),
  }
}

export function workItemSchema(slug: string) {
  const work = WORK_SAMPLES.find((w) => w.slug === slug)
  if (!work) return undefined
  return {
    '@context': 'https://schema.org',
    '@type': 'CreativeWork',
    name: work.title,
    description: work.description,
    image: `${SITE_URL}${work.image}`,
    url: `${SITE_URL}/work/${slug}`,
    genre: work.category,
    creator: { '@id': `${SITE_URL}/#organization` },
  }
}
