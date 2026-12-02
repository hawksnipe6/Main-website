import type { CSSProperties } from 'react'
import styles from './PixelArrow.module.css'

// The site's one arrow: drawn square by square on a 9 x 9 grid, with sharp edges, so
// it matches the pixel mark on the loading screen and the square cursor. It takes the
// colour of its text. Sizes that are whole multiples of 9 (9, 18, 27, 36...) land every
// square on a whole pixel; other sizes still render crisply.

export type ArrowDir = 'right' | 'left' | 'up' | 'down' | 'up-right'

type Px = [number, number]

// Pointing right: a shaft along the middle row, and a head 45 degrees back from the tip.
const RIGHT: Px[] = [
  [4, 0], [5, 1], [6, 2], [7, 3],
  [0, 4], [1, 4], [2, 4], [3, 4], [4, 4], [5, 4], [6, 4], [7, 4], [8, 4],
  [7, 5], [6, 6], [5, 7], [4, 8],
]

const DOWN: Px[] = RIGHT.map(([x, y]) => [y, x])

// Up and right: a diagonal shaft, with the head formed by the top row and right column.
const UP_RIGHT: Px[] = [
  ...Array.from({ length: 9 }, (_, i): Px => [i, 8 - i]),
  ...Array.from({ length: 6 }, (_, i): Px => [3 + i, 0]),
  ...Array.from({ length: 6 }, (_, i): Px => [8, i]),
]

const SHAPES: Record<ArrowDir, Px[]> = {
  right: RIGHT,
  left: RIGHT.map(([x, y]) => [8 - x, y]),
  down: DOWN,
  up: DOWN.map(([x, y]) => [x, 8 - y]),
  'up-right': UP_RIGHT,
}

const PATHS = Object.fromEntries(
  (Object.keys(SHAPES) as ArrowDir[]).map((dir) => {
    const seen = new Set<string>()
    const d = SHAPES[dir]
      .filter(([x, y]) => !seen.has(`${x},${y}`) && !!seen.add(`${x},${y}`))
      .map(([x, y]) => `M${x} ${y}h1v1h-1z`)
      .join('')
    return [dir, d]
  })
) as Record<ArrowDir, string>

export function PixelArrow({
  dir = 'right',
  size = 18,
  className = '',
  style,
}: {
  dir?: ArrowDir
  /** Pixels, or any CSS length. */
  size?: number | string
  className?: string
  style?: CSSProperties
}) {
  return (
    <svg
      className={`${styles.arrow} ${className}`}
      viewBox="0 0 9 9"
      width={typeof size === 'number' ? size : undefined}
      height={typeof size === 'number' ? size : undefined}
      style={typeof size === 'string' ? { width: size, height: size, ...style } : style}
      fill="currentColor"
      shapeRendering="crispEdges"
      aria-hidden="true"
      focusable="false"
    >
      <path d={PATHS[dir]} />
    </svg>
  )
}
