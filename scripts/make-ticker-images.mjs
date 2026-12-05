// The home page's selected-work ticker shows a website on a monitor or a laptop. A site's case-study
// screenshot is a whole page (1800 x 5000), far more than a 16:10 screen shows, so cut the top of each
// to size: public/ticker/<slug>.webp, 1100 x 688.
//
//   node scripts/make-ticker-images.mjs
import sharp from 'sharp'
import { mkdir } from 'node:fs/promises'
import { fileURLToPath } from 'node:url'
import path from 'node:path'

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
// A page's own hero can end above the 16:10 mark; `inset` trims the sides so the crop stops at the hero.
const SITES = [{ slug: 'lava-casa', inset: 95 }, { slug: 'anaah' }, { slug: 'pen-lounge' }]
const OUT = { width: 1100, height: 688 } // 16:10

await mkdir(path.join(root, 'public/ticker'), { recursive: true })

for (const { slug, inset = 0 } of SITES) {
  const src = path.join(root, `public/case-studies/${slug}/hero.webp`)
  const { width } = await sharp(src).metadata()
  const out = path.join(root, `public/ticker/${slug}.webp`)
  const info = await sharp(src)
    .extract({ left: inset, top: 0, width: width - 2 * inset, height: Math.round(((width - 2 * inset) * OUT.height) / OUT.width) })
    .resize(OUT.width, OUT.height)
    .webp({ quality: 80 })
    .toFile(out)
  console.log(`${slug}: ${Math.round(info.size / 1024)} KB`)
}

// Medwise is shown as its own scene: the phone on suede (a photograph with the real app on it), at ticker
// size, with its logo cut from the identity sheet (the mark and wordmark, on the sheet's pale blue).
{
  const med = path.join(root, 'public/case-studies/medwise')
  const scene = await sharp(path.join(med, 'search.webp')).resize({ width: 1200 }).webp({ quality: 80 }).toFile(path.join(root, 'public/ticker/medwise.webp'))
  const logo = await sharp(path.join(med, 'logo.webp'))
    .extract({ left: 178, top: 139, width: 290, height: 70 })
    .webp({ quality: 95 })
    .toFile(path.join(root, 'public/ticker/medwise-logo.webp'))
  console.log(`medwise scene: ${Math.round(scene.size / 1024)} KB, logo: ${Math.round(logo.size / 1024)} KB (${logo.width}x${logo.height})`)
}
