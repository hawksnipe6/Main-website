// The local model checker behind `npm run model` (see viewer.html). It opens a .glb or .gltf
// from a file picker, a drop, or a link (?model=/models/pen-lite.glb), and reports what is in it.
// It is not part of the site: the production build never includes it.
import * as THREE from 'three'
import { OrbitControls } from 'three/addons/controls/OrbitControls.js'
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js'
import { DRACOLoader } from 'three/addons/loaders/DRACOLoader.js'
import { MeshoptDecoder } from 'three/addons/libs/meshopt_decoder.module.js'
import { studioEnvironment } from '../src/lib/studioEnv'

const $ = <T extends HTMLElement>(id: string) => document.getElementById(id) as T
const stage = $('stage')

const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'high-performance' })
renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2))
renderer.toneMapping = THREE.ACESFilmicToneMapping
stage.appendChild(renderer.domElement)

const scene = new THREE.Scene()
const pmrem = new THREE.PMREMGenerator(renderer)
const backdrop = studioEnvironment(THREE)
scene.environment = pmrem.fromEquirectangular(backdrop).texture
scene.environmentIntensity = 0.75
backdrop.dispose()
const key = new THREE.DirectionalLight(0xffffff, 1.0)
key.position.set(2.5, 3.5, 2)
scene.add(key)

const camera = new THREE.PerspectiveCamera(30, 1, 0.01, 1000)
// for poking at the scene from the browser console, e.g. __viewer.scene
;(window as unknown as { __viewer: unknown }).__viewer = { THREE, scene, camera, renderer }
const controls = new OrbitControls(camera, renderer.domElement)
controls.enableDamping = true
controls.autoRotate = true
controls.autoRotateSpeed = 1
controls.listenToKeyEvents(window)

const draco = new DRACOLoader()
draco.setDecoderPath('/draco/')
const loader = new GLTFLoader()
loader.setDRACOLoader(draco)
loader.setMeshoptDecoder(MeshoptDecoder)

let model: THREE.Object3D | null = null
let home = new THREE.Vector3(3, 1.5, 4)
const originals = new Map<THREE.Mesh, THREE.Material | THREE.Material[]>()
const normalsMaterial = new THREE.MeshNormalMaterial()
let wireframe = false
let showNormals = false

const fmt = (n: number) => n.toLocaleString('en-US')
const mb = (b: number) => (b / 1048576).toFixed(1) + ' MB'
const say = (text: string, ms = 0) => {
  const el = $('status')
  el.textContent = text
  if (text) el.setAttribute('data-show', ''); else el.removeAttribute('data-show')
  if (ms) window.setTimeout(() => { if (el.textContent === text) say('') }, ms)
}

function resize() {
  const w = window.innerWidth, h = window.innerHeight
  renderer.setSize(w, h, false)
  camera.aspect = w / h
  camera.updateProjectionMatrix()
}
window.addEventListener('resize', resize)
resize()

function applyLook() {
  originals.forEach((material, mesh) => {
    if (showNormals) {
      mesh.material = normalsMaterial
    } else {
      mesh.material = material
      const list = Array.isArray(material) ? material : [material]
      list.forEach((m) => { (m as THREE.MeshStandardMaterial).wireframe = wireframe })
    }
  })
  normalsMaterial.wireframe = wireframe
}

function disposeModel() {
  if (!model) return
  scene.remove(model)
  model.traverse((o) => {
    const mesh = o as THREE.Mesh
    if (!mesh.isMesh) return
    mesh.geometry.dispose()
    const list = Array.isArray(mesh.material) ? mesh.material : [mesh.material]
    list.forEach((m) => m.dispose())
  })
  originals.clear()
  model = null
}

function show(root: THREE.Object3D, name: string, bytes: number, seconds: number) {
  disposeModel()
  model = root
  scene.add(root)

  let tris = 0, verts = 0, meshes = 0
  const materials = new Set<THREE.Material>()
  root.traverse((o) => {
    const mesh = o as THREE.Mesh
    if (!mesh.isMesh) return
    meshes++
    const g = mesh.geometry
    verts += g.attributes.position.count
    tris += (g.index ? g.index.count : g.attributes.position.count) / 3
    originals.set(mesh, mesh.material)
    ;(Array.isArray(mesh.material) ? mesh.material : [mesh.material]).forEach((m) => materials.add(m))
  })

  const box = new THREE.Box3().setFromObject(root)
  const size = box.getSize(new THREE.Vector3())
  const centre = box.getCenter(new THREE.Vector3())
  root.position.sub(centre) // centre it, so it turns on its own middle
  // far enough back that the whole bounding sphere fits, in a tall window as well as a wide one
  const radius = size.length() / 2 || 1
  const aspect = window.innerWidth / Math.max(window.innerHeight, 1)
  const distance = (radius / Math.sin((camera.fov * Math.PI) / 360)) * 1.1 * Math.max(1, 1 / aspect)
  home = new THREE.Vector3(distance * 0.55, distance * 0.22, distance * 0.8)
  camera.near = distance / 500
  camera.far = distance * 50
  camera.updateProjectionMatrix()
  reset()

  $('s-file').textContent = name.length > 26 ? name.slice(0, 24) + '…' : name
  $('s-size').textContent = bytes ? mb(bytes) : '-'
  $('s-tris').textContent = fmt(Math.round(tris))
  $('s-verts').textContent = fmt(verts)
  $('s-meshes').textContent = fmt(meshes) + ' / ' + materials.size
  $('s-dim').textContent = [size.x, size.y, size.z].map((v) => +v.toPrecision(3)).join(' x ')
  $('s-time').textContent = seconds.toFixed(1) + ' s'
  $('empty').setAttribute('data-hide', '')
  applyLook()
  say(meshes > 2000 ? `${fmt(meshes)} separate meshes: that is many draw calls. Merge them before using this on a web page.` : '', 9000)
}

function reset() {
  camera.position.copy(home)
  controls.target.set(0, 0, 0)
  controls.update()
}

async function openBuffer(buffer: ArrayBuffer, name: string, bytes: number, started: number) {
  try {
    const gltf = await loader.parseAsync(buffer, '')
    show(gltf.scene, name, bytes, (performance.now() - started) / 1000)
  } catch (error) {
    say('Could not read this file: ' + (error instanceof Error ? error.message : String(error)))
  }
}

async function openFile(file: File) {
  if (file.size > 150 * 1048576) say(`${mb(file.size)} is very large. Loading it may take a while or run out of memory…`)
  else say('Reading ' + file.name + '…')
  const started = performance.now()
  await openBuffer(await file.arrayBuffer(), file.name, file.size, started)
}

async function openUrl(url: string) {
  say('Loading ' + url + '…')
  const started = performance.now()
  try {
    const res = await fetch(url)
    if (!res.ok) throw new Error(res.status + ' ' + res.statusText)
    const buffer = await res.arrayBuffer()
    await openBuffer(buffer, url.split('/').pop() || url, buffer.byteLength, started)
  } catch (error) {
    say('Could not load ' + url + ': ' + (error instanceof Error ? error.message : String(error)))
  }
}

// controls
$('file').addEventListener('change', (e) => { const f = (e.target as HTMLInputElement).files?.[0]; if (f) openFile(f) })
$('reset').addEventListener('click', reset)
const toggle = (id: string, on: (v: boolean) => void) => {
  const b = $(id)
  b.addEventListener('click', () => { const v = b.getAttribute('aria-pressed') !== 'true'; b.setAttribute('aria-pressed', String(v)); on(v) })
}
toggle('wire', (v) => { wireframe = v; applyLook() })
toggle('normals', (v) => { showNormals = v; applyLook() })
toggle('spin', (v) => { controls.autoRotate = v })
toggle('dark', (v) => { document.body.toggleAttribute('data-dark', v) })
window.addEventListener('keydown', (e) => {
  if (e.key === 'r' || e.key === 'R') reset()
  if (e.key === 'w' || e.key === 'W') $('wire').click()
})

// drag and drop
let depth = 0
window.addEventListener('dragenter', (e) => { e.preventDefault(); depth++; $('drop').setAttribute('data-show', '') })
window.addEventListener('dragleave', () => { if (--depth <= 0) { depth = 0; $('drop').removeAttribute('data-show') } })
window.addEventListener('dragover', (e) => e.preventDefault())
window.addEventListener('drop', (e) => {
  e.preventDefault(); depth = 0; $('drop').removeAttribute('data-show')
  const f = e.dataTransfer?.files?.[0]
  if (f) openFile(f)
})

// models already in public/models, as one-click buttons
const known = ['pen-desktop.glb', 'pen-lite.glb']
Promise.all(known.map((n) => fetch('/models/' + n, { method: 'HEAD' }).then((r) => (r.ok ? n : null)).catch(() => null))).then((found) => {
  for (const name of found) {
    if (!name) continue
    const b = document.createElement('button')
    b.type = 'button'
    b.textContent = name.replace('pen-', '').replace('.glb', '')
    b.addEventListener('click', () => openUrl('/models/' + name))
    $('known').appendChild(b)
  }
})
const param = new URLSearchParams(location.search).get('model')
if (param) openUrl(param)

// frame rate and draw loop
let frames = 0, last = performance.now()
renderer.setAnimationLoop(() => {
  controls.update()
  renderer.render(scene, camera)
  frames++
  const now = performance.now()
  if (now - last > 500) {
    $('s-fps').textContent = Math.round((frames * 1000) / (now - last)) + ' fps'
    $('s-calls').textContent = String(renderer.info.render.calls)
    frames = 0; last = now
  }
})
