// Builds the web models of the whole Martand pen from its five STL parts. usage:
//   node scripts/models/build-pen.cjs <folder-with-the-STLs> <output-folder> [path/to/blender.exe]
// e.g. node scripts/models/build-pen.cjs "C:/Downloads/stl" public/models
//
// The parts are exported from one assembly, so they already share the pen's axis (Z) and sit end to end:
//   bottom topi, barrel, cap (with the sword clip), top topi. About 20M triangles in all.
// For each part this script
//   1. welds the STL's duplicated corners into a shared-vertex mesh (STL stores every triangle on its own),
//      which the decimator needs;
//   2. sorts the part's pieces into gold and silver (pen-finish.cjs: each part is thousands of separate
//      solids, so a whole piece is either one metal or the other);
//   3. splits each metal into groups of whole pieces and writes each group as a temporary PLY. Splitting cuts
//      nothing open, and it keeps each Blender run small enough for a laptop: one 5M-triangle part would
//      need over 4 GB;
//   4. has Blender (blender-pen.py) simplify each group to its share of the part's triangle budget,
//      once for "desktop" and once for "lite";
// then Blender joins each part's silver pieces into one mesh and its gold pieces into another (named
// "cap.silver", "cap.gold", "barrel.silver" and so on, so the page can tell the parts apart), centres and
// scales the pen, smooths the shading, bakes ambient occlusion into the vertex colours (the carving reads as
// carving instead of as a flat surface) and exports one Draco-compressed GLB per variant with the two metals.
// Needs Node 18+ and Blender 4.2+ (built with 5.3). The five parts take roughly 20 to 40 minutes.
//
// Set PEN_WORK=<folder> to keep the simplified parts between runs: a second run skips every part already
// simplified and only assembles, which takes a couple of minutes. Handy for changing the finish or the baking.
// `require`-ing this file gives the helpers to the preview tool (see weld / describePieces below).
const fs = require('fs')
const os = require('os')
const path = require('path')
const { spawnSync } = require('child_process')
const { isGold } = require('./pen-finish.cjs')

const MAX_GROUP = 1500000 // triangles per Blender run, unless a single piece is bigger than that

// Triangle budgets per part: [desktop, lite]. Big carved parts get more, the thin sword clip less. The page
// flies the camera in until a single figure fills the screen, so the desktop budgets are generous: about 2.1M
// triangles in all, roughly 10 MB once compressed.
const PARTS = [
  { name: 'sword', file: '2 khandoba sword.stl', budget: [90000, 24000] },
  { name: 'topi-bottom', file: '5 khandoba topi.stl', budget: [330000, 72000] },
  { name: 'barrel', file: '4 khandoba barrel.stl', budget: [560000, 92000] },
  { name: 'cap', file: '3 khandoba cap.stl', budget: [700000, 112000] },
  { name: 'topi-top', file: '1 khandoba topi.stl', budget: [480000, 118000] },
]

/** Reads a binary STL and merges identical corners. Returns shared vertices and triangles (no degenerate ones). */
function weld(stlPath) {
  const fd = fs.openSync(stlPath, 'r')
  const size = fs.fstatSync(fd).size
  const head = Buffer.alloc(84); fs.readSync(fd, head, 0, 84, 0)
  const T = head.readUInt32LE(80)
  if (84 + T * 50 !== size) throw new Error(stlPath + ' is not a binary STL')

  const BITS = 25, MASK = (1 << BITS) - 1
  const table = new Int32Array(1 << BITS).fill(-1)
  let cap = 1 << 22
  let pos = new Float32Array(cap * 3)
  let nV = 0
  const idx = new Uint32Array(T * 3)
  const f = new Float32Array(3), bits = new Int32Array(f.buffer)
  const CH = 100000, buf = Buffer.alloc(CH * 50)
  for (let done = 0; done < T;) {
    const n = Math.min(CH, T - done)
    fs.readSync(fd, buf, 0, n * 50, 84 + done * 50)
    for (let i = 0; i < n; i++) {
      for (let v = 0; v < 3; v++) {
        const o = i * 50 + 12 + v * 12
        f[0] = buf.readFloatLE(o); f[1] = buf.readFloatLE(o + 4); f[2] = buf.readFloatLE(o + 8)
        let h = Math.imul(bits[0], 0x9e3779b1) ^ Math.imul(bits[1], 0x85ebca6b) ^ Math.imul(bits[2], 0xc2b2ae35)
        h = (h ^ (h >>> 15)) & MASK
        let id = -1
        for (;;) {
          const e = table[h]
          if (e < 0) break
          if (pos[e * 3] === f[0] && pos[e * 3 + 1] === f[1] && pos[e * 3 + 2] === f[2]) { id = e; break }
          h = (h + 1) & MASK
        }
        if (id < 0) {
          if (nV === cap) { cap *= 2; const p = new Float32Array(cap * 3); p.set(pos); pos = p }
          id = nV++
          pos[id * 3] = f[0]; pos[id * 3 + 1] = f[1]; pos[id * 3 + 2] = f[2]
          table[h] = id
        }
        idx[(done + i) * 3 + v] = id
      }
    }
    done += n
  }
  fs.closeSync(fd)

  // drop triangles that collapsed to a line or point when their corners were merged
  let nT = 0
  for (let t = 0; t < T; t++) {
    const a = idx[t * 3], b = idx[t * 3 + 1], c = idx[t * 3 + 2]
    if (a === b || b === c || a === c) continue
    if (nT !== t) { idx[nT * 3] = a; idx[nT * 3 + 1] = b; idx[nT * 3 + 2] = c }
    nT++
  }
  return { pos, nV, idx, nT, read: T }
}

/** Labels each triangle with the separate solid (connected piece) it belongs to. */
function pieceOfTriangle({ nV, idx, nT }) {
  const parent = new Int32Array(nV)
  for (let i = 0; i < nV; i++) parent[i] = i
  const find = (a) => { while (parent[a] !== a) { parent[a] = parent[parent[a]]; a = parent[a] } return a }
  for (let t = 0; t < nT; t++) {
    const a = find(idx[t * 3]), b = find(idx[t * 3 + 1]), c = find(idx[t * 3 + 2])
    if (a !== b) parent[b] = a
    const c2 = find(c), a2 = find(a)
    if (c2 !== a2) parent[c2] = a2
  }
  const label = new Int32Array(nT)
  for (let t = 0; t < nT; t++) label[t] = find(idx[t * 3])
  return label
}

/** Size and place of every piece: Map from piece label to { tris, min, max, centre, size, radial }. */
function describePieces(mesh, label) {
  const pieces = new Map()
  for (let t = 0; t < mesh.nT; t++) {
    let p = pieces.get(label[t])
    if (!p) { p = { tris: 0, min: [Infinity, Infinity, Infinity], max: [-Infinity, -Infinity, -Infinity] }; pieces.set(label[t], p) }
    p.tris++
    for (let v = 0; v < 3; v++) for (let a = 0; a < 3; a++) {
      const x = mesh.pos[mesh.idx[t * 3 + v] * 3 + a]
      if (x < p.min[a]) p.min[a] = x
      if (x > p.max[a]) p.max[a] = x
    }
  }
  for (const p of pieces.values()) {
    p.centre = p.min.map((m, i) => (m + p.max[i]) / 2)
    p.size = p.max.map((m, i) => m - p.min[i])
    p.radial = Math.hypot(p.centre[0], p.centre[1])
  }
  return pieces
}

/** Writes the triangles of one group as a binary PLY with only the vertices it uses. */
function writePly(file, { pos, nV, idx }, triangles) {
  const remap = new Int32Array(nV).fill(-1)
  let used = 0
  for (const t of triangles) for (let v = 0; v < 3; v++) { const i = idx[t * 3 + v]; if (remap[i] < 0) remap[i] = used++ }
  const verts = Buffer.alloc(used * 12)
  for (let i = 0; i < nV; i++) {
    const r = remap[i]
    if (r < 0) continue
    verts.writeFloatLE(pos[i * 3], r * 12); verts.writeFloatLE(pos[i * 3 + 1], r * 12 + 4); verts.writeFloatLE(pos[i * 3 + 2], r * 12 + 8)
  }
  const faces = Buffer.alloc(triangles.length * 13)
  triangles.forEach((t, n) => {
    const o = n * 13
    faces[o] = 3
    faces.writeInt32LE(remap[idx[t * 3]], o + 1); faces.writeInt32LE(remap[idx[t * 3 + 1]], o + 5); faces.writeInt32LE(remap[idx[t * 3 + 2]], o + 9)
  })
  const header = `ply\nformat binary_little_endian 1.0\nelement vertex ${used}\nproperty float x\nproperty float y\nproperty float z\nelement face ${triangles.length}\nproperty list uchar int vertex_indices\nend_header\n`
  const fd = fs.openSync(file, 'w')
  fs.writeSync(fd, header); fs.writeSync(fd, verts); fs.writeSync(fd, faces)
  fs.closeSync(fd)
}

/** Splits a welded part into gold and silver groups of whole pieces, each roughly MAX_GROUP triangles or fewer. */
function splitIntoGroups(mesh, part, work) {
  const label = pieceOfTriangle(mesh)
  const pieces = describePieces(mesh, label)
  const out = []
  const counts = { gold: 0, silver: 0 }
  for (const metal of ['silver', 'gold']) {
    const mine = [...pieces.entries()].filter(([, p]) => (isGold(part.name, p) ? 'gold' : 'silver') === metal)
    counts[metal] = mine.reduce((n, [, p]) => n + p.tris, 0)
    if (!mine.length) continue
    const groups = Array.from({ length: Math.max(1, Math.ceil(counts[metal] / MAX_GROUP)) }, () => ({ tris: 0, ids: new Set() }))
    for (const [id, p] of mine.sort((a, b) => b[1].tris - a[1].tris)) {
      const g = groups.reduce((best, x) => (x.tris < best.tris ? x : best))
      g.tris += p.tris; g.ids.add(id)
    }
    groups.forEach((g, i) => {
      if (!g.tris) return
      const triangles = []
      for (let t = 0; t < mesh.nT; t++) if (g.ids.has(label[t])) triangles.push(t)
      const name = `${part.name}-${metal}-${i}`
      const file = path.join(work, name + '.ply')
      writePly(file, mesh, triangles)
      out.push({ name, file, part: part.name, metal, tris: g.tris })
    })
  }
  return { groups: out, pieces: pieces.size, counts }
}

function main() {
  const [stlDir, outDir, blenderArg] = process.argv.slice(2)
  if (!stlDir || !outDir) { console.error('usage: node build-pen.cjs <stl-folder> <output-folder> [blender.exe]'); process.exit(1) }
  const BLENDER = blenderArg || 'C:/Program Files/Blender Foundation/Blender 5.3/blender.exe'
  const SCRIPT = path.join(__dirname, 'blender-pen.py')
  const t0 = Date.now()
  const log = (...a) => console.log('PEN', ((Date.now() - t0) / 1000).toFixed(0).padStart(5) + 's', ...a)
  // PEN_WORK keeps the simplified parts (and a manifest of them) so a later run can skip straight to assembling.
  const keep = process.env.PEN_WORK
  const work = keep ? path.resolve(keep) : fs.mkdtempSync(path.join(os.tmpdir(), 'pen-'))
  fs.mkdirSync(work, { recursive: true })
  fs.mkdirSync(outDir, { recursive: true })
  const manifestFile = path.join(work, 'manifest.json')
  const manifest = keep && fs.existsSync(manifestFile) ? JSON.parse(fs.readFileSync(manifestFile, 'utf8')) : { parts: {} }
  // --factory-startup: nothing from the user's own Blender setup (add-ons that open ports, say) joins the run
  const blender = (args) => {
    const r = spawnSync(BLENDER, ['--factory-startup', '-b', '--python', SCRIPT, '--', ...args], { stdio: 'inherit' })
    if (r.status !== 0) throw new Error('Blender failed: ' + args.join(' '))
  }
  const done = (g) => ['desktop', 'lite'].every((v) => fs.existsSync(path.join(work, `${g.name}-${v}.ply`)))

  try {
    const all = []
    for (const p of PARTS) {
      const kept = manifest.parts[p.name]
      if (kept && kept.every(done)) {
        log(p.name, `already simplified (${kept.length} group(s)), skipping`)
        all.push(...kept)
        continue
      }
      const mesh = weld(path.join(stlDir, p.file))
      const { groups, pieces, counts } = splitIntoGroups(mesh, p, work)
      log(p.name, `welded: ${mesh.read} triangles, ${mesh.nV} vertices, ${pieces} pieces; gold ${counts.gold} / silver ${counts.silver} triangles, ${groups.length} group(s)`)
      for (const g of groups) {
        const share = g.tris / mesh.nT
        blender(['part', g.file, path.join(work, g.name), String(Math.round(p.budget[0] * share)), String(Math.round(p.budget[1] * share))])
        fs.unlinkSync(g.file)
        all.push(g)
        log(g.name, 'simplified')
      }
      manifest.parts[p.name] = groups.map(({ name, part, metal, tris }) => ({ name, part, metal, tris }))
      if (keep) fs.writeFileSync(manifestFile, JSON.stringify(manifest, null, 1))
    }
    for (const variant of ['desktop', 'lite']) {
      const out = path.join(outDir, 'pen-' + variant + '.glb')
      blender(['assemble', out, ...all.map((g) => `${g.metal}:${g.part}:${path.join(work, `${g.name}-${variant}.ply`)}`)])
      log(variant, 'written', out, (fs.statSync(out).size / 1048576).toFixed(2) + ' MB')
    }
  } finally {
    if (!keep) fs.rmSync(work, { recursive: true, force: true })
  }
  log('done')
}

module.exports = { PARTS, weld, pieceOfTriangle, describePieces }
if (require.main === module) main()
