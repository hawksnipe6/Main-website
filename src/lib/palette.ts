// Colours for the project case studies. Every page is written as a light palette; its
// dark one is derived from it (same hue, dark ground, light ink, an accent lifted until it
// reads) unless a page overrides parts of it. Both sets are written onto the page as CSS
// variables (--paper-l / --paper-d ...) and the stylesheet picks one from <html data-theme>,
// so there is no flash of the wrong theme and no JavaScript on the way.

export type Palette = { paper: string; ink: string; soft: string; deep: string; onDeep: string; accent: string }

/** Palette key, and the CSS variable name the stylesheets use for it. */
const NAMES: [keyof Palette, string][] = [
  ['paper', 'paper'],
  ['ink', 'ink'],
  ['soft', 'soft'],
  ['deep', 'deep'],
  ['onDeep', 'on-deep'],
  ['accent', 'brand'],
]

const channels = (hex: string) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255)

function toHsl(hex: string): [number, number, number] {
  const [r, g, b] = channels(hex)
  const max = Math.max(r, g, b)
  const min = Math.min(r, g, b)
  const l = (max + min) / 2
  if (max === min) return [0, 0, l]
  const d = max - min
  const s = l > 0.5 ? d / (2 - max - min) : d / (max + min)
  const h = max === r ? (g - b) / d + (g < b ? 6 : 0) : max === g ? (b - r) / d + 2 : (r - g) / d + 4
  return [h * 60, s, l]
}

function toHex(h: number, s: number, l: number): string {
  const f = (n: number) => {
    const k = (n + h / 30) % 12
    const a = s * Math.min(l, 1 - l)
    const c = l - a * Math.max(-1, Math.min(k - 3, 9 - k, 1))
    return Math.round(c * 255)
      .toString(16)
      .padStart(2, '0')
  }
  return `#${f(0)}${f(8)}${f(4)}`
}

function luminance(hex: string) {
  const [r, g, b] = channels(hex).map((v) => (v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4))
  return 0.2126 * r + 0.7152 * g + 0.0722 * b
}

export const contrast = (a: string, b: string) => {
  const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x)
  return (hi + 0.05) / (lo + 0.05)
}

/** The dark version of a light palette. */
export function darkOf(light: Palette, override: Partial<Palette> = {}): Palette {
  const [hue, sat] = toHsl(light.deep)
  const s = Math.min(sat, 0.45)
  const paper = override.paper ?? toHex(hue, s * 0.55, 0.075)
  const ink = override.ink ?? toHex(hue, Math.min(s, 0.2) * 0.8, 0.93)
  const soft = override.soft ?? toHex(hue, s * 0.5, 0.115)
  const deep = override.deep ?? toHex(hue, s * 0.7, 0.17)
  let accent = override.accent
  if (!accent) {
    const [ah, as] = toHsl(light.accent)
    let l = toHsl(light.accent)[2]
    accent = light.accent
    while ((contrast(accent, paper) < 4.6 || contrast(accent, soft) < 4.5) && l < 0.92) {
      l += 0.02
      accent = toHex(ah, as, l)
    }
  }
  return { paper, ink, soft, deep, onDeep: override.onDeep ?? ink, accent }
}

/** CSS custom properties carrying both palettes: --paper-l, --paper-d, --on-deep-l ... */
export function paletteVars(light: Palette, dark: Palette): Record<string, string> {
  const out: Record<string, string> = {}
  for (const [key, name] of NAMES) {
    out[`--${name}-l`] = light[key]
    out[`--${name}-d`] = dark[key]
  }
  return out
}
