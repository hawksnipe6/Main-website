// Builds the social-preview images (Open Graph, 1200 x 630 JPEG) for each work page and the
// render gallery: public/og/work/<slug>.jpg and public/og/renders.jpg.
// WebP previews are skipped by some apps (LinkedIn, some chat apps), so these are JPEG.
// Each one is the project's cover, whole, over a blurred copy of itself.
// Run after adding a project or changing its cover:
//   node scripts/make-og-images.mjs

import sharp from 'sharp'
import { mkdir, readFile, writeFile } from 'node:fs/promises'
import { resolve, dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'

const W = 1200
const H = 630

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..')
const publicDir = join(root, 'public')
const outDir = join(publicDir, 'og', 'work')

async function card(sourcePath) {
  const input = await readFile(join(publicDir, sourcePath))
  const backdrop = await sharp(input)
    .resize({ width: W, height: H, fit: 'cover' })
    .blur(36)
    .modulate({ brightness: 0.92 })
    .toBuffer()
  // the cover itself, never cropped: as tall as the card
  const cover = await sharp(input).resize({ height: H, withoutEnlargement: false }).toBuffer()
  const { width } = await sharp(cover).metadata()
  return sharp(backdrop)
    .composite([{ input: cover, left: Math.max(0, Math.round((W - width) / 2)), top: 0 }])
    .jpeg({ quality: 86, mozjpeg: true })
    .toBuffer()
}

await mkdir(outDir, { recursive: true })

const data = await readFile(join(root, 'src/data/workSamples.ts'), 'utf8')
const projects = [...data.matchAll(/slug: '([^']+)'[\s\S]*?image: '([^']+)'/g)].map(([, slug, image]) => ({ slug, image }))

let total = 0
for (const { slug, image } of projects) {
  const out = await card(image)
  await writeFile(join(outDir, `${slug}.jpg`), out)
  total += out.length
  console.log(`${slug.padEnd(14)} ${Math.round(out.length / 1024)} KB  <- ${image}`)
}

const renders = await card('/renders/render-01.webp')
await writeFile(join(publicDir, 'og', 'renders.jpg'), renders)
total += renders.length
console.log(`renders        ${Math.round(renders.length / 1024)} KB  <- /renders/render-01.webp`)
console.log(`${projects.length + 1} images, ${Math.round(total / 1024)} KB total`)
