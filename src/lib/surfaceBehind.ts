// Whether the page is light or dark right behind a point. A control that floats over the page (the back-to-top
// arrow) cannot take its colour from the theme alone: a section can be dark whatever the theme is (Coming soon is),
// and a website case study wears its client's colours. So it asks what is actually painted behind it.
//
// It looks straight down at the point, takes the background colours of everything stacked there from the top
// down, and stops when they are opaque. A picture or a video on the way means the colour cannot be told, and the
// answer is `null`, so the caller keeps its default.

export type Surface = 'light' | 'dark'

type Rgba = [number, number, number, number]

let probe: CanvasRenderingContext2D | null | undefined
const parsed = new Map<string, Rgba>()

/** Any CSS colour (hex, rgb(), color-mix(), oklch()...) as sRGB bytes, and an alpha from 0 to 1. */
function toRgba(css: string): Rgba {
  const known = parsed.get(css)
  if (known) return known
  if (probe === undefined) {
    const canvas = document.createElement('canvas')
    canvas.width = canvas.height = 1
    probe = canvas.getContext('2d', { willReadFrequently: true })
  }
  let out: Rgba = [0, 0, 0, 0]
  if (probe) {
    probe.clearRect(0, 0, 1, 1)
    probe.fillStyle = '#000' // an unreadable colour leaves the last one in place, so start from a known one
    probe.fillStyle = css
    probe.fillRect(0, 0, 1, 1)
    const d = probe.getImageData(0, 0, 1, 1).data
    out = [d[0], d[1], d[2], d[3] / 255]
  }
  parsed.set(css, out)
  return out
}

const linear = (byte: number) => {
  const c = byte / 255
  return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4
}

/** The luminance at which black and white are equally easy to read on a surface. */
const MIDPOINT = 0.18

/**
 * @param ignore a control to look through, usually the one asking
 * @returns `null` when a picture or video is behind the point, or nothing opaque is
 */
export function surfaceBehind(x: number, y: number, ignore: Element | null): Surface | null {
  let r = 0
  let g = 0
  let b = 0
  let open = 1 // how much of what lies further back still shows through

  for (const el of document.elementsFromPoint(x, y)) {
    if (ignore && ignore.contains(el)) continue
    const style = getComputedStyle(el)
    if (style.display === 'none' || style.visibility === 'hidden') continue
    const opacity = Number(style.opacity)
    if (opacity < 0.05) continue

    // Pictures, video and background images cover what is behind them, in tones this cannot read.
    const picture =
      el instanceof HTMLImageElement || el instanceof HTMLVideoElement || el instanceof HTMLCanvasElement || el instanceof HTMLIFrameElement ||
      /url\(/.test(style.backgroundImage)
    if (picture && open > 0.5) return null

    if (style.backgroundColor === 'rgba(0, 0, 0, 0)' || style.backgroundColor === 'transparent') continue
    const [cr, cg, cb, ca] = toRgba(style.backgroundColor)
    const a = ca * opacity
    if (a < 0.02) continue
    r += cr * a * open
    g += cg * a * open
    b += cb * a * open
    open *= 1 - a
    if (open < 0.04) break
  }

  if (open > 0.5) return null
  const covered = 1 - open
  const luminance = 0.2126 * linear(r / covered) + 0.7152 * linear(g / covered) + 0.0722 * linear(b / covered)
  return luminance < MIDPOINT ? 'dark' : 'light'
}
