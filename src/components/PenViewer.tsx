import { useCallback, useEffect, useRef, useState } from 'react'
import styles from './PenViewer.module.css'

// An interactive 3D view of the whole Khandoba pen: bottom topi, barrel, cap with the sword clip, and
// the top topi. A still of this same model shows first. The model and three.js are fetched only when
// the visitor asks for them or, on a desktop with a normal connection, when the section scrolls into
// view, and they arrive as separate chunks, so nothing here weighs on the rest of the page.
//
// The model is the original ~20M-triangle design, simplified to about 1.3M triangles for desktop and
// 0.4M for phones (see public/models and scripts/models), with Draco compression.

const MODEL = { desktop: '/models/pen-desktop.glb', lite: '/models/pen-lite.glb' }
const POSTER = '/models/pen-poster.webp'

type Status = 'idle' | 'loading' | 'ready' | 'error'

type Connection = { saveData?: boolean; effectiveType?: string }

/** Should this device load the model without being asked? */
function mayAutoLoad() {
  if (typeof window === 'undefined') return false
  const conn = (navigator as Navigator & { connection?: Connection }).connection
  if (conn && (conn.saveData || /(^|-)2g$|3g/.test(conn.effectiveType ?? ''))) return false
  return window.matchMedia('(hover: hover) and (pointer: fine) and (min-width: 901px)').matches
}

const useLite = () => window.matchMedia('(max-width: 900px), (pointer: coarse)').matches

/** What a running viewer offers the page: a way to put the view back, and a way to tear it all down. */
type Handle = { reset: () => void; teardown: () => void }

/** Builds the scene inside `host` and resolves with its handle. */
async function start(host: HTMLElement, onProgress: (fraction: number) => void, isCancelled: () => boolean): Promise<Handle | null> {
  const [THREE, { OrbitControls }, { GLTFLoader }, { DRACOLoader }, { studioEnvironment }] = await Promise.all([
    import('three'),
    import('three/addons/controls/OrbitControls.js'),
    import('three/addons/loaders/GLTFLoader.js'),
    import('three/addons/loaders/DRACOLoader.js'),
    import('../lib/studioEnv'),
  ])
  if (isCancelled()) return null

  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches

  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'high-performance' })
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, useLite() ? 1.75 : 2))
  renderer.toneMapping = THREE.ACESFilmicToneMapping
  renderer.toneMappingExposure = 1.05
  renderer.domElement.setAttribute('role', 'img')
  renderer.domElement.setAttribute('aria-label', 'A 3D model of the Khandoba pen, which you can turn with your pointer or the arrow keys')
  renderer.domElement.style.touchAction = 'pan-y' // a vertical swipe still scrolls the page
  host.appendChild(renderer.domElement)

  const scene = new THREE.Scene()
  const pmrem = new THREE.PMREMGenerator(renderer)
  const backdrop = studioEnvironment(THREE)
  scene.environment = pmrem.fromEquirectangular(backdrop).texture
  scene.environmentIntensity = 0.75
  backdrop.dispose()
  const key = new THREE.DirectionalLight(0xffffff, 1.0)
  key.position.set(2.5, 3.5, 2)
  scene.add(key)

  const camera = new THREE.PerspectiveCamera(28, 1, 0.05, 80)

  const draco = new DRACOLoader()
  draco.setDecoderPath('/draco/') // public/draco: served as plain files, which works in dev and in the build
  const loader = new GLTFLoader()
  loader.setDRACOLoader(draco)

  let gltf
  try {
    gltf = await loader.loadAsync(useLite() ? MODEL.lite : MODEL.desktop, (e) => {
      if (e.lengthComputable && e.total) onProgress(e.loaded / e.total)
    })
  } catch (err) {
    renderer.dispose()
    renderer.domElement.remove()
    draco.dispose()
    throw err
  }
  if (isCancelled()) {
    renderer.dispose()
    renderer.domElement.remove()
    draco.dispose()
    return null
  }

  const model = gltf.scene
  scene.add(model)
  const box = new THREE.Box3().setFromObject(model)
  const size = box.getSize(new THREE.Vector3())
  model.position.y -= box.getCenter(new THREE.Vector3()).y // the pen stands on its own axis; only centre it in height
  const halfWidth = Math.max(size.x, size.z) / 2

  // How far back the camera must be for the whole pen to fit the frame, which is tall and thin: its
  // height decides in a tall frame, its width only in a very wide one. A little air is left around it.
  const tanHalf = Math.tan((camera.fov * Math.PI) / 360)
  const fitDistance = () => {
    const aspect = host.clientWidth / Math.max(host.clientHeight, 1) || 1
    return (Math.max(size.y / 2, halfWidth / aspect) / tanHalf) * 1.1 + halfWidth
  }
  const direction = new THREE.Vector3(0.55, 0.22, 0.8).normalize() // a three-quarter view from a little above
  let distance = fitDistance()
  const home = direction.clone().multiplyScalar(distance)
  camera.position.copy(home)

  const controls = new OrbitControls(camera, renderer.domElement)
  controls.enableDamping = true
  controls.dampingFactor = 0.08
  controls.enablePan = false
  controls.zoomToCursor = true // zoom toward whatever the pointer is on, e.g. a topi at either end
  controls.rotateSpeed = 0.8
  controls.minDistance = distance * 0.17
  controls.maxDistance = distance * 1.5
  controls.minPolarAngle = Math.PI * 0.1
  controls.maxPolarAngle = Math.PI * 0.9
  controls.autoRotate = !reduceMotion
  controls.autoRotateSpeed = 1.1
  controls.listenToKeyEvents(host)
  // The wheel zooms only once the visitor has pressed on the model, so passing over it never traps the page scroll.
  controls.enableZoom = false
  const engage = () => { controls.enableZoom = true }
  const release = () => { controls.enableZoom = false }
  // While it zooms, the wheel must not also scroll the page: the site-wide smooth scroll listens on the window.
  const keepWheel = (e: WheelEvent) => { if (controls.enableZoom) e.stopPropagation() }
  renderer.domElement.addEventListener('pointerdown', engage)
  host.addEventListener('pointerleave', release)
  host.addEventListener('wheel', keepWheel)

  // Zooming toward the cursor moves the pivot; keep it on the pen so it can never drift off into space.
  const limit = new THREE.Box3(new THREE.Vector3(-halfWidth, -size.y / 2, -halfWidth), new THREE.Vector3(halfWidth, size.y / 2, halfWidth))
  const pivot = new THREE.Vector3()
  controls.addEventListener('change', () => {
    pivot.copy(controls.target).clamp(limit.min, limit.max)
    if (!pivot.equals(controls.target)) {
      camera.position.add(pivot.clone().sub(controls.target))
      controls.target.copy(pivot)
    }
  })

  // Dev server only (stripped from the build): lets a test script place the camera and read the scene.
  if (import.meta.env.DEV) (window as unknown as { __pen?: object }).__pen = { THREE, scene, camera, controls, renderer, model, key }

  let resumeTimer = 0
  const resumeSpinSoon = (delay: number) => {
    if (reduceMotion) return
    window.clearTimeout(resumeTimer)
    resumeTimer = window.setTimeout(() => { controls.autoRotate = true }, delay)
  }
  // Resetting glides the camera back to where it started. It turns the short way round the pen and
  // never in a straight line, so it cannot cut through the pen. Touching the model stops the glide.
  const GLIDE_MS = 700
  let glide: { from: import('three').Spherical; to: import('three').Spherical; pivot: import('three').Vector3; began: number } | null = null
  controls.addEventListener('start', () => { glide = null; controls.autoRotate = false; window.clearTimeout(resumeTimer) })
  controls.addEventListener('end', () => resumeSpinSoon(3500))

  const reset = () => {
    controls.autoRotate = false
    window.clearTimeout(resumeTimer)
    if (reduceMotion) {
      camera.position.copy(home)
      controls.target.set(0, 0, 0)
      controls.update()
      return
    }
    const from = new THREE.Spherical().setFromVector3(camera.position.clone().sub(controls.target))
    const to = new THREE.Spherical().setFromVector3(home)
    const turn = to.theta - from.theta
    to.theta = from.theta + Math.atan2(Math.sin(turn), Math.cos(turn)) // the short way round
    glide = { from, to, pivot: controls.target.clone(), began: performance.now() }
    resumeSpinSoon(GLIDE_MS + 3500)
  }
  host.addEventListener('dblclick', reset)

  const resize = () => {
    const w = host.clientWidth, h = host.clientHeight
    if (!w || !h) return
    renderer.setSize(w, h, false)
    camera.aspect = w / h
    camera.updateProjectionMatrix()
    // refit for the new shape of the frame, keeping the visitor's angle and how far in they have zoomed
    const next = fitDistance()
    const k = next / distance
    camera.position.sub(controls.target).multiplyScalar(k).add(controls.target)
    distance = next
    home.copy(direction).multiplyScalar(next)
    controls.minDistance = next * 0.17
    controls.maxDistance = next * 1.5
  }
  const ro = new ResizeObserver(resize)
  ro.observe(host)
  resize()

  const ORIGIN = new THREE.Vector3()
  const here = new THREE.Spherical()
  const stepGlide = () => {
    if (!glide) return
    const k = Math.min(1, (performance.now() - glide.began) / GLIDE_MS)
    const e = 1 - (1 - k) ** 3 // eases out
    controls.target.lerpVectors(glide.pivot, ORIGIN, e)
    here.set(
      glide.from.radius + (glide.to.radius - glide.from.radius) * e,
      glide.from.phi + (glide.to.phi - glide.from.phi) * e,
      glide.from.theta + (glide.to.theta - glide.from.theta) * e
    )
    camera.position.setFromSpherical(here).add(controls.target)
    if (k === 1) glide = null
  }

  // Only draw while the model is on screen and the tab is open.
  let onScreen = true
  const tick = () => { stepGlide(); controls.update(); renderer.render(scene, camera) }
  const sync = () => renderer.setAnimationLoop(onScreen && !document.hidden ? tick : null)
  const io = new IntersectionObserver(([entry]) => { onScreen = entry.isIntersecting; sync() })
  io.observe(host)
  document.addEventListener('visibilitychange', sync)
  sync()
  tick()

  const teardown = () => {
    window.clearTimeout(resumeTimer)
    renderer.setAnimationLoop(null)
    io.disconnect()
    ro.disconnect()
    document.removeEventListener('visibilitychange', sync)
    host.removeEventListener('pointerleave', release)
    host.removeEventListener('wheel', keepWheel)
    host.removeEventListener('dblclick', reset)
    renderer.domElement.removeEventListener('pointerdown', engage)
    controls.dispose()
    draco.dispose()
    model.traverse((o) => {
      const mesh = o as import('three').Mesh
      if (mesh.isMesh) {
        mesh.geometry.dispose()
        const mats = Array.isArray(mesh.material) ? mesh.material : [mesh.material]
        mats.forEach((m) => m.dispose())
      }
    })
    scene.environment?.dispose()
    pmrem.dispose()
    renderer.dispose()
    renderer.forceContextLoss()
    renderer.domElement.remove()
  }
  return { reset, teardown }
}

export function PenViewer() {
  const sectionRef = useRef<HTMLElement>(null)
  const stageRef = useRef<HTMLDivElement>(null)
  const handle = useRef<Handle | null>(null)
  const started = useRef(false)
  const cancelled = useRef(false)
  const [status, setStatus] = useState<Status>('idle')
  const [progress, setProgress] = useState(0)

  const load = useCallback(() => {
    const host = stageRef.current
    if (!host || started.current) return
    started.current = true
    setStatus('loading')
    start(host, setProgress, () => cancelled.current)
      .then((h) => {
        if (!h) return
        if (cancelled.current) { h.teardown(); return }
        handle.current = h
        setStatus('ready')
      })
      .catch(() => { started.current = false; setStatus('error') })
  }, [])

  useEffect(() => {
    cancelled.current = false
    const section = sectionRef.current
    let io: IntersectionObserver | undefined
    if (section && mayAutoLoad()) {
      io = new IntersectionObserver(
        ([entry]) => { if (entry.isIntersecting) { load(); io?.disconnect() } },
        { rootMargin: '300px 0px' }
      )
      io.observe(section)
    }
    return () => {
      cancelled.current = true
      io?.disconnect()
      handle.current?.teardown()
      handle.current = null
      started.current = false
    }
  }, [load])

  return (
    <section ref={sectionRef} className={styles.viewer} aria-labelledby="pen-title">
      <div className={styles.text}>
        <p className={styles.kicker}>3D model</p>
        <h2 id="pen-title" className={styles.heading}>The pen, up close</h2>
        <p className={styles.body}>
          Turn it, tilt it and move in on the carving, from the topi at either end to the battle on the barrel. This is the model the pen was made from, simplified so it runs in your browser.
        </p>
        <ul className={styles.how}>
          <li>Drag to turn</li>
          <li>Press, then scroll or pinch to zoom in on a detail</li>
          <li className={styles.fine}>Arrow keys work too</li>
          <li className={styles.fine}>Double-click to reset</li>
        </ul>
      </div>

      <div className={styles.stageWrap}>
        <div ref={stageRef} className={styles.stage} data-ready={status === 'ready' ? '' : undefined} data-cursor-label={status === 'ready' ? 'Drag' : undefined} tabIndex={0}>
          <img className={styles.poster} src={POSTER} width={1000} height={1250} alt="The Khandoba pen standing upright: a silver fountain pen carved with temple ornament, with a domed topi at each end" loading="lazy" decoding="async" />

          {status === 'ready' && (
            <button type="button" className={styles.reset} data-cursor-label="" onClick={() => handle.current?.reset()}>
              <svg viewBox="0 0 16 16" width="14" height="14" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <path d="M2.5 8a5.5 5.5 0 1 0 2.11-4.33" />
                <path d="M4.6 1.2v2.5h2.5" />
              </svg>
              Reset view
            </button>
          )}

          {status !== 'ready' && (
            <div className={styles.overlay}>
              {status === 'loading' ? (
                <p className={styles.state} role="status">
                  Loading the model{progress > 0 ? ` ${Math.round(progress * 100)}%` : ''}
                </p>
              ) : status === 'error' ? (
                <p className={styles.state} role="status">The 3D view could not load on this device.</p>
              ) : (
                <button type="button" className={styles.start} onClick={load}>
                  Explore in 3D
                </button>
              )}
            </div>
          )}
        </div>
      </div>
    </section>
  )
}
