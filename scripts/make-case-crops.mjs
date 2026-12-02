// Cuts the images used by the product case studies out of each project's original
// presentation boards. The boards are never shown whole on the site, and nothing is
// shown as a raw rectangle: each cut is prepared for the way the page uses it.
//
//   node scripts/make-case-crops.mjs            all projects
//   node scripts/make-case-crops.mjs alivio     one project
//
// Each entry: [output name, source board (assets-src/work/<slug>/NN.webp, kept out of public/ so it is not published), x, y, width, height, options]
// Coordinates are in the board's own pixels (boards are 1400px wide). Output goes to
// public/case-studies/<slug>/<name>.webp at the cut's natural size (never enlarged).
//
// Options
//   paper: '#rrggbb'  remove that paper colour (colour-to-alpha), so a sketch's lines sit
//                     directly on the page instead of on a grey rectangle.
//   patch: [sx, sy, w, h, dx, dy]  paint out baked-in text: copy a softened patch of nearby
//                     background over it.
//   isolate: [x, y]   keep only the object at that point (crop coordinates) and paint the
//                     rest in `paper`, for a mock-up set on a section of the same colour.
//   Screens are cut just inside the phone's metal rim: their black bezel then merges with
//   the page's own phone frame, which also rounds off the corners.
import sharp from 'sharp'
import { mkdir } from 'node:fs/promises'
import { resolve, dirname } from 'node:path'
import { fileURLToPath } from 'node:url'

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..')

const BOARD_GREY = '#f6f6f6'

const CROPS = {
  alivio: [
    // Cut lines run through empty paper, clear of the boards' handwritten notes and arrows.
    ['patch', '10', 75, 200, 725, 515, { paper: BOARD_GREY }],
    ['back-studies', '10', 810, 202, 500, 495, { paper: BOARD_GREY }],
    ['attachment', '10', 90, 712, 1260, 330, { paper: BOARD_GREY }],
    ['tens-forms', '10', 70, 1240, 1290, 555, { paper: BOARD_GREY }],
    ['components', '10', 65, 2040, 1260, 360, { paper: BOARD_GREY }],
    ['neckband', '10', 90, 2405, 1240, 334, { paper: BOARD_GREY }],
    ['sketch-wall', '10', 0, 3010, 1400, 1320],
    ['foam', '10', 0, 4515, 1400, 826],
    ['foam-close', '10', 0, 5334, 1400, 546],
  ],
  sailfish: [
    // Flat screens, for the page's phone frame.
    ['screen-welcome', '01', 167, 139, 352, 752],
    ['screen-booking', '04', 1017, 90, 295, 636],
    ['screen-ticket', '05', 86, 162, 182, 468],
    ['screen-track', '05', 313, 161, 222, 480],
    ['screen-done', '05', 577, 161, 182, 476],
    // Angled mock-ups, set on a background of exactly the board's colour.
    ['signup', '03', 692, 60, 573, 690],
    ['history', '06', 600, 80, 800, 734],
    // The brand tile, cut inside its own rounded corners.
    ['brand', '02', 26, 26, 464, 462],
  ],
  'ev-charging': [
    // Today's charging, in the homes it happens in.
    ['homes', '02', 835, 493, 492, 169],
    // The storyboard's drawings, on the board's own grey (the page is dark, so the ink needs it).
    ['story-use', '10', 617, 644, 303, 193],
    ['story-pay', '10', 992, 644, 299, 193],
    // The product, sketches first. Their sheets are white on the board's dark.
    ['sketch-forms', '08', 55, 130, 490, 380],
    ['sketch-coil', '08', 565, 130, 770, 556],
    ['sketch-render', '08', 565, 705, 770, 490],
    ['sketch-notes', '08', 50, 1205, 1280, 595],
    // The feature diagram: its dark is exactly the page's, so it sits on the page unframed.
    ['device-diagram', '09', 80, 330, 1230, 590],
  ],
  'audio-1': [
    // The finished product, on the board's own light grey (the page matches it, so there is no edge).
    ['product', '07', 650, 30, 640, 385],
    ['render-dark', '09', 0, 0, 1400, 800],
    ['screen', '08', 0, 0, 560, 535],
    // The process: a sketchbook, a worktable, a cardboard model in the hand.
    ['sketchbook', '06', 0, 90, 775, 698],
    ['worktable', '06', 785, 0, 615, 400],
    ['cardboard', '06', 785, 410, 615, 378],
  ],
  osmo: [
    // Foam models on the board's own grey; the page uses the same grey, so there is no edge.
    ['attribute', '09', 55, 80, 1295, 690],
    // The top of the render, above the board's title bar.
    ['body-top', '01', 0, 0, 1400, 296],
  ],
  bedizen: [
    ['render', '10', 0, 0, 1400, 812],
    // Line drawings and a diagram on the board's white, which becomes the page's paper.
    ['ear-diagram', '02', 80, 60, 420, 420, { paper: '#ffffff' }],
    ['heads-sketch', '08', 225, 95, 940, 140, { paper: '#ffffff' }],
    ['heads-photos', '08', 225, 238, 940, 475],
    ['exploded', '09', 80, 70, 1160, 570, { paper: '#ffffff' }],
  ],
  'ice-tray': [
    // The board's light grey is exactly the page's, so these sit on the page with no edge.
    ['views', '08', 60, 120, 1300, 560],
    ['exploded', '06', 100, 60, 1190, 670],
    ['colourways', '07', 40, 70, 1320, 650],
    // Line work on the board's white, which becomes the page's paper.
    ['usability', '07', 90, 930, 1210, 640, { paper: '#ffffff' }],
    ['analysis', '04', 100, 100, 1200, 320, { paper: '#ffffff' }],
    ['sketches', '05', 700, 35, 640, 690, { paper: '#ffffff' }],
  ],
  palan: [
    // The brand, cut inside its own rounded corners.
    ['brand-logo', '03', 120, 92, 1160, 356],
    ['brand-tagline', '03', 120, 1076, 1160, 314],
    // Line illustrations on the board's white, which becomes the page's paper.
    ['plants', '05', 100, 70, 1130, 810, { paper: '#ffffff' }],
    ['people', '05', 100, 900, 1200, 330, { paper: '#ffffff' }],
    ['artwork', '05', 112, 1330, 570, 598],
    ['ideation', '04', 105, 70, 1190, 600, { paper: '#ffffff' }],
    ['models', '04', 112, 710, 1175, 214],
    ['final-1', '04', 112, 1160, 322, 452],
    ['final-2', '04', 522, 1160, 356, 452],
    ['final-3', '04', 965, 1160, 322, 452],
    ['field-row', '06', 118, 108, 1164, 484],
    ['field-tree', '06', 118, 672, 1164, 1150],
    ['field-spool', '06', 118, 3413, 1164, 1540],
  ],
  medwise: [
    // Key visuals and brand tiles, cut inside their own rounded corners.
    ['hero', '04', 0, 0, 1400, 789],
    ['logo', '05', 32, 28, 650, 350],
    ['appicon', '05', 720, 28, 654, 350],
    ['billboard', '05', 32, 411, 1340, 350],
    ['search', '07', 0, 0, 1400, 789],
    // The angled screen sheet, shown as full-width bands on its own navy.
    ['wireframes', '09', 0, 70, 1400, 1080],
    ['screens-a', '09', 0, 1250, 1400, 950],
    ['screens-b', '09', 0, 2200, 1400, 1285],
  ],
}

const hex = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16))

/** GIMP-style colour-to-alpha: the paper becomes transparent, ink keeps its colour. */
async function paperToAlpha(input, paper) {
  const [pr, pg, pb] = hex(paper)
  const { data, info } = await input.ensureAlpha().raw().toBuffer({ resolveWithObject: true })
  const ref = [pr, pg, pb]
  for (let i = 0; i < data.length; i += 4) {
    let a = 0
    for (let c = 0; c < 3; c++) {
      const v = data[i + c]
      const b = ref[c]
      const ac = v < b ? (b - v) / b : v > b ? (v - b) / (255 - b) : 0
      if (ac > a) a = ac
    }
    if (a < 0.05) {
      data[i + 3] = 0
      continue
    }
    for (let c = 0; c < 3; c++) {
      const v = data[i + c]
      data[i + c] = Math.max(0, Math.min(255, Math.round((v - ref[c]) / a + ref[c])))
    }
    data[i + 3] = Math.round(a * 255)
  }
  return sharp(data, { raw: { width: info.width, height: info.height, channels: 4 } })
}

/**
 * Keep only the object around `seed` (crop coordinates): every pixel that differs from
 * the board colour and is connected to the seed survives; anything else (another phone,
 * a hand-drawn arrow, a caption) is painted over in the board colour.
 */
async function isolate(input, [sx, sy], paper, threshold = 26) {
  const [pr, pg, pb] = hex(paper)
  const { data, info } = await input.removeAlpha().raw().toBuffer({ resolveWithObject: true })
  const { width: W, height: H } = info
  const solid = new Uint8Array(W * H)
  for (let i = 0, p = 0; p < W * H; i += 3, p++) {
    solid[p] = Math.abs(data[i] - pr) + Math.abs(data[i + 1] - pg) + Math.abs(data[i + 2] - pb) > threshold ? 1 : 0
  }
  const keep = new Uint8Array(W * H)
  const stack = [sy * W + sx]
  while (stack.length) {
    const p = stack.pop()
    if (keep[p] || !solid[p]) continue
    keep[p] = 1
    const x = p % W
    if (x > 0) stack.push(p - 1)
    if (x < W - 1) stack.push(p + 1)
    if (p >= W) stack.push(p - W)
    if (p < W * (H - 1)) stack.push(p + W)
  }
  for (let i = 0, p = 0; p < W * H; i += 3, p++) {
    if (keep[p]) continue
    // Soft shadows next to the kept object stay; everything else becomes paper.
    data[i] = pr
    data[i + 1] = pg
    data[i + 2] = pb
  }
  return sharp(data, { raw: { width: W, height: H, channels: 3 } })
}

const only = process.argv.slice(2)
for (const [slug, list] of Object.entries(CROPS)) {
  if (only.length && !only.includes(slug)) continue
  const outDir = resolve(root, 'public/case-studies', slug)
  await mkdir(outDir, { recursive: true })
  for (const [name, board, left, top, width, height, opts = {}] of list) {
    const src = resolve(root, 'assets-src/work', slug, `${board}.webp`)
    const meta = await sharp(src).metadata()
    const w = Math.min(width, meta.width - left)
    const h = Math.min(height, meta.height - top)
    let img = sharp(src).extract({ left, top, width: w, height: h })
    if (opts.patch) {
      // Paint over baked-in text with a softened copy of nearby background: [sx, sy, w, h, dx, dy].
      const [sx, sy, pw, ph, dx, dy] = opts.patch
      const base = await img.png().toBuffer()
      const piece = await sharp(base).extract({ left: sx, top: sy, width: pw, height: ph }).blur(6).toBuffer()
      img = sharp(await sharp(base).composite([{ input: piece, left: dx, top: dy }]).png().toBuffer())
    }
    if (opts.isolate) img = await isolate(img, opts.isolate, opts.paper, opts.threshold)
    else if (opts.paper) img = await paperToAlpha(img, opts.paper)
    await img.webp({ quality: 86, alphaQuality: 90, effort: 6 }).toFile(resolve(outDir, `${name}.webp`))
    console.log(`${slug}/${name}.webp  ${w}x${h}${opts.isolate ? '  isolated' : opts.paper ? '  paper removed' : ''}`)
  }
}
