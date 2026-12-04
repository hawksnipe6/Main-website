import * as THREE from 'three'

// The photographic studio the pen stands in. Polished metal shows nothing of its own: it shows what is around
// it, so a believable studio is what turns a mesh into a silver pen. This one is built the way a product
// photographer builds one: a white cove, a few softboxes of known brightness, long thin strip lights behind the
// subject that draw bright lines down its edges, and black cards ("flags") that cut dark lines into the
// reflections. It is the same studio on both themes: the pen is one object whether the page is light or dark,
// and only the page behind it changes.
//
// The room is drawn once into a cube map in half-float, so the softboxes can be many times brighter than white,
// which is what gives the highlights their real, hot-white punch after tone mapping.

export type Theme = 'light' | 'dark'

type Panel = {
  /** Where the panel hangs: degrees around the pen (0 is behind the camera) and above the horizon. */
  az: number
  el: number
  d: number
  w: number
  h: number
  /** Brightness, in multiples of white. */
  k: number
  tint?: [number, number, number]
  /** A black card that takes light away rather than adding it. */
  flag?: boolean
}

type Room = { floor: number; wall: number; ceil: number; panels: Panel[] }

const LIGHT: Room = {
  floor: 0.5,
  wall: 0.78,
  ceil: 1.0,
  panels: [
    { az: -36, el: 26, d: 10, w: 8, h: 9, k: 5.5, tint: [1.0, 0.98, 0.94] },
    { az: 54, el: 8, d: 10, w: 6, h: 10, k: 2.4 },
    { az: 122, el: 8, d: 10, w: 1.3, h: 15, k: 14 },
    { az: -122, el: 8, d: 10, w: 1.3, h: 15, k: 14 },
    { az: 0, el: 80, d: 10, w: 10, h: 10, k: 2.4 },
    // flags: dark cards that cut lines into the reflections
    { az: 78, el: 4, d: 9, w: 1.2, h: 12, k: 1, flag: true },
    { az: -82, el: 4, d: 9, w: 1.2, h: 12, k: 1, flag: true },
    { az: 160, el: 0, d: 9, w: 3, h: 12, k: 1, flag: true },
  ],
}

/** A soft-edged rounded rectangle, used as the shape of every light and card. */
function panelShape(): THREE.CanvasTexture {
  const size = 256
  const canvas = document.createElement('canvas')
  canvas.width = canvas.height = size
  const g = canvas.getContext('2d')!
  g.fillStyle = '#000'
  g.fillRect(0, 0, size, size)
  g.shadowColor = '#fff'
  g.shadowBlur = 38
  g.fillStyle = '#fff'
  const pad = 58
  const r = 30
  g.beginPath()
  g.moveTo(pad + r, pad)
  g.arcTo(size - pad, pad, size - pad, size - pad, r)
  g.arcTo(size - pad, size - pad, pad, size - pad, r)
  g.arcTo(pad, size - pad, pad, pad, r)
  g.arcTo(pad, pad, size - pad, pad, r)
  g.closePath()
  g.fill()
  const texture = new THREE.CanvasTexture(canvas)
  texture.colorSpace = THREE.NoColorSpace // an intensity mask, not a picture
  return texture
}

export type Studio = { texture: THREE.Texture; dispose: () => void }

export function buildStudio(renderer: THREE.WebGLRenderer): Studio {
  const room = LIGHT
  const scene = new THREE.Scene()
  const disposables: { dispose: () => void }[] = []

  // The room itself: a big sphere seen from inside, dark at the floor and brighter toward the ceiling.
  const sphere = new THREE.SphereGeometry(40, 48, 24)
  const pos = sphere.getAttribute('position')
  const colors = new Float32Array(pos.count * 3)
  const smooth = (a: number, b: number, v: number) => {
    const t = Math.min(1, Math.max(0, (v - a) / (b - a)))
    return t * t * (3 - 2 * t)
  }
  for (let i = 0; i < pos.count; i++) {
    const t = pos.getY(i) / 40 // -1 at the floor, 1 at the ceiling
    const lower = room.floor + (room.wall - room.floor) * smooth(-0.35, 0.1, t)
    const v = lower + (room.ceil - room.wall) * smooth(0.25, 0.95, t)
    colors[i * 3] = colors[i * 3 + 1] = colors[i * 3 + 2] = v
  }
  sphere.setAttribute('color', new THREE.BufferAttribute(colors, 3))
  const wallMat = new THREE.MeshBasicMaterial({ vertexColors: true, side: THREE.BackSide, toneMapped: false })
  scene.add(new THREE.Mesh(sphere, wallMat))
  disposables.push(sphere, wallMat)

  const shape = panelShape()
  const plane = new THREE.PlaneGeometry(1, 1)
  disposables.push(shape, plane)
  const rad = Math.PI / 180

  for (const p of room.panels) {
    const tint = p.tint ?? [1, 1, 1]
    const material = p.flag
      ? new THREE.MeshBasicMaterial({ color: 0x000000, alphaMap: shape, transparent: true, side: THREE.DoubleSide, toneMapped: false, depthWrite: false })
      : new THREE.MeshBasicMaterial({
          color: new THREE.Color(tint[0] * p.k, tint[1] * p.k, tint[2] * p.k),
          map: shape,
          transparent: true,
          blending: THREE.AdditiveBlending,
          side: THREE.DoubleSide,
          toneMapped: false,
          depthWrite: false,
        })
    const mesh = new THREE.Mesh(plane, material)
    mesh.scale.set(p.w, p.h, 1)
    mesh.position.set(Math.sin(p.az * rad) * Math.cos(p.el * rad), Math.sin(p.el * rad), Math.cos(p.az * rad) * Math.cos(p.el * rad)).multiplyScalar(p.d)
    mesh.lookAt(0, 0, 0)
    scene.add(mesh)
    disposables.push(material)
  }

  const pmrem = new THREE.PMREMGenerator(renderer)
  const target = pmrem.fromScene(scene, 0.025, 0.1, 100)
  pmrem.dispose()
  disposables.forEach((d) => d.dispose())
  return { texture: target.texture, dispose: () => target.dispose() }
}
