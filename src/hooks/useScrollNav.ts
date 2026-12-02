import { useEffect } from 'react'

/**
 * Gives the nav its solid background once the page has scrolled. Most pages scroll
 * the window; a page that scrolls inside its own full-screen panel marks that panel
 * with data-nav-scroll and the panel's scroll counts too.
 */
export function useScrollNav(selector: string, scrolledClass: string) {
  useEffect(() => {
    const el = document.querySelector(selector)
    if (!el) return

    const handler = (event?: Event) => {
      const source = event?.target
      const y = source instanceof HTMLElement && source.hasAttribute('data-nav-scroll') ? source.scrollTop : window.scrollY
      el.classList.toggle(scrolledClass, y > 40)
    }

    // Scroll events from inside an element don't bubble, so listen while capturing.
    document.addEventListener('scroll', handler, { passive: true, capture: true })
    return () => document.removeEventListener('scroll', handler, { capture: true })
  }, [selector, scrolledClass])
}
