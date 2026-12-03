import type * as ThreeNamespace from 'three'

/**
 * A soft photographic-studio backdrop for lighting a metal object: a bright sky fading to a grey
 * horizon and a lighter floor, with three large softboxes. Metal shows only what it reflects, so
 * this is what makes silver look like silver. Drawn on a canvas, so it needs no image file.
 * Use it with PMREMGenerator.fromEquirectangular().
 */
export function studioEnvironment(THREE: typeof ThreeNamespace): ThreeNamespace.CanvasTexture {
  const w = 1024
  const h = 512
  const canvas = document.createElement('canvas')
  canvas.width = w
  canvas.height = h
  const ctx = canvas.getContext('2d')!

  // sky, horizon, floor
  const sky = ctx.createLinearGradient(0, 0, 0, h)
  sky.addColorStop(0, '#ffffff')
  sky.addColorStop(0.38, '#c9c9cd')
  sky.addColorStop(0.5, '#8a8a90')
  sky.addColorStop(0.62, '#55555a')
  sky.addColorStop(1, '#c4c4c9')
  ctx.fillStyle = sky
  ctx.fillRect(0, 0, w, h)

  // softboxes: soft ellipses of light at the front-left, behind and right, above the horizon
  const softbox = (x: number, y: number, rx: number, ry: number, strength: number) => {
    ctx.save()
    ctx.translate(x, y)
    ctx.scale(rx / ry, 1)
    const g = ctx.createRadialGradient(0, 0, 0, 0, 0, ry)
    g.addColorStop(0, `rgba(255,255,255,${strength})`)
    g.addColorStop(0.55, `rgba(255,255,255,${strength * 0.7})`)
    g.addColorStop(1, 'rgba(255,255,255,0)')
    ctx.fillStyle = g
    ctx.fillRect(-ry * (rx / ry) * 1.2, -ry * 1.2, ry * (rx / ry) * 2.4, ry * 2.4)
    ctx.restore()
  }
  softbox(w * 0.12, h * 0.3, 150, 90, 1)
  softbox(w * 0.45, h * 0.26, 190, 70, 1)
  softbox(w * 0.8, h * 0.32, 130, 100, 0.95)
  softbox(w * 0.62, h * 0.12, 110, 50, 0.9)

  const texture = new THREE.CanvasTexture(canvas)
  texture.mapping = THREE.EquirectangularReflectionMapping
  texture.colorSpace = THREE.SRGBColorSpace
  return texture
}
