// Quick look at how the pen's pieces are classified, without Blender: draws the five STL parts together
// from a few sides, in seconds. Used to tune scripts/models/pen-finish.cjs against the reference video.
//   node scripts/models/preview-pen.cjs <stl-folder> <out.png> [mode] [yaws]
//   mode: finish (default: gold and silver as pen-finish.cjs decides) | size (pieces coloured by triangle count)
//   yaws: viewing angles in degrees around the pen, e.g. 0,90,180,270 (0 looks from +Y, towards the sword side)
// A plain orthographic z-buffer with simple lighting: it shows which piece is which, not the final look.
const path = require('path')
const sharp = require('sharp')
const { PARTS, weld, pieceOfTriangle, describePieces } = require('./build-pen.cjs')
const { isGold } = require('./pen-finish.cjs')

const [stlDir, out, mode = 'finish', yawArg = '0,90,180,270'] = process.argv.slice(2)
if (!stlDir || !out) { console.error('usage: node preview-pen.cjs <stl-folder> <out.png> [finish|size] [yaws]'); process.exit(1) }
const yaws = yawArg.split(',').map(Number)

const PX = 9 // pixels per millimetre
const ZMIN = -78, ZMAX = 74, HALF = 20 // the pen's length and half width in mm
const W = HALF * 2 * PX, H = (ZMAX - ZMIN) * PX

const GOLD = [236, 176, 92], SILVER = [214, 216, 224]
const BUCKETS = [
  [100000, [255, 60, 60]], [20000, [255, 150, 0]], [5000, [255, 235, 0]],
  [1000, [60, 220, 60]], [300, [0, 220, 230]], [0, [150, 150, 150]],
]
const colourOf = (part, p) => {
  if (mode === 'size') return BUCKETS.find(([min]) => p.tris >= min)[1]
  return isGold(part.name, p) ? GOLD : SILVER
}

const views = yaws.map((deg) => {
  const a = (deg * Math.PI) / 180
  return {
    r: [Math.cos(a), Math.sin(a)], f: [-Math.sin(a), Math.cos(a)],
    depth: new Float32Array(W * H).fill(-1e9), rgb: new Uint8Array(W * H * 3).fill(13),
  }
})

function plot(v, ax, ay, az, bx, by, bz, cx, cy, cz, col, lum) {
  const minX = Math.max(0, Math.floor(Math.min(ax, bx, cx))), maxX = Math.min(W - 1, Math.ceil(Math.max(ax, bx, cx)))
  const minY = Math.max(0, Math.floor(Math.min(ay, by, cy))), maxY = Math.min(H - 1, Math.ceil(Math.max(ay, by, cy)))
  if (minX > maxX || minY > maxY) return
  const area = (bx - ax) * (cy - ay) - (by - ay) * (cx - ax)
  let hit = false
  if (area !== 0) {
    for (let y = minY; y <= maxY; y++) {
      for (let x = minX; x <= maxX; x++) {
        const px = x + 0.5, py = y + 0.5
        const w0 = (px - bx) * (cy - by) - (py - by) * (cx - bx)
        const w1 = (px - cx) * (ay - cy) - (py - cy) * (ax - cx)
        const w2 = (px - ax) * (by - ay) - (py - ay) * (bx - ax)
        if (area > 0 ? (w0 < 0 || w1 < 0 || w2 < 0) : (w0 > 0 || w1 > 0 || w2 > 0)) continue
        hit = true
        const z = (w0 * az + w1 * bz + w2 * cz) / area
        const i = y * W + x
        if (z > v.depth[i]) { v.depth[i] = z; v.rgb[i * 3] = col[0] * lum; v.rgb[i * 3 + 1] = col[1] * lum; v.rgb[i * 3 + 2] = col[2] * lum }
      }
    }
  }
  if (!hit) { // smaller than a pixel: still mark the pixel it falls in, so thin detail does not leave holes
    const x = Math.min(W - 1, Math.max(0, Math.floor((ax + bx + cx) / 3))), y = Math.min(H - 1, Math.max(0, Math.floor((ay + by + cy) / 3)))
    const z = (az + bz + cz) / 3, i = y * W + x
    if (z > v.depth[i]) { v.depth[i] = z; v.rgb[i * 3] = col[0] * lum; v.rgb[i * 3 + 1] = col[1] * lum; v.rgb[i * 3 + 2] = col[2] * lum }
  }
}

const t0 = Date.now()
for (const part of PARTS) {
  const mesh = weld(path.join(stlDir, part.file))
  const label = pieceOfTriangle(mesh)
  const pieces = describePieces(mesh, label)
  const colour = new Map([...pieces.entries()].map(([id, p]) => [id, colourOf(part, p)]))
  const { pos, idx, nT } = mesh
  for (let t = 0; t < nT; t++) {
    const i0 = idx[t * 3] * 3, i1 = idx[t * 3 + 1] * 3, i2 = idx[t * 3 + 2] * 3
    const x0 = pos[i0], y0 = pos[i0 + 1], z0 = pos[i0 + 2]
    const ex = pos[i1] - x0, ey = pos[i1 + 1] - y0, ez = pos[i1 + 2] - z0
    const gx = pos[i2] - x0, gy = pos[i2 + 1] - y0, gz = pos[i2 + 2] - z0
    let nx = ey * gz - ez * gy, ny = ez * gx - ex * gz, nz = ex * gy - ey * gx
    const len = Math.hypot(nx, ny, nz) || 1
    nx /= len; ny /= len; nz /= len
    const col = colour.get(label[t])
    for (const v of views) {
      let facing = nx * v.f[0] + ny * v.f[1]
      const sign = facing < 0 ? -1 : 1 // two-sided: a face is lit from whichever side the viewer sees
      facing *= sign
      const key = 0.55 * facing + 0.5 * nz * sign * 1 + -0.25 * (nx * v.r[0] + ny * v.r[1]) * sign
      const lum = Math.min(1, 0.32 + 0.68 * Math.max(0, key))
      const sx = (a) => (pos[a] * v.r[0] + pos[a + 1] * v.r[1] + HALF) * PX
      const sy = (a) => (ZMAX - pos[a + 2]) * PX
      const sd = (a) => pos[a] * v.f[0] + pos[a + 1] * v.f[1]
      plot(v, sx(i0), sy(i0), sd(i0), sx(i1), sy(i1), sd(i1), sx(i2), sy(i2), sd(i2), col, lum)
    }
  }
  console.log(part.name, 'drawn', ((Date.now() - t0) / 1000).toFixed(0) + 's')
}

const sheet = Buffer.alloc(W * views.length * H * 3)
views.forEach((v, k) => {
  for (let y = 0; y < H; y++) sheet.set(v.rgb.subarray(y * W * 3, (y + 1) * W * 3), (y * W * views.length + k * W) * 3)
})
sharp(sheet, { raw: { width: W * views.length, height: H, channels: 3 } }).png().toFile(out).then(() => console.log('wrote', out))
