import { useEffect, useMemo, type CSSProperties } from 'react'
import { darkOf, paletteVars, type Palette } from '../lib/palette'

/**
 * The colours of a case-study page: its light palette plus a dark one derived from it (or
 * overridden), returned as inline variables for the page's root element. The nav sits
 * outside the page, so both pairs are also put on <html> while the page is open.
 */
export function useStudyColours(palette: Palette, darkOverride?: Partial<Palette>): CSSProperties {
  const dark = useMemo(() => darkOf(palette, darkOverride), [palette, darkOverride])

  useEffect(() => {
    const root = document.documentElement
    root.dataset.caseStudy = ''
    root.style.setProperty('--cs-paper-l', palette.paper)
    root.style.setProperty('--cs-ink-l', palette.ink)
    root.style.setProperty('--cs-paper-d', dark.paper)
    root.style.setProperty('--cs-ink-d', dark.ink)
    return () => {
      delete root.dataset.caseStudy
      for (const name of ['--cs-paper-l', '--cs-ink-l', '--cs-paper-d', '--cs-ink-d']) root.style.removeProperty(name)
    }
  }, [palette, dark])

  return paletteVars(palette, dark) as CSSProperties
}
