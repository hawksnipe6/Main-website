import * as THREE from 'three'
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js'
import { DRACOLoader } from 'three/addons/loaders/DRACOLoader.js'
import { poseAt, smoothstep } from './chapters'
import { buildStudio, type Studio, type Theme } from './environment'
import { createFinish, dress } from './materials'
import { Post, QUALITY, QUALITY_LITE, type FrameParams, type Quality } from './post'

// The stage: one pen, a studio, a camera that follows the scroll. It owns the canvas and everything drawn in
// it. The page tells it two things (how far through the story the visitor has scrolled, and which theme is on)
// and it does the rest: it turns the pen by itself until the visitor starts to scroll, lets them drag it
// round, carries the camera from one close-up to the next, and stops drawing the moment nothing is moving.

export type StageOptions = {
  host: HTMLElement
  theme: Theme
  /** A phone, a slow connection, or a small machine: the lighter model and lighter effects. */
  lite: boolean
  reducedMotion: boolean
  /** An element laid over exactly the band of the stage the pen is framed in. The page's stylesheet sets its top and
   *  bottom (the nav above, the strip or the words below) and a custom property on it, `--pen-portrait: 1`, says that
   *  the words stand under the pen rather than beside it. Without it a wide screen's nav and strip are assumed. */
  band?: HTMLElement | null
  onProgress: (fraction: number) => void
  isCancelled: () => boolean
  /** Where the camera is along the story (0 to 1) each time it moves, so the words can keep pace with it rather than with the scroll bar. */
  onMove?: (progress: number) => void
}

export type Stage = {
  /** How far the visitor has scrolled through the story, from 0 to 1. */
  setProgress: (progress: number) => void
  setTheme: (theme: Theme) => void
  teardown: () => void
  /** Draws the opening frame at an exact size and returns it as a PNG data URL. For making the poster images. */
  capture: (width: number, height: number) => string
}

const MODEL = { desktop: '/models/pen-desktop.glb', lite: '/models/pen-lite.glb' }
const WORDMARK = '/martand-wordmark.svg'

/** What the page puts over the top and the bottom of the picture on a wide screen: the nav, and the strip with the hint.
 *  On any screen the stylesheet says so itself (see `band` in the options) and places the still by the same numbers,
 *  so the two always agree; these are for a page that does not. */
const TOP_PX = 72
const BOTTOM_PX = 56
/** The narrowest slice of the world the frame may show: the pen's width plus air on both sides. */
const MIN_WIDTH = 1.7
/** The same on a screen held upright, which shows a much narrower slice: the pen may fill more of it. */
const MIN_WIDTH_PORTRAIT = 0.95
/** The title behind the pen on a screen held upright: it has to fit the width, so it is drawn smaller. */
const PORTRAIT_TITLE = 0.6
/** On a screen held upright the words stand below the pen, in a short band, so the close-ups come in a little closer.
 *  The opening shot, which shows the whole pen, is left as it is. */
const portraitFrame = (frame: number) => frame * (0.82 + 0.18 * smoothstep(1.8, 4, frame))

const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v))
const rad = (d: number) => (d * Math.PI) / 180
const damp = (current: number, target: number, rate: number, dt: number) => current + (target - current) * (1 - Math.exp(-rate * dt))

/** The Devanagari title, drawn from its vector file into a texture `width` across: 4096 stays sharp on a 4K screen, half that does on a phone. */
async function loadWordmark(maxAnisotropy: number, width: number): Promise<{ texture: THREE.CanvasTexture; aspect: number } | null> {
  try {
    const image = new Image()
    image.decoding = 'async'
    image.src = WORDMARK
    await image.decode()
    const height = Math.round((width * image.naturalHeight) / image.naturalWidth)
    const canvas = document.createElement('canvas')
    canvas.width = width
    canvas.height = height
    canvas.getContext('2d')!.drawImage(image, 0, 0, width, height)
    const texture = new THREE.CanvasTexture(canvas)
    texture.colorSpace = THREE.SRGBColorSpace
    texture.anisotropy = Math.min(8, maxAnisotropy)
    texture.generateMipmaps = true
    texture.minFilter = THREE.LinearMipmapLinearFilter
    return { texture, aspect: width / height }
  } catch {
    return null
  }
}

export async function createStage(o: StageOptions): Promise<Stage | null> {
  const { host } = o
  const canvas = document.createElement('canvas')
  canvas.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;display:block;outline:none'
  canvas.setAttribute('role', 'img')
  canvas.setAttribute('aria-label', 'A 3D model of the Khandoba pen. Scroll to move the camera along it, or drag to turn it.')

  const renderer = new THREE.WebGLRenderer({ canvas, antialias: false, alpha: false, depth: false, stencil: false, powerPreference: 'high-performance' })
  renderer.autoClear = false
  // The picture is built in half-float, which a few old phones cannot draw into: they keep the still and the words.
  if (!renderer.getContext().getExtension('EXT_color_buffer_float')) {
    renderer.dispose()
    renderer.forceContextLoss()
    throw new Error('This device cannot draw into float textures.')
  }
  const maxAnisotropy = renderer.capabilities.getMaxAnisotropy()

  const scene = new THREE.Scene()
  const camera = new THREE.PerspectiveCamera(30, 1, 0.5, 60)
  const rig = new THREE.Group() // the pen, turned about its own axis
  const lightRig = new THREE.Group() // the direct lights, which swing with the story
  scene.add(rig, lightRig)

  const key = new THREE.DirectionalLight(0xfff3e4, 1.5)
  key.position.set(-3.5, 4.5, 6)
  const rim = new THREE.DirectionalLight(0xdfe9ff, 1.0)
  rim.position.set(5, 2.5, -5)
  lightRig.add(key, rim)

  let theme = o.theme
  let studio: Studio = buildStudio(renderer)
  scene.environment = studio.texture

  const finish = createFinish(o.lite)
  const post = new Post(renderer)

  // ── load the pen ────────────────────────────────────────────────────────────
  const draco = new DRACOLoader()
  draco.setDecoderPath('/draco/') // public/draco: plain files, which works in dev and in the build
  const loader = new GLTFLoader()
  loader.setDRACOLoader(draco)

  const freeModel = (model: THREE.Object3D) =>
    model.traverse((n) => {
      const mesh = n as THREE.Mesh
      if (mesh.isMesh) mesh.geometry.dispose()
    })

  let hi: THREE.Object3D | null = null
  const dispose = (model?: THREE.Object3D, wordmark?: THREE.Mesh) => {
    draco.dispose()
    if (model) freeModel(model)
    if (hi) freeModel(hi)
    if (wordmark) {
      ;(wordmark.material as THREE.MeshBasicMaterial).map?.dispose()
      ;(wordmark.material as THREE.Material).dispose()
      wordmark.geometry.dispose()
    }
    finish.dispose()
    studio.dispose()
    post.dispose()
    renderer.dispose()
    renderer.forceContextLoss()
    canvas.remove()
  }

  // A phone, a slow connection or a small machine gets the light model, a lighter ladder of effects and a smaller title.
  const memory = (navigator as Navigator & { deviceMemory?: number }).deviceMemory
  let forceLite = o.lite || (memory !== undefined && memory <= 4)
  const lite = forceLite

  let gltf
  try {
    const [loaded, wordmark] = await Promise.all([
      loader.loadAsync(MODEL.lite, (e) => {
        if (e.lengthComputable && e.total) o.onProgress(Math.min(1, e.loaded / e.total))
      }),
      loadWordmark(maxAnisotropy, lite ? 2048 : 4096),
    ])
    gltf = { loaded, wordmark }
  } catch (err) {
    dispose()
    throw err
  }
  if (o.isCancelled()) {
    dispose(gltf.loaded.scene)
    return null
  }

  const model = gltf.loaded.scene
  dress(model, finish)
  const box = new THREE.Box3().setFromObject(model)
  model.position.y -= box.getCenter(new THREE.Vector3()).y // the pen stands on its own axis; only centre it in height
  rig.add(model)

  // The full model is five times the weight and, at a wide shot, would be many triangles to a pixel, so the
  // light one carries the opening and the full one is fetched afterwards, in the background, for the close-ups.
  let stopped = false
  let hiReady = false
  let usingHi = false
  let forceHi = false

  const loadFull = async () => {
    try {
      const full = await loader.loadAsync(MODEL.desktop)
      if (stopped || forceLite) { freeModel(full.scene); return }
      dress(full.scene, finish)
      full.scene.position.y -= new THREE.Box3().setFromObject(full.scene).getCenter(new THREE.Vector3()).y
      full.scene.visible = false
      rig.add(full.scene)
      // Upload it to the graphics card now, drawn once into a tiny target while nothing is watching, so the
      // swap at the first close-up is not a stall.
      const probe = new THREE.WebGLRenderTarget(2, 2, { type: THREE.HalfFloatType })
      model.visible = false
      full.scene.visible = true
      renderer.setRenderTarget(probe)
      renderer.render(scene, camera)
      renderer.setRenderTarget(null)
      probe.dispose()
      model.visible = true
      full.scene.visible = false
      hi = full.scene
      hiReady = true
      wake(0.5)
    } catch (err) {
      // the light model carries on
      if (import.meta.env.DEV) console.warn('The full pen model did not load:', err)
    }
  }

  // The title stands well behind the pen, so the camera's moves slide it against the pen, and the lens can blur it.
  let title: THREE.Mesh | null = null
  if (gltf.wordmark) {
    const height = 3.9
    const material = new THREE.MeshBasicMaterial({
      map: gltf.wordmark.texture,
      color: new THREE.Color(0.86, 0.86, 0.86), // a little under full, so the tone curve leaves the amber as it is
      transparent: true,
      opacity: 0,
      alphaTest: 0.01,
      toneMapped: false,
      fog: false,
    })
    title = new THREE.Mesh(new THREE.PlaneGeometry(height * gltf.wordmark.aspect, height), material)
    title.position.set(0, 0.55, -2.4)
    title.visible = false
    scene.add(title)
  }

  // ── sizes, quality ──────────────────────────────────────────────────────────
  const ladder = lite ? QUALITY_LITE : QUALITY
  let quality = lite ? 1 : 0
  let cssW = 1
  let cssH = 1
  const size = new THREE.Vector2()

  // Where the pen is framed: under the nav and above whatever is below it, which the stylesheet decides; and whether
  // the screen is held upright, with the words standing under the pen rather than beside it.
  const layout = { top: TOP_PX, bottom: BOTTOM_PX, portrait: false }
  const readLayout = () => {
    if (!o.band) return
    const stage = host.getBoundingClientRect()
    const band = o.band.getBoundingClientRect()
    layout.top = Math.max(0, band.top - stage.top)
    layout.bottom = Math.max(0, stage.bottom - band.bottom)
    layout.portrait = getComputedStyle(o.band).getPropertyValue('--pen-portrait').trim() === '1'
  }

  const fit = (dprOverride?: number, q: Quality = ladder[quality]) => {
    let dpr = dprOverride ?? Math.min(window.devicePixelRatio || 1, q.dpr)
    if (dprOverride === undefined && q.maxPixels) dpr = Math.min(dpr, Math.sqrt(q.maxPixels / (cssW * cssH)))
    renderer.setPixelRatio(dpr)
    renderer.setSize(cssW, cssH, false)
    renderer.getDrawingBufferSize(size)
    post.setQuality(q)
    post.setSize(size.x, size.y)
    camera.aspect = cssW / cssH
    camera.updateProjectionMatrix()
  }

  const measure = () => {
    cssW = Math.max(1, host.clientWidth)
    cssH = Math.max(1, host.clientHeight)
    readLayout()
    fit()
    wake()
  }

  // ── state ───────────────────────────────────────────────────────────────────
  const reduced = o.reducedMotion
  let progress = 0
  let progressVelocity = 0
  let reported = -1
  let progressTarget = 0
  const OMEGA = reduced ? 16 : 7.5 // how stiffly the camera follows the scroll: it settles in about half a second

  let userYaw = 0
  let userYawVelocity = 0
  let userPitch = 0
  let dragging = false
  let lastTouch = -10 // the last drag
  let lastActivity = performance.now() / 1000 // the last drag, scroll or pointer move: after a while with none, the pen rests
  let pointerX = 0
  let pointerY = 0
  let smoothX = 0
  let smoothY = 0

  let awake = 1
  function wake(seconds = 0.6) {
    awake = Math.max(awake, seconds)
  }

  const bg = new THREE.Color() // updated in place: the frame parameters hold this very object
  const haloColor = new THREE.Color()
  const readTheme = () => {
    const value = getComputedStyle(host).getPropertyValue('--noc-black').trim() || (theme === 'dark' ? '#0D0D0D' : '#F5F4F0')
    bg.set(value)
    haloColor.copy(bg).lerp(new THREE.Color(theme === 'dark' ? '#303030' : '#ffffff'), theme === 'dark' ? 0.6 : 0.75)
    // the pen is lit the same on both themes; only the page behind it, and the glow that sits on that page, change
    scene.environmentIntensity = 0.9
    key.intensity = 0.85
    rim.intensity = 0.55
  }
  readTheme()

  const frame: FrameParams = {
    near: camera.near,
    far: camera.far,
    focus: 10,
    dof: 0,
    bg,
    haloColor,
    halo: 1,
    centre: new THREE.Vector2(0.5, 0.5),
    exposure: 1,
    bloom: 0.16,
    grain: 0.014,
    time: 0,
    fade: new THREE.Vector3(-1, 2, 0.05),
  }

  const target = new THREE.Vector3()
  const right = new THREE.Vector3()
  const projected = new THREE.Vector3()
  const axisPoint = new THREE.Vector3()

  /** Draws one frame of the story at the current state. */
  function draw(dt: number, still = false) {
    // the pose the scroll position asks for
    const pose = poseAt(progress)

    // which model: the light one while the pen is small in the frame, the full one once the camera has come in
    const wantFull = hiReady && !forceLite && (forceHi || pose.frame < (usingHi ? 3.4 : 2.8))
    if (wantFull !== usingHi && hi) {
      usingHi = wantFull
      model.visible = !wantFull
      hi.visible = wantFull
    }

    // the pen: turned about its own axis, then leaned so that its foot swings toward the camera (to show its base)
    rig.rotation.y = rad(pose.yaw + userYaw)
    rig.rotation.x = rad(userPitch * 0.35 - pose.tilt)

    // the lights
    const swing = pose.light + smoothX * 9
    lightRig.rotation.y = rad(swing)
    scene.environmentRotation.set(rad(pose.studioTilt), rad(swing), 0)

    // the camera. `frame` is the height of the pen's length the picture shows in its band, between the nav and what is under it.
    const aspect = cssW / cssH
    const safeTop = layout.top / cssH
    const safeBottom = layout.bottom / cssH
    const safe = Math.max(0.2, 1 - safeTop - safeBottom)
    const visible = layout.portrait
      ? Math.max(portraitFrame(pose.frame) / safe, MIN_WIDTH_PORTRAIT / aspect)
      : Math.max(pose.frame / safe, MIN_WIDTH / aspect)
    const dist = visible / 2 / Math.tan(rad(pose.fov) / 2)
    const az = rad(pose.az + smoothX * 1.5)
    const el = rad(pose.el - smoothY * 1 + userPitch * 0.4)
    const lean = rad(pose.tilt)
    axisPoint.set(0, pose.y * Math.cos(lean), -pose.y * Math.sin(lean)) // the point of the pen's axis the camera looks at, once leaned
    target.copy(axisPoint)
    target.y += ((safeTop - safeBottom) / 2) * visible
    camera.fov = pose.fov
    camera.updateProjectionMatrix()
    camera.position.set(Math.sin(az) * Math.cos(el), Math.sin(el), Math.cos(az) * Math.cos(el)).multiplyScalar(dist).add(target)
    camera.lookAt(target)
    const panScale = layout.portrait ? 0 : clamp((aspect - 1) / 0.6, 0.35, 1) // upright, the words are below, so the pen stays in the middle
    right.set(Math.cos(az), 0, -Math.sin(az))
    const shift = -pose.pan * panScale * visible * aspect
    camera.position.addScaledVector(right, shift)
    target.addScaledVector(right, shift)
    camera.lookAt(target)
    // a slight bank into sideways moves, from the speed at which the pen is crossing the frame; it is zero at rest
    if (!still && !reduced && progressVelocity !== 0) {
      const e = 0.002
      const panRate = ((poseAt(Math.min(1, progress + e)).pan - poseAt(Math.max(0, progress - e)).pan) / (2 * e)) * progressVelocity
      camera.rotateZ(rad(clamp(panRate * 1.6 + 2.5, 0, 5) - 2.5))
    }
    camera.updateMatrixWorld()

    // the title
    if (title) {
      title.scale.setScalar(layout.portrait ? PORTRAIT_TITLE : 1)
      const opacity = clamp(pose.title)
      ;(title.material as THREE.MeshBasicMaterial).opacity = opacity
      title.visible = opacity > 0.004
    }

    // the lens and the backdrop
    frame.focus = dist - pose.surface
    frame.dof = clamp(pose.dof) * (reduced ? 0.6 : 1)
    projected.copy(axisPoint).project(camera)
    frame.centre.set(projected.x * 0.5 + 0.5, projected.y * 0.5 + 0.5)
    // upright, the pen is let go softly (over a twentieth of its band) at the band's edges, so it never runs under the words
    if (layout.portrait) frame.fade.set(safeBottom, 1 - safeTop, 0.05 * safe)
    else frame.fade.set(-1, 2, 0.05)
    frame.halo = theme === 'dark' ? 1 : 0.85
    frame.exposure = 1
    frame.grain = still ? 0 : 0.014
    frame.time += dt
    post.render(scene, camera, frame)
  }

  // ── input ───────────────────────────────────────────────────────────────────
  let lastX = 0
  let lastY = 0
  let lastMove = 0
  const now = () => performance.now() / 1000
  const onDown = (e: PointerEvent) => {
    if (e.pointerType === 'mouse' && e.button !== 0) return
    dragging = true
    userYawVelocity = 0
    lastX = e.clientX
    lastY = e.clientY
    lastMove = now()
    lastTouch = now()
    lastActivity = now()
    host.setPointerCapture(e.pointerId)
    wake(1)
  }
  const onMove = (e: PointerEvent) => {
    lastActivity = now()
    if (e.pointerType === 'mouse') {
      const r = host.getBoundingClientRect()
      pointerX = ((e.clientX - r.left) / r.width) * 2 - 1
      pointerY = ((e.clientY - r.top) / r.height) * 2 - 1
      wake(0.8)
    }
    if (!dragging) return
    const t = now()
    const dt = Math.max(0.001, t - lastMove)
    const dx = e.clientX - lastX
    const dy = e.clientY - lastY
    lastX = e.clientX
    lastY = e.clientY
    lastMove = t
    const turn = dx * 0.34
    userYaw += turn
    userYawVelocity = damp(userYawVelocity, clamp(turn / dt, -420, 420), 18, dt) // what the hand was doing when it let go
    userPitch = clamp(userPitch + dy * 0.12, -24, 24)
    lastTouch = t
    wake(1)
  }
  const onUp = (e: PointerEvent) => {
    if (!dragging) return
    dragging = false
    lastTouch = now()
    if (host.hasPointerCapture(e.pointerId)) host.releasePointerCapture(e.pointerId)
    if (now() - lastMove > 0.08) userYawVelocity = 0 // it had stopped before the hand left
    wake(2)
  }
  const onLeave = () => {
    pointerX = 0
    pointerY = 0
  }
  host.addEventListener('pointerdown', onDown)
  host.addEventListener('pointermove', onMove)
  host.addEventListener('pointerup', onUp)
  host.addEventListener('pointercancel', onUp)
  host.addEventListener('pointerleave', onLeave)
  const removeInput = () => {
    host.removeEventListener('pointerdown', onDown)
    host.removeEventListener('pointermove', onMove)
    host.removeEventListener('pointerup', onUp)
    host.removeEventListener('pointercancel', onUp)
    host.removeEventListener('pointerleave', onLeave)
  }

  const dropFull = () => {
    forceLite = true
    if (hi) {
      model.visible = true
      rig.remove(hi)
      freeModel(hi)
      hi = null
      hiReady = false
      usingHi = false
    }
  }

  // ── the loop ────────────────────────────────────────────────────────────────
  let last = now()
  const born = last
  let visible = true
  let ema = 16
  let slow = 0
  let sinceChange = 0
  let lastDraw = 0
  let raf = 0

  const tick = () => {
    raf = requestAnimationFrame(tick)
    const t = now()
    const dt = Math.min(0.12, t - last)
    last = t
    if (!visible || document.hidden || lost) return

    // the scroll position, followed by a critically damped spring
    const x = progress - progressTarget
    const c = progressVelocity + OMEGA * x
    const decay = Math.exp(-OMEGA * dt)
    progress = progressTarget + (x + c * dt) * decay
    progressVelocity = (progressVelocity - OMEGA * c * dt) * decay
    const moving = Math.abs(progress - progressTarget) > 1e-5 || Math.abs(progressVelocity) > 1e-4
    if (!moving) {
      progress = progressTarget
      progressVelocity = 0
    }
    if (progress !== reported) {
      reported = progress
      o.onMove?.(progress)
    }

    // how much the pen is still "at rest at the top": it turns by itself there and nowhere else
    const top = 1 - smoothstep(0.004, 0.03, progress)
    const quiet = clamp((t - lastTouch - 1.6) / 1.2)
    const rest = 1 - clamp((t - lastActivity - 40) / 4) // after 40 s with nobody there the pen eases to a stop
    const start = smoothstep(0.3, 1.9, t - born) // it eases into its turn when the picture comes alive
    const auto = reduced ? 0 : 11 * top * quiet * rest * start
    if (!dragging) {
      userYaw += (userYawVelocity + auto) * dt
      userYawVelocity *= Math.exp(-dt * 2.6)
      const rate = 3.2 * (1 - top) // once the story is under way, the pen settles back to the pose the scroll asks for
      if (rate > 0.01) {
        userYaw = damp(userYaw, Math.round(userYaw / 360) * 360, rate, dt)
        userYawVelocity = damp(userYawVelocity, 0, rate, dt)
      }
      userPitch = damp(userPitch, 0, top > 0.5 && quiet < 1 ? 0 : 1.6, dt)
    }

    smoothX = damp(smoothX, reduced ? 0 : pointerX, 4, dt)
    smoothY = damp(smoothY, reduced ? 0 : pointerY, 4, dt)

    const active =
      moving ||
      dragging ||
      Math.abs(userYawVelocity) > 0.05 ||
      auto > 0.01 ||
      Math.abs(smoothX - pointerX) > 5e-4 ||
      Math.abs(smoothY - pointerY) > 5e-4 ||
      Math.abs(userPitch) > 0.02
    if (active) wake(0.25)
    if (awake <= 0) return
    awake -= dt

    // A phone has no use for sixty pictures a second of a slow turn: that is drawn at thirty, and everything else at full rate.
    const spinOnly = lite && !moving && !dragging && Math.abs(userYawVelocity) <= 0.05 && Math.abs(userPitch) <= 0.02
    if (spinOnly && t - lastDraw < 0.03) return
    lastDraw = t
    draw(dt)

    // a machine that cannot keep up gets a lighter picture, once, and keeps it
    sinceChange += dt
    if (active && sinceChange > 1.5) {
      ema = ema * 0.92 + dt * 1000 * 0.08
      slow = ema > 27 && !(import.meta.env.DEV && (window as unknown as { __penLock?: boolean }).__penLock) ? slow + 1 : Math.max(0, slow - 1)
      if (slow > 36 && quality < ladder.length - 1) {
        quality = Math.min(ladder.length - 1, quality + (ema > 55 ? 2 : 1)) // a machine far behind skips a step
        slow = 0
        sinceChange = 0
        ema = 16
        if (quality >= 2) dropFull()
        fit()
      }
    }
  }

  const resizeObserver = new ResizeObserver(measure)
  resizeObserver.observe(host)
  const intersection = new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting
    if (visible) { last = now(); wake(0.5) }
  })
  intersection.observe(host)
  measure()

  // Build every shader now, while the still image is on screen, so the first frame the visitor sees is not a stutter.
  await renderer.compileAsync(scene, camera).catch(() => {})
  draw(0)
  // A driver that takes the shaders and then draws nothing would leave the visitor an empty box over the still:
  // look at a few pixels of the first frame, in the same task as the draw, while the buffer still holds it.
  const blank = (() => {
    const gl = renderer.getContext()
    const px = new Uint8Array(4)
    for (const [fx, fy] of [[0.5, 0.5], [0.5, 0.35], [0.5, 0.65], [0.4, 0.5], [0.6, 0.5], [0.5, 0.2], [0.5, 0.8]]) {
      gl.readPixels(Math.floor(size.x * fx), Math.floor(size.y * fy), 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, px)
      if (px[0] + px[1] + px[2] > 0) return false
    }
    return true
  })()
  await new Promise<void>((resolve) => requestAnimationFrame(() => resolve()))
  if (o.isCancelled() || blank) {
    cancelAnimationFrame(raf)
    resizeObserver.disconnect()
    intersection.disconnect()
    removeInput()
    dispose(model, title ?? undefined)
    if (blank) throw new Error('The first frame came out blank.')
    return null
  }
  host.appendChild(canvas)
  raf = requestAnimationFrame(tick)
  const fullTimer = forceLite ? 0 : window.setTimeout(() => { if (!stopped) void loadFull() }, 1200)

  // If the graphics card drops the page's context (a driver reset, too many tabs), stop drawing, and on its return
  // rebuild what lived only on the card.
  let lost = false
  const onLost = (e: Event) => { e.preventDefault(); lost = true }
  const onRestored = () => {
    lost = false
    studio.dispose()
    studio = buildStudio(renderer)
    scene.environment = studio.texture
    fit()
    wake(1)
  }
  canvas.addEventListener('webglcontextlost', onLost)
  canvas.addEventListener('webglcontextrestored', onRestored)

  const stage: Stage = {
    setProgress: (p) => {
      if (Math.abs(p - progressTarget) > 1e-6) lastActivity = performance.now() / 1000
      progressTarget = clamp(p)
      wake(1.2)
    },
    setTheme: (next) => {
      if (next === theme) return
      theme = next
      readTheme()
      wake(0.8)
    },
    teardown: () => {
      stopped = true
      window.clearTimeout(fullTimer)
      canvas.removeEventListener('webglcontextlost', onLost)
      canvas.removeEventListener('webglcontextrestored', onRestored)
      cancelAnimationFrame(raf)
      resizeObserver.disconnect()
      intersection.disconnect()
      removeInput()
      dispose(model, title ?? undefined)
    },
    capture: (width, height) => {
      const saved = { cssW, cssH, progress, userYaw, userPitch, smoothX, smoothY, top: layout.top, bottom: layout.bottom }
      const k = height / cssH // the band is drawn in proportion, as if the window were this big
      cssW = width
      cssH = height
      layout.top *= k
      layout.bottom *= k
      progress = progressTarget
      userYaw = userPitch = smoothX = smoothY = 0
      fit(1, QUALITY[0]) // the best the engine can do, whatever it runs at
      forceHi = true
      draw(0, true)
      forceHi = false
      const url = canvas.toDataURL('image/png') // read in the same task as the draw, while the buffer still holds it
      cssW = saved.cssW
      cssH = saved.cssH
      layout.top = saved.top
      layout.bottom = saved.bottom
      progress = saved.progress
      userYaw = saved.userYaw
      userPitch = saved.userPitch
      smoothX = saved.smoothX
      smoothY = saved.smoothY
      fit()
      wake()
      return url
    },
  }

  if (import.meta.env.DEV) {
    ;(window as unknown as { __pen?: object }).__pen = {
      THREE, scene, camera, renderer, rig, post, finish, frame, stage, model, key, rim,
      state: () => ({ progress, progressTarget, userYaw, userPitch, quality, ema, awake, size: [cssW, cssH], hiReady, usingHi, forceLite, lite, layout: { ...layout }, pixels: [size.x, size.y] }),
      setQuality: (q: number) => { quality = clamp(q, 0, ladder.length - 1); fit(); wake() },
    }
  }
  return stage
}
