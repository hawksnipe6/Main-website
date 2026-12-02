// Builds the WebP images for the /work page, one per project:
// public/work-index/<slug>.webp, all cropped to the same 101:79 frame.
// Run after adding a project or changing its cover:
//   node scripts/make-work-images.mjs

import sharp from 'sharp'
import { mkdir, readFile, writeFile } from 'node:fs/promises'
import { resolve, dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'

const RATIO = 101 / 79 // matches the 808 x 632 covers, so those are not cropped at all
const MAX_WIDTH = 2424 // three times 808; smaller sources are never enlarged

// A project uses its cover, cropped from the centre, unless it is listed here.
// These case-study boards give more pixels than the cover (or, for the ice tray,
// a better shape).
//   position: which side of the source to keep when cropping
//   pad:      extend a plain backdrop in this colour instead of cropping
const OVERRIDES = {
  'audio-1': { source: '/work/audio-1/01.webp' },
  'ice-tray': { source: '/work/ice-tray/01.webp', pad: '#f1f1f1' },
  medwise: { source: '/work/medwise/01.webp' },
  palan: { source: '/work/palan/01.webp', position: 'left' }, // title sits on the left
  'ev-charging': { source: '/work/ev-charging/01.webp', position: 'left' }, // so does this one
}

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..')
const publicDir = join(root, 'public')
const outDir = join(publicDir, 'work-index')

const data = await readFile(join(root, 'src/data/workSamples.ts'), 'utf8')
const projects = [...data.matchAll(/slug: '([^']+)'[\s\S]*?image: '([^']+)'/g)]
  .map(([, slug, cover]) => ({ slug, source: cover, position: 'centre', ...OVERRIDES[slug] }))
  .filter((p) => p.slug !== 'renderfolio') // not shown on /work

await mkdir(outDir, { recursive: true })
let total = 0
for (const { slug, source, position, pad } of projects) {
  // Boards live in assets-src/ (not published); covers and everything else in public/.
  const input = await readFile(source.startsWith('/work/') ? join(root, 'assets-src', source) : join(publicDir, source))
  const meta = await sharp(input).metadata()
  // Padding keeps the full source width; cropping takes the widest 101:79 area inside it.
  const width = Math.min(MAX_WIDTH, meta.width, pad ? meta.width : Math.round(meta.height * RATIO))
  const output = await sharp(input)
    .resize({ width, height: Math.round(width / RATIO), fit: pad ? 'contain' : 'cover', position, background: pad })
    .webp({ quality: 82, effort: 6 })
    .toBuffer()
  await writeFile(join(outDir, `${slug}.webp`), output)
  total += output.length
  console.log(`${slug.padEnd(12)} ${width}x${Math.round(width / RATIO)}  ${Math.round(output.length / 1024)} KB  <- ${source}`)
}
console.log(`${projects.length} images, ${Math.round(total / 1024)} KB total`)
