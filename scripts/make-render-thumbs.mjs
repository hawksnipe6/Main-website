// Builds the small WebP thumbnails the render gallery grid loads.
// Run after adding or replacing anything in public/renders:
//   node scripts/make-render-thumbs.mjs

import sharp from 'sharp'
import { mkdir, readdir, readFile, writeFile } from 'node:fs/promises'
import { resolve, dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'

const MAX_EDGE = 480 // grid tiles are ~180px wide; this stays sharp on 2x screens

const renderDir = resolve(dirname(fileURLToPath(import.meta.url)), '../public/renders')
const thumbDir = join(renderDir, 'thumbs')

await mkdir(thumbDir, { recursive: true })
const files = (await readdir(renderDir)).filter((f) => f.endsWith('.webp')).sort()

let before = 0
let after = 0
for (const file of files) {
  const input = await readFile(join(renderDir, file))
  const output = await sharp(input)
    .resize({ width: MAX_EDGE, height: MAX_EDGE, fit: 'inside', withoutEnlargement: true })
    .webp({ quality: 76, effort: 6 })
    .toBuffer()
  await writeFile(join(thumbDir, file), output)
  before += input.length
  after += output.length
}

const kb = (n) => `${Math.round(n / 1024)} KB`
console.log(`${files.length} thumbnails written. Full size ${kb(before)} -> thumbnails ${kb(after)}`)
