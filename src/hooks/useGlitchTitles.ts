import { useEffect } from 'react'

// Glitch text in Jacquarda Bastarda (a pixel blackletter). One routine, two uses:
//
//  data-glitch    a title, the footer wordmark. The first time it scrolls into view its
//                 letters flicker through random characters, lock in from left to right and
//                 settle into the element's own type.
//  data-flicker   a link. When the pointer enters, its letters flicker for a moment.
//
// The page's own text is untouched: it is plain text in the HTML, and the effect only
// borrows it for about a second. Nothing runs for visitors who ask for reduced motion.
//
//   data-glitch="pending"  waiting to be seen (hidden, so the finished title never flashes)
//   data-glitch="running"  playing
//   data-glitch="done"     finished, or skipped

const POOL = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789'

type Timing = {
  tick: number // ms between redraws: a stutter, not a smooth 60 frames a second
  hold: number // ms of pure noise before the first letter can lock
  perChar: number // ms between one letter locking in and the next
  maxSpan: number // ms the locking-in takes at most, however long the text
  jitter: boolean // whether the whole element tears sideways now and then
}

const TITLE: Timing = { tick: 58, hold: 260, perChar: 58, maxSpan: 1000, jitter: true }
const HOVER: Timing = { tick: 46, hold: 0, perChar: 30, maxSpan: 360, jitter: false }

const pick = () => POOL[Math.floor(Math.random() * POOL.length)]

/**
 * Scramble one text node of `el`, then put it back exactly as it was. Every letter
 * keeps its measured width and the element's line height, so nothing moves while the
 * letters (set in another face) change.
 */
function scramble(el: HTMLElement, node: Text, timing: Timing, done: () => void) {
  const text = node.textContent ?? ''
  const range = document.createRange()
  const widths: number[] = []
  for (let i = 0; i < text.length; i++) {
    range.setStart(node, i)
    range.setEnd(node, i + 1)
    widths.push(range.getBoundingClientRect().width)
  }
  if (!text.trim() || widths.every((w) => w === 0)) return done()

  const style = getComputedStyle(el)
  const lineHeight = style.lineHeight === 'normal' ? parseFloat(style.fontSize) * 1.2 : parseFloat(style.lineHeight)
  el.style.setProperty('--glitch-lh', `${lineHeight}px`)

  // Words stay whole (so lines wrap where they always did); each letter gets its measured width.
  type Cell = { node: HTMLElement; final: string; lockAt: number; locked: boolean }
  const cells: Cell[] = []
  const holder = document.createElement('span')
  holder.className = 'glitch-run'
  holder.setAttribute('aria-hidden', 'true')
  let index = 0
  for (const part of text.split(/(\s+)/)) {
    if (!part) continue
    if (/^\s+$/.test(part)) {
      holder.append(document.createTextNode(part))
      index += part.length
      continue
    }
    const word = document.createElement('span')
    word.className = 'glitch-w'
    for (const char of part) {
      const cell = document.createElement('span')
      cell.className = 'glitch-c'
      cell.textContent = char
      cell.style.width = `${widths[index]}px`
      word.append(cell)
      cells.push({ node: cell, final: char, lockAt: 0, locked: false })
      index += char.length
    }
    holder.append(word)
  }

  const labelled = el.hasAttribute('aria-label')
  if (!labelled) el.setAttribute('aria-label', text.trim())
  node.replaceWith(holder)

  const step = Math.min(timing.perChar, timing.maxSpan / Math.max(1, cells.length))
  const start = performance.now()
  cells.forEach((cell, i) => {
    cell.lockAt = timing.hold + i * step + Math.random() * timing.perChar * 2.4
  })

  const finish = () => {
    holder.replaceWith(node)
    if (!labelled) el.removeAttribute('aria-label')
    el.removeAttribute('data-jitter')
    el.style.removeProperty('--glitch-lh')
    done()
  }

  const frame = () => {
    const t = performance.now() - start
    let waiting = 0
    for (const cell of cells) {
      if (cell.locked) continue
      if (t >= cell.lockAt) {
        cell.locked = true
        cell.node.textContent = cell.final
        cell.node.removeAttribute('data-s')
      } else {
        waiting++
        cell.node.textContent = pick()
        cell.node.setAttribute('data-s', '')
      }
    }
    // Now and then the whole title tears sideways for one frame.
    if (timing.jitter && waiting && Math.random() < 0.38) el.dataset.jitter = String(1 + Math.floor(Math.random() * 3))
    else el.removeAttribute('data-jitter')
    window.setTimeout(waiting ? frame : finish, timing.tick)
  }
  frame()
}

const firstText = (el: HTMLElement) =>
  Array.from(el.childNodes).find((n): n is Text => n.nodeType === Node.TEXT_NODE && !!n.textContent?.trim())

/** A title or wordmark: plain text, played once. */
function playTitle(el: HTMLElement) {
  const only = el.childNodes.length === 1 ? el.firstChild : null
  if (!only || only.nodeType !== Node.TEXT_NODE) {
    el.dataset.glitch = 'done'
    return
  }
  el.dataset.glitch = 'running'
  scramble(el, only as Text, TITLE, () => {
    el.dataset.glitch = 'done'
  })
}

/** A link: its text flickers while the pointer is on it. */
function flicker(el: HTMLElement) {
  const node = firstText(el)
  if (!node || el.dataset.flickering !== undefined) return
  el.dataset.flickering = ''
  scramble(el, node, HOVER, () => el.removeAttribute('data-flickering'))
}

/**
 * data-glitch-near: once its reveal is done, the letters close to the pointer
 * (within `radius` px of their centre) keep scrambling while it hovers, and settle
 * as it moves away. The letters are split into fixed-width cells on first use.
 */
function nearGlitch(el: HTMLElement) {
  type Cell = { node: HTMLElement; final: string }
  let cells: Cell[] | null = null
  let pointer: { x: number; y: number } | null = null
  let timer = 0
  const radius = () => Number(el.dataset.glitchNear) || 160

  const split = () => {
    const node = el.firstChild
    if (!node || node.nodeType !== Node.TEXT_NODE || el.childNodes.length !== 1) return null
    const text = node.textContent ?? ''
    const range = document.createRange()
    const style = getComputedStyle(el)
    const lineHeight = style.lineHeight === 'normal' ? parseFloat(style.fontSize) * 1.2 : parseFloat(style.lineHeight)
    el.style.setProperty('--glitch-lh', `${lineHeight}px`)
    const holder = document.createElement('span')
    holder.className = 'glitch-run'
    const out: Cell[] = []
    for (let i = 0; i < text.length; i++) {
      range.setStart(node, i)
      range.setEnd(node, i + 1)
      const cell = document.createElement('span')
      cell.className = 'glitch-c'
      cell.textContent = text[i]
      cell.style.width = `${range.getBoundingClientRect().width}px`
      holder.append(cell)
      out.push({ node: cell, final: text[i] })
    }
    node.replaceWith(holder)
    return out
  }

  const frame = () => {
    timer = 0
    if (!cells) return
    let active = false
    for (const cell of cells) {
      const r = cell.node.getBoundingClientRect()
      const d = pointer ? Math.hypot(r.left + r.width / 2 - pointer.x, r.top + r.height / 2 - pointer.y) : Infinity
      // Nearer letters change more often.
      if (d < radius() && Math.random() < 1 - (d / radius()) * 0.6) {
        cell.node.textContent = pick()
        cell.node.setAttribute('data-s', '')
        active = true
      } else if (cell.node.hasAttribute('data-s')) {
        cell.node.textContent = cell.final
        cell.node.removeAttribute('data-s')
      }
    }
    if (active || pointer) timer = window.setTimeout(frame, 60)
  }

  const move = (e: PointerEvent) => {
    if (e.pointerType !== 'mouse' || el.dataset.glitch === 'pending' || el.dataset.glitch === 'running') return
    if (!cells) cells = split()
    pointer = { x: e.clientX, y: e.clientY }
    if (!timer) frame()
  }
  const leave = () => {
    pointer = null
    if (!timer) frame()
  }
  el.addEventListener('pointermove', move)
  el.addEventListener('pointerleave', leave)
  return () => {
    window.clearTimeout(timer)
    el.removeEventListener('pointermove', move)
    el.removeEventListener('pointerleave', leave)
  }
}

// `ready` is false while a prerendered page is still being hydrated: its text must not be touched until then.
export function useGlitchTitles(ready = true) {
  useEffect(() => {
    if (!ready || typeof window === 'undefined' || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return

    // Have the font ready before the first title needs it.
    document.fonts?.load("1em 'Jacquarda Bastarda 9'", 'Aa').catch(() => {})

    const armed = new WeakSet<Element>()
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (!entry.isIntersecting) continue
          observer.unobserve(entry.target)
          playTitle(entry.target as HTMLElement)
        }
      },
      { threshold: 0.6, rootMargin: '0px 0px -6% 0px' }
    )

    const arm = (el: HTMLElement) => {
      if (armed.has(el) || el.dataset.glitch === 'done' || el.dataset.glitch === 'running') return
      armed.add(el)
      el.dataset.glitch = 'pending'
      observer.observe(el)
    }
    const scan = (root: ParentNode) => root.querySelectorAll<HTMLElement>('[data-glitch]').forEach(arm)

    scan(document)
    // Pages are loaded on demand, so watch for titles that arrive later.
    const mutations = new MutationObserver((records) => {
      for (const record of records) {
        record.addedNodes.forEach((node) => {
          if (!(node instanceof HTMLElement)) return
          if (node.matches('[data-glitch]')) arm(node)
          scan(node)
        })
      }
    })
    mutations.observe(document.body, { childList: true, subtree: true })

    // Links flicker on a mouse, never on touch.
    const mouse = window.matchMedia('(hover: hover) and (pointer: fine)').matches
    const over = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse') return
      const el = (e.target as Element).closest?.('[data-flicker]') as HTMLElement | null | undefined
      if (!el || (e.relatedTarget instanceof Node && el.contains(e.relatedTarget))) return
      flicker(el)
    }
    if (mouse) document.addEventListener('pointerover', over)

    // Pointer-radius glitch (the footer wordmark). Armed once per element.
    const nearDone = new WeakSet<Element>()
    const stops: (() => void)[] = []
    const armNear = () =>
      document.querySelectorAll<HTMLElement>('[data-glitch-near]').forEach((el) => {
        if (nearDone.has(el)) return
        nearDone.add(el)
        stops.push(nearGlitch(el))
      })
    if (mouse) {
      armNear()
      const nearWatch = new MutationObserver(armNear)
      nearWatch.observe(document.body, { childList: true, subtree: true })
      stops.push(() => nearWatch.disconnect())
    }

    return () => {
      stops.forEach((stop) => stop())
      observer.disconnect()
      mutations.disconnect()
      document.removeEventListener('pointerover', over)
    }
  }, [ready])
}
