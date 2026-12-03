// The page transition: a mosaic of tiles that flips over the screen, one tile at a time in random order.
// coverPage() flips them in over the page that is leaving; revealPage() flips them away again to show the
// page that has arrived. Everything is drawn on one canvas, so a hundred tiles cost next to nothing, and
// the canvas exists only while a transition is on screen.

type Tile = {
  /** Angle of the flip: -90deg and +90deg are edge-on (invisible), 0 lies flat and covers the page. */
  theta: number
  from: number
  to: number
  /** When this tile starts, in ms after the run began. */
  delay: number
  tone: number
  accent: boolean
}

type Run = { began: number; dur: number; ease: (u: number) => number; settle: (completed: boolean) => void }

const QUARTER = Math.PI / 2
const COVER = { spread: 200, dur: 230 }
const REVEAL = { spread: 560, dur: 360 }
const PERSPECTIVE = 0.2 // how much nearer the near edge of a turning tile looks than the far edge
const ACCENT = '#E8612A' // the orange of the loading screen's ripple

const easeOut = (u: number) => 1 - (1 - u) ** 3
const easeInOut = (u: number) => (u < 0.5 ? 4 * u ** 3 : 1 - (-2 * u + 2) ** 3 / 2)

let canvas: HTMLCanvasElement | null = null
let ctx: CanvasRenderingContext2D | null = null
let tiles: Tile[] = []
let cols = 0
let rows = 0
let run: Run | null = null
let frame = 0
let guard = 0
let palette = { tones: ['#0d0d0d', '#1a1a1a', '#2a2a2a'], dark: true }

/** Tiles only play when the visitor can see them and hasn't asked for less motion. */
export const tilesWanted = () =>
  typeof window !== 'undefined' && !document.hidden && !window.matchMedia('(prefers-reduced-motion: reduce)').matches

function fit() {
  if (!canvas) return
  const dpr = Math.min(window.devicePixelRatio || 1, 2)
  canvas.width = Math.round(window.innerWidth * dpr)
  canvas.height = Math.round(window.innerHeight * dpr)
  if (!run) draw()
}

function build() {
  const w = window.innerWidth
  const h = window.innerHeight
  const side = Math.min(110, Math.max(64, Math.round(Math.min(w, h) / 9)))
  cols = Math.ceil(w / side)
  rows = Math.ceil(h / side)
  tiles = Array.from({ length: cols * rows }, () => {
    const r = Math.random()
    return { theta: -QUARTER, from: -QUARTER, to: 0, delay: 0, tone: r < 0.45 ? 0 : r < 0.85 ? 1 : 2, accent: Math.random() < 0.028 }
  })
}

function open() {
  canvas = document.createElement('canvas')
  canvas.setAttribute('aria-hidden', 'true')
  // Over the page, under the navigation (200), so the bar stays put while the page changes behind it.
  Object.assign(canvas.style, { position: 'fixed', inset: '0', width: '100%', height: '100%', zIndex: '195', pointerEvents: 'none' })
  document.body.appendChild(canvas)
  ctx = canvas.getContext('2d')
  build()
  fit()
  window.addEventListener('resize', fit)
}

function close() {
  window.removeEventListener('resize', fit)
  canvas?.remove()
  canvas = null
  ctx = null
  tiles = []
}

function readPalette() {
  const style = getComputedStyle(document.documentElement)
  palette = {
    tones: ['--noc-black', '--noc-grey-1', '--noc-grey-2'].map((name, i) => style.getPropertyValue(name).trim() || palette.tones[i]),
    dark: document.documentElement.getAttribute('data-theme') === 'dark',
  }
}

function draw() {
  const g = ctx
  if (!canvas || !g) return
  const w = window.innerWidth
  const h = window.innerHeight
  const dpr = canvas.width / w
  g.setTransform(dpr, 0, 0, dpr, 0, 0)
  g.clearRect(0, 0, w, h)

  const { tones, dark } = palette
  const tw = w / cols
  const th = h / rows

  tiles.forEach((tile, i) => {
    const lift = Math.cos(tile.theta)
    if (lift < 0.03) return // edge-on
    const turn = Math.sin(tile.theta)
    const cx = (i % cols) * tw + tw / 2
    const cy = Math.floor(i / cols) * th + th / 2
    // A flat tile is drawn a hair larger than its cell so no seam shows between neighbours.
    const bleed = lift > 0.995 ? 0.6 : 0
    const halfH = (th / 2) * lift + bleed
    const far = (tw / 2) * (1 - PERSPECTIVE * Math.abs(turn)) + bleed
    const near = (tw / 2) * (1 + PERSPECTIVE * Math.abs(turn)) + bleed
    // Turning forward (positive), the top edge leaves; arriving (negative), the bottom edge does.
    const top = turn > 0 ? far : near
    const bottom = turn > 0 ? near : far

    g.beginPath()
    g.moveTo(cx - top, cy - halfH)
    g.lineTo(cx + top, cy - halfH)
    g.lineTo(cx + bottom, cy + halfH)
    g.lineTo(cx - bottom, cy + halfH)
    g.closePath()
    g.fillStyle = tile.accent ? ACCENT : tones[tile.tone]
    g.fill()
    if (Math.abs(turn) > 0.02) {
      // The face catches the light as it turns: lighter on one side of the flip, darker on the other.
      const a = 0.28 * Math.abs(turn)
      const light = (turn > 0) === dark
      g.fillStyle = light ? `rgba(255,255,255,${a * 0.6})` : `rgba(0,0,0,${a})`
      g.fill()
    }
  })
}

function shuffled(n: number) {
  const order = Array.from({ length: n }, (_, i) => i)
  for (let i = n - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[order[i], order[j]] = [order[j], order[i]]
  }
  return order
}

function play(mode: 'cover' | 'reveal', instant: boolean): Promise<void> {
  if (!canvas) {
    if (mode === 'reveal') return Promise.resolve() // nothing is covering the page
    open()
  }
  readPalette()
  run?.settle(false) // a transition still playing hands over to this one, tiles where they are

  return new Promise<void>((resolve) => {
    const { spread, dur } = mode === 'cover' ? COVER : REVEAL
    const target = mode === 'cover' ? 0 : QUARTER
    // Evenly spaced start times, shuffled, so the tiles go one after another but in no pattern.
    shuffled(tiles.length).forEach((index, rank) => {
      const tile = tiles[index]
      tile.delay = instant ? 0 : ((rank + Math.random()) / tiles.length) * spread
      if (mode === 'cover' && tile.theta > QUARTER - 0.01) tile.theta = -QUARTER // edge-on either way
      tile.from = tile.theta
      tile.to = target
    })

    const settle = (completed: boolean) => {
      cancelAnimationFrame(frame)
      window.clearTimeout(guard)
      if (run === self) run = null
      if (completed) {
        tiles.forEach((tile) => { tile.theta = target })
        if (mode === 'reveal') close()
        else draw()
      }
      resolve()
    }
    const self: Run = { began: performance.now(), dur: instant ? 1 : dur, ease: mode === 'cover' ? easeOut : easeInOut, settle }
    run = self
    // The timer settles the run if the tab stops drawing frames part way.
    guard = window.setTimeout(() => settle(true), (instant ? 0 : spread) + dur + 500)

    const step = (now: number) => {
      if (run !== self) return
      let busy = false
      for (const tile of tiles) {
        const u = (now - self.began - tile.delay) / self.dur
        tile.theta = tile.from + (tile.to - tile.from) * (u <= 0 ? 0 : u >= 1 ? 1 : self.ease(u))
        if (u < 1) busy = true
      }
      draw()
      if (busy) frame = requestAnimationFrame(step)
      else settle(true)
    }
    frame = requestAnimationFrame(step)
  })
}

/** Flips the tiles in over the page. Resolves once every tile lies flat; the page is hidden by then. */
export const coverPage = (instant = false) => play('cover', instant)

/** Flips the tiles away to show the page behind. Resolves once the last one is gone. */
export const revealPage = () => play('reveal', false)
