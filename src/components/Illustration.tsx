import type { ReactNode } from 'react'
import styles from './Illustration.module.css'

// Small flat drawings in the studio's paper colours with one ink line, in the
// manner of the studio's Instagram process cards. Used by the case studies'
// process sections and by the journal. All drawn on a 400 x 300 board.

export type IllustrationName =
  | 'understand'
  | 'probe'
  | 'layout'
  | 'shape'
  | 'engage'
  | 'evaluate'
  | 'builder'
  | 'enquiry'
  | 'finishes'
  | 'phygital'

const INK = { stroke: 'var(--il-ink)', strokeWidth: 3, strokeLinecap: 'round' as const, strokeLinejoin: 'round' as const, fill: 'none' }

/** A flat diamond: one floor of a stack, seen from above. */
const plane = (cx: number, cy: number, w: number, h: number) =>
  `${cx - w},${cy} ${cx},${cy - h} ${cx + w},${cy} ${cx},${cy + h}`

/** A rounded little figure, as in the queue drawings. */
const Person = ({ x, y, s = 1 }: { x: number; y: number; s?: number }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <path d="M-13 0 C-13 -18 -9 -26 -4 -29 A7 7 0 1 1 4 -29 C9 -26 13 -18 13 0 Z" {...{ ...INK, fill: 'var(--il-paper)' }} />
  </g>
)

/** Short lines bursting from a point: "this is the moment". */
const Rays = ({ x, y, r = 22, angles = [-60, -90, -120] }: { x: number; y: number; r?: number; angles?: number[] }) => (
  <g {...INK}>
    {angles.map((a) => {
      const rad = (a * Math.PI) / 180
      return <line key={a} x1={x + Math.cos(rad) * r} y1={y + Math.sin(rad) * r} x2={x + Math.cos(rad) * (r + 16)} y2={y + Math.sin(rad) * (r + 16)} />
    })}
  </g>
)

/** A framed picture: a box with a hill and a sun. */
const Picture = ({ x, y, w, h, fill = 'var(--il-paper)' }: { x: number; y: number; w: number; h: number; fill?: string }) => (
  <g>
    <rect x={x} y={y} width={w} height={h} rx={3} fill={fill} {...{ ...INK, fill }} />
    <path d={`M${x + w * 0.14} ${y + h * 0.8} L${x + w * 0.42} ${y + h * 0.42} L${x + w * 0.62} ${y + h * 0.66} L${x + w * 0.74} ${y + h * 0.52} L${x + w * 0.9} ${y + h * 0.8}`} {...INK} />
    <circle cx={x + w * 0.74} cy={y + h * 0.3} r={Math.min(w, h) * 0.08} {...INK} />
  </g>
)

const DRAWINGS: Record<IllustrationName, ReactNode> = {
  // Many loose inputs pass through one lens and come out as a clear picture.
  understand: (
    <>
      <rect x="62" y="58" width="58" height="40" rx="4" fill="var(--il-paper)" transform="rotate(-8 91 78)" />
      <path d="M72 76 q8 -8 16 0 t16 0 M72 86 q8 -8 16 0 t16 0" {...INK} transform="rotate(-8 91 78)" />
      <circle cx="132" cy="62" r="17" fill="var(--il-green)" />
      <g transform="rotate(-10 72 130)">
        <rect x="42" y="104" width="62" height="50" fill="var(--il-orange)" />
        <path d="M50 144 L66 122 L78 136 L86 128 L96 144" {...INK} />
        <circle cx="86" cy="116" r="5" {...INK} />
      </g>
      <g transform="rotate(10 140 120)">
        <rect x="114" y="96" width="50" height="50" fill="var(--il-blue)" />
        <path d="M124 112 h30 M124 121 h30 M124 130 h22" {...INK} />
      </g>
      <circle cx="122" cy="176" r="20" fill="var(--il-tan)" />
      <path d="M48 214 L84 186 L92 226 Z" fill="var(--il-green)" />
      <g transform="rotate(-8 112 232)">
        <rect x="80" y="214" width="66" height="38" fill="var(--il-paper)" />
        <path d="M90 225 h4 M100 225 h36 M90 234 h4 M100 234 h36 M90 243 h4 M100 243 h28" {...INK} />
      </g>
      <circle cx="166" cy="246" r="13" fill="var(--il-orange)" />
      <path d="M146 72 C196 74 210 118 236 140 M170 118 C200 122 212 138 236 146 M150 176 C196 170 210 158 236 152 M180 242 C208 226 218 176 236 158" {...INK} />
      <ellipse cx="250" cy="150" rx="14" ry="44" {...{ ...INK, fill: 'var(--il-paper)' }} />
      <path d="M266 150 H296 M286 140 L298 150 L286 160" {...INK} />
      <circle cx="338" cy="150" r="44" fill="var(--il-orange)" />
      <Picture x={312} y={128} w={52} h={42} />
      <Rays x={338} y={150} r={50} angles={[-120, -80, -40, 0, 40]} />
    </>
  ),

  // Peeling a website back, layer by layer.
  probe: (
    <>
      <polygon points={plane(200, 240, 116, 44)} fill="var(--il-paper)" />
      <path d="M148 244 L172 236 L196 252 L226 232" {...INK} />
      <circle cx="148" cy="244" r="4" fill="var(--il-ink)" />
      <circle cx="196" cy="252" r="4" fill="var(--il-ink)" />
      <circle cx="226" cy="232" r="6" {...{ ...INK, fill: 'var(--il-paper)' }} />
      <polygon points={plane(200, 196, 116, 44)} fill="var(--il-blue)" />
      <rect x="176" y="186" width="48" height="20" rx="10" transform="rotate(20 200 196)" {...INK} />
      <polygon points={plane(200, 152, 116, 44)} fill="var(--il-green)" />
      <path d="M168 142 l60 22 M164 150 l60 22 M160 158 l52 19" {...INK} />
      <polygon points={plane(200, 108, 116, 44)} fill="var(--il-tan)" />
      <path d="M166 108 L200 92 L236 108 L200 124 Z" {...INK} />
      <path d="M184 112 L196 100 L206 110 L214 104" {...INK} />
      <polygon points={plane(200, 64, 116, 44)} fill="var(--il-orange)" />
      <ellipse cx="200" cy="62" rx="34" ry="16" fill="var(--il-paper)" />
      <path d="M200 80 V256" {...INK} strokeDasharray="6 8" />
      <Rays x={200} y={22} r={0} angles={[-130, -90, -50]} />
    </>
  ),

  // A winding route from a first visit to a goal.
  layout: (
    <>
      <ellipse cx="74" cy="206" rx="40" ry="14" fill="var(--il-green)" />
      <Person x={74} y={204} s={1.3} />
      <Rays x={86} y={150} r={6} angles={[-70, -30, 10]} />
      <rect x="118" y="168" width="40" height="40" fill="var(--il-blue)" transform="rotate(-14 138 188)" />
      <path d="M182 120 L206 76 L230 120 Z" fill="var(--il-tan)" />
      <circle cx="232" cy="208" r="20" fill="var(--il-green)" />
      <polygon points="290,140 306,131 322,140 322,158 306,167 290,158" fill="var(--il-orange)" />
      <circle cx="350" cy="150" r="36" fill="var(--il-orange)" />
      <path d="M98 200 C120 196 128 182 140 180 S168 168 178 140 S194 92 206 96 S216 210 232 206 S250 150 306 150 L344 150" {...INK} />
      <path d="M336 142 L346 150 L336 158" {...INK} />
      {[[140, 180], [206, 96], [232, 206], [306, 150]].map(([x, y]) => (
        <circle key={`${x}${y}`} cx={x} cy={y} r="5" fill="var(--il-ink)" />
      ))}
      <path d="M352 172 V118 H374 L368 126 L374 134 H352" {...INK} />
      <Rays x={352} y={104} r={2} angles={[-120, -90, -60]} />
    </>
  ),

  // Scattered ideas narrowing down, floor by floor, to one point.
  shape: (
    <>
      <polygon points={plane(200, 96, 118, 40)} fill="var(--il-paper)" />
      <polygon points={plane(200, 144, 108, 38)} fill="var(--il-orange)" />
      <polygon points={plane(200, 188, 104, 36)} fill="var(--il-tan)" />
      <polygon points={plane(200, 230, 96, 34)} fill="var(--il-green)" />
      <ellipse cx="200" cy="270" rx="48" ry="18" fill="var(--il-blue)" />
      {[[120, 46], [150, 30], [186, 38], [226, 24], [262, 32], [282, 52], [140, 74], [170, 64], [234, 66], [258, 82], [196, 80], [214, 98]].map(([x, y]) => (
        <circle key={`${x}${y}`} cx={x} cy={y} r="4" fill="var(--il-ink)" />
      ))}
      <path d="M130 58 C160 60 178 74 186 92 M262 44 C232 52 216 72 210 90" {...INK} />
      <path d="M150 140 C176 142 192 150 198 158 M252 140 C226 142 210 150 204 158" {...INK} />
      <path d="M160 186 C184 186 194 194 198 200 M242 186 C220 186 208 194 202 200" {...INK} />
      <path d="M200 112 V150 M200 164 V196 M200 206 V240 M200 248 V264" {...INK} />
      <circle cx="200" cy="158" r="6" fill="var(--il-ink)" />
      <circle cx="200" cy="200" r="5" fill="var(--il-ink)" />
      <circle cx="200" cy="244" r="6" fill="var(--il-ink)" />
      <circle cx="200" cy="270" r="7" fill="var(--il-ink)" />
      <path d="M176 262 l-10 -4 M176 278 l-10 4 M224 262 l10 -4 M224 278 l10 4" {...INK} />
    </>
  ),

  // A queue reaching an open door, the sun behind it.
  engage: (
    <>
      <circle cx="238" cy="132" r="62" fill="var(--il-orange)" />
      {[66, 96, 126, 156, 186].map((x) => (
        <Person key={x} x={x} y={194} s={1.15} />
      ))}
      <Person x={296} y={194} s={1.15} />
      <Person x={326} y={194} s={1.15} />
      <path d="M250 194 L250 88 L282 74 L282 214 Z" fill="var(--il-orange)" />
      <path d="M250 194 L250 88 L282 74 L282 214 Z M282 214 L282 220" {...INK} />
      <path d="M236 128 l-12 -8 M234 140 l-14 0 M236 152 l-12 6" {...INK} />
      <path d="M40 194 H248 M284 194 H360" {...INK} />
    </>
  ),

  // A scorecard: most boxes ticked, one still open.
  evaluate: (
    <>
      <rect x="112" y="40" width="176" height="228" rx="8" {...{ ...INK, fill: 'var(--il-paper)' }} />
      <rect x="166" y="28" width="68" height="26" rx="6" {...{ ...INK, fill: 'var(--il-tan)' }} />
      {[78, 118, 158, 198].map((y, i) => (
        <g key={y}>
          <rect x="136" y={y} width="24" height="24" rx="4" {...{ ...INK, fill: i === 3 ? 'var(--il-paper)' : 'var(--il-green)' }} />
          {i < 3 && <path d={`M141 ${y + 12} l6 6 l10 -12`} {...INK} />}
          <path d={`M176 ${y + 8} h86 M176 ${y + 18} h${i === 3 ? 48 : 64}`} {...INK} />
        </g>
      ))}
      <circle cx="306" cy="226" r="34" fill="var(--il-orange)" />
      <circle cx="300" cy="220" r="16" {...INK} />
      <path d="M312 232 L328 248" {...INK} />
      <Rays x={90} y={70} r={4} angles={[-150, -110, -70]} />
    </>
  ),

  // One choice at a time: finish swatches feeding a product.
  builder: (
    <>
      <rect x="44" y="60" width="150" height="180" rx="8" fill="var(--il-paper)" />
      <circle cx="119" cy="128" r="40" fill="var(--il-tan)" />
      <path d="M85 128 h68 M119 92 v-20 h40" {...INK} />
      {[108, 120, 132, 144].map((x) => (
        <circle key={x} cx={x - 4} cy="138" r="2.5" fill="var(--il-ink)" />
      ))}
      <rect x="64" y="196" width="110" height="10" rx="5" {...{ ...INK, fill: 'var(--il-paper)' }} />
      <rect x="64" y="196" width="66" height="10" rx="5" fill="var(--il-green)" />
      {[
        [244, 86, 'var(--il-orange)'],
        [300, 86, 'var(--il-tan)'],
        [356, 86, 'var(--il-paper)'],
        [244, 148, 'var(--il-blue)'],
        [300, 148, 'var(--il-green)'],
        [356, 148, 'var(--il-ink)'],
      ].map(([x, y, c], i) => (
        <circle key={i} cx={x as number} cy={y as number} r="22" {...{ ...INK, fill: c as string }} />
      ))}
      <circle cx="244" cy="86" r="30" {...INK} />
      <path d="M232 230 h120" {...INK} />
      <path d="M210 86 C196 90 194 110 190 120 M184 112 l6 8 l9 -5" {...INK} />
      <rect x="232" y="206" width="120" height="44" rx="22" fill="var(--il-orange)" />
      <path d="M270 228 h42 M304 220 l8 8 l-8 8" {...INK} />
    </>
  ),

  // A list of choices sent as one message.
  enquiry: (
    <>
      <path d="M70 60 H286 a14 14 0 0 1 14 14 V176 a14 14 0 0 1 -14 14 H148 L104 226 V190 H70 a14 14 0 0 1 -14 -14 V74 a14 14 0 0 1 14 -14 Z" {...{ ...INK, fill: 'var(--il-paper)' }} />
      {[88, 116, 144].map((y, i) => (
        <g key={y}>
          <rect x="80" y={y} width="22" height="22" fill={['var(--il-orange)', 'var(--il-green)', 'var(--il-blue)'][i]} />
          <path d={`M116 ${y + 7} h${[120, 96, 140][i]} M116 ${y + 16} h${[70, 84, 52][i]}`} {...INK} />
        </g>
      ))}
      <path d="M312 160 L372 120 L344 222 L326 186 Z" fill="var(--il-orange)" />
      <path d="M312 160 L372 120 L344 222 L326 186 Z M326 186 L372 120" {...INK} />
      <path d="M296 214 c-10 10 -30 14 -46 10 M240 246 c-24 6 -60 0 -84 -10" {...INK} strokeDasharray="5 8" />
    </>
  ),

  // Same-sized swatches, with light falling on them.
  finishes: (
    <>
      {[
        [70, 80, 'var(--il-tan)'],
        [160, 80, 'var(--il-paper)'],
        [250, 80, 'var(--il-green)'],
        [70, 170, 'var(--il-blue)'],
        [160, 170, 'var(--il-orange)'],
        [250, 170, 'var(--il-paper)'],
      ].map(([x, y, c], i) => (
        <rect key={i} x={x as number} y={y as number} width="80" height="80" {...{ ...INK, fill: c as string }} />
      ))}
      <path d="M176 104 q12 -10 24 0 t24 0 M176 118 q12 -10 24 0 t24 0" {...INK} />
      <path d="M266 196 l20 20 l20 -20 M266 222 l20 -20 l20 20" {...INK} />
      <path d="M86 194 h48 M86 206 h48 M86 218 h48 M86 230 h48" {...INK} />
      <circle cx="352" cy="58" r="22" fill="var(--il-orange)" />
      <path d="M334 74 L300 112 M346 82 L330 124 M324 64 L280 86" {...INK} strokeDasharray="4 8" />
    </>
  ),

  // An object and a screen, joined: one team for both.
  phygital: (
    <>
      <polygon points="90,120 150,92 210,120 150,148" fill="var(--il-tan)" />
      <polygon points="90,120 150,148 150,222 90,194" fill="var(--il-orange)" />
      <polygon points="210,120 150,148 150,222 210,194" fill="var(--il-green)" />
      <path d="M90 120 L150 92 L210 120 L150 148 Z M90 120 V194 L150 222 L210 194 V120 M150 148 V222" {...INK} />
      <rect x="236" y="96" width="128" height="92" rx="8" {...{ ...INK, fill: 'var(--il-blue)' }} />
      <polygon points="270,118 296,106 322,118 296,130" fill="var(--il-tan)" />
      <polygon points="270,118 296,130 296,162 270,150" fill="var(--il-orange)" />
      <polygon points="322,118 296,130 296,162 322,150" fill="var(--il-green)" />
      <path d="M284 206 h32 M300 188 v18" {...INK} />
      <path d="M214 156 C226 156 228 140 236 140" {...INK} strokeDasharray="5 7" />
      <Rays x={150} y={70} r={2} angles={[-130, -90, -50]} />
    </>
  ),
}

export function Illustration({ name, label, className }: { name: IllustrationName; label?: string; className?: string }) {
  return (
    <svg
      className={`${styles.ill} ${className ?? ''}`}
      viewBox="0 0 400 300"
      role={label ? 'img' : undefined}
      aria-label={label}
      aria-hidden={label ? undefined : true}
    >
      {DRAWINGS[name]}
    </svg>
  )
}
