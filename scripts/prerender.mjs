// Writes per-route dist/**/index.html files + sitemap.xml from src/seo/meta.ts.
// NOTE: vercel.json's `rewrites` map each clean URL to its physical index.html
// explicitly (rather than relying on platform default behaviour) — if a route
// is added to or removed from PRERENDER_ROUTES/CONCEPT_PAGES in meta.ts, add or
// remove the matching rewrite in vercel.json too.
import { readFile, writeFile, mkdir, rm } from 'node:fs/promises'
import { resolve, dirname } from 'node:path'
import { fileURLToPath, pathToFileURL } from 'node:url'
import {
  SITE_URL,
  PRERENDER_ROUTES,
  getRouteMeta,
  faqSchema,
  workCollectionSchema,
  breadcrumbSchema,
  workItemSchema,
  blogPostSchema,
  blogIndexSchema,
  contactPageSchema,
  sitemapEntries,
} from '../src/seo/meta.ts'

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..')
const distIndex = resolve(root, 'dist/index.html')

// Built by `vite build --ssr src/entry-server.tsx --outDir dist/server` (see
// package.json's build script), which must run before this script.
const { render } = await import(pathToFileURL(resolve(root, 'dist/server/entry-server.js')))

function replaceTag(html, pattern, replacement) {
  if (!pattern.test(html)) {
    console.warn(`[prerender] pattern not found, skipping: ${pattern}`)
    return html
  }
  return html.replace(pattern, replacement)
}

function jsonLd(id, value) {
  // Escape "<" so no value can close the script tag early.
  return `<script type="application/ld+json" id="${id}">${JSON.stringify(value).replace(/</g, '\\u003c')}</script>`
}

function buildRoute(template, { page, slug, path }) {
  const meta = getRouteMeta(page, slug)
  let html = template

  html = replaceTag(html, /<title>[\s\S]*?<\/title>/, `<title>${meta.title}</title>`)

  html = replaceTag(
    html,
    /<meta name="description" content="[\s\S]*?" \/>/,
    `<meta name="description" content="${meta.description}" />`
  )

  html = replaceTag(
    html,
    /<meta name="robots" content="[\s\S]*?" \/>/,
    `<meta name="robots" content="${meta.robots ?? 'index,follow,max-image-preview:large,max-snippet:-1,max-video-preview:-1'}" />`
  )

  // The 404 page names no canonical: it stands in for no real URL.
  html = replaceTag(
    html,
    /<link rel="canonical" href="[\s\S]*?" \/>/,
    page === 'notFound' ? '' : `<link rel="canonical" href="${meta.canonical}" />`
  )

  html = replaceTag(
    html,
    /<meta property="og:title" content="[\s\S]*?" \/>/,
    `<meta property="og:title" content="${meta.title}" />`
  )
  html = replaceTag(
    html,
    /<meta property="og:description" content="[\s\S]*?" \/>/,
    `<meta property="og:description" content="${meta.description}" />`
  )
  html = replaceTag(
    html,
    /<meta property="og:type" content="[\s\S]*?" \/>/,
    `<meta property="og:type" content="${meta.ogType}" />`
  )
  html = replaceTag(
    html,
    /<meta property="og:url" content="[\s\S]*?" \/>/,
    `<meta property="og:url" content="${meta.canonical}" />`
  )
  html = replaceTag(
    html,
    /<meta property="og:image" content="[\s\S]*?" \/>/,
    `<meta property="og:image" content="${meta.image}" />`
  )
  html = replaceTag(
    html,
    /<meta property="og:image:alt" content="[\s\S]*?" \/>/,
    `<meta property="og:image:alt" content="${meta.imageAlt}" />`
  )

  html = replaceTag(
    html,
    /<meta name="twitter:title" content="[\s\S]*?" \/>/,
    `<meta name="twitter:title" content="${meta.title}" />`
  )
  html = replaceTag(
    html,
    /<meta name="twitter:description" content="[\s\S]*?" \/>/,
    `<meta name="twitter:description" content="${meta.description}" />`
  )
  html = replaceTag(
    html,
    /<meta name="twitter:image" content="[\s\S]*?" \/>/,
    `<meta name="twitter:image" content="${meta.image}" />`
  )

  // Per-route structured data, in addition to the single entity graph already in the template.
  const extraLd = []
  if (page === 'home') {
    extraLd.push(jsonLd('schema-faq', faqSchema()))
  } else if (page === 'work' && !slug) {
    extraLd.push(jsonLd('schema-work', workCollectionSchema()))
  } else if (page === 'work' && slug) {
    const item = workItemSchema(slug)
    if (item) extraLd.push(jsonLd('schema-work-item', item))
    extraLd.push(
      jsonLd(
        'schema-breadcrumb',
        breadcrumbSchema([
          { name: 'Home', url: SITE_URL },
          { name: 'Work', url: `${SITE_URL}/work` },
          { name: meta.title.replace(' | Nocturnal', ''), url: meta.canonical },
        ])
      )
    )
  }
  if (page === 'blog' && slug) {
    const post = blogPostSchema(slug)
    if (post) extraLd.push(jsonLd('schema-blog-post', post))
    extraLd.push(
      jsonLd(
        'schema-breadcrumb',
        breadcrumbSchema([
          { name: 'Home', url: SITE_URL },
          { name: 'Journal', url: `${SITE_URL}/blog` },
          { name: meta.title.replace(' | Nocturnal Journal', ''), url: meta.canonical },
        ])
      )
    )
  }
  if (page === 'blog' && !slug) extraLd.push(jsonLd('schema-blog', blogIndexSchema()))
  if (page === 'contact') extraLd.push(jsonLd('schema-contact', contactPageSchema()))
  if (extraLd.length) {
    html = html.replace('</head>', `    ${extraLd.join('\n    ')}\n  </head>`)
  }

  // Real rendered page content — not just metadata. Crawlers and JS-disabled
  // visitors now see actual content in <div id="root">, so the old <noscript>
  // fallback (a second, redundant copy of the same information) is removed
  // rather than kept in sync with this.
  const appHtml = render(path)
  html = replaceTag(html, /<div id="root"><\/div>/, `<div id="root">${appHtml}</div>`)
  html = replaceTag(html, /<noscript>[\s\S]*?<\/noscript>\n?\s*/, '')

  // The page's own stylesheet(s) and script, which would otherwise arrive only once
  // its lazy-loaded code runs: without them the prerendered HTML shows unstyled,
  // then jumps into place (layout shift).
  const routeAssets = assetsFor(routeSource(page, slug))
  if (routeAssets) html = html.replace('</head>', `    ${routeAssets}\n  </head>`)

  return html
}

// ── Route assets from Vite's client manifest ───────────────────────────────
const manifestPath = resolve(root, 'dist/.vite/manifest.json')
const manifest = JSON.parse(await readFile(manifestPath, 'utf8'))

/** The source file of the lazy component that renders a route (see App.tsx). */
function routeSource(page, slug) {
  return {
    work: slug ? 'src/components/WorkPage.tsx' : 'src/components/WorkIndex.tsx',
    blog: slug ? 'src/components/BlogPost.tsx' : 'src/components/BlogIndex.tsx',
    renders: 'src/components/RenderGallery.tsx',
    contact: 'src/components/ContactPage.tsx',
    privacy: 'src/components/PrivacyPage.tsx',
    terms: 'src/components/TermsPage.tsx',
    thankYou: 'src/components/ThankYouPage.tsx',
    notFound: 'src/components/NotFoundPage.tsx',
  }[page]
}

/** <link> tags for a chunk's CSS (and its static imports' CSS) plus a modulepreload. */
function assetsFor(source) {
  const entry = source && manifest[source]
  if (!entry) return ''
  const css = new Set()
  const js = new Set([entry.file])
  const seen = new Set()
  const visit = (key) => {
    const chunk = manifest[key]
    if (!chunk || seen.has(key) || chunk.isEntry) return
    seen.add(key)
    chunk.css?.forEach((file) => css.add(file))
    js.add(chunk.file)
    chunk.imports?.forEach(visit)
  }
  visit(source)
  return [
    ...[...css].map((file) => `<link rel="stylesheet" crossorigin href="/${file}">`),
    ...[...js].map((file) => `<link rel="modulepreload" crossorigin href="/${file}">`),
  ].join('\n    ')
}

const template = await readFile(distIndex, 'utf8')

for (const route of PRERENDER_ROUTES) {
  const meta = getRouteMeta(route.page, route.slug)
  if (!meta.outPath) continue
  const outPath = resolve(root, meta.outPath)
  await mkdir(dirname(outPath), { recursive: true })
  await writeFile(outPath, buildRoute(template, route), 'utf8')
  console.log(`[prerender] wrote ${meta.outPath}`)
}

// 404.html — served by Vercel (see vercel.json) with a real HTTP 404, not the SPA shell.
{
  const meta = getRouteMeta('notFound')
  const outPath = resolve(root, meta.outPath)
  await mkdir(dirname(outPath), { recursive: true })
  const html = buildRoute(template, { page: 'notFound', path: '/404' })
  await writeFile(outPath, html, 'utf8')
  console.log(`[prerender] wrote ${meta.outPath}`)
}

// Sitemap — indexable URLs only. lastmod only where a real date exists (journal
// posts); no fabricated lastmod/changefreq/priority anywhere else.
const sitemap =
  '<?xml version="1.0" encoding="UTF-8"?>\n' +
  '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n' +
  sitemapEntries()
    .map(({ loc, lastmod }) => `  <url>\n    <loc>${loc}</loc>${lastmod ? `\n    <lastmod>${lastmod}</lastmod>` : ''}\n  </url>`)
    .join('\n') +
  '\n</urlset>\n'

await writeFile(resolve(root, 'dist/sitemap.xml'), sitemap, 'utf8')
console.log('[prerender] wrote dist/sitemap.xml')

// The server bundle was only needed to render the pages above. Remove it so it is
// never published with the site.
await rm(resolve(root, 'dist/server'), { recursive: true, force: true })
await rm(resolve(root, 'dist/.vite'), { recursive: true, force: true })
console.log('[prerender] removed dist/server')
