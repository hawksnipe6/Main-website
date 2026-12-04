// The story the Martand page tells while the visitor scrolls: where the camera goes, what the studio lights
// do, and the words that go with each stop. Plain data and arithmetic, no three.js, so the server render and
// the 3D scene both read the same script.
//
// The pen in the model: its axis is +Y, 4 units long, centred on the origin (-2 is the foot, +2 the crown, one
// unit is about 38 mm, the radius about 0.3). Lord Khandoba stands in his niche on the cap and fights on the barrel
// on the +Z side; the sword clip sticks out on the -Z side. A pen yaw of 0 turns Khandoba to the camera, 180 turns
// the sword, about 230 the scroll that reads "Shri Martand Bhairavaya Namah" under the cap. The mark of The Pen
// Lounge is on the end face of the foot, so only a tilt, which swings the foot toward the camera, shows it.

export type Pose = {
  /** Where on the pen's axis the camera looks. */
  y: number
  /** How much of the pen's height the frame shows, in pen units (4 is the whole pen). */
  frame: number
  /** The lens, in degrees (vertical field of view). Long lenses for close work: they flatten and soften. */
  fov: number
  /** Which side of the pen faces the camera, in degrees. */
  yaw: number
  /** The camera's swing around the pen, in degrees. */
  az: number
  /** The camera's elevation above the pen's height at the target, in degrees. Negative looks up. */
  el: number
  /** Sideways shift of the pen in the frame, as a share of the frame's width. Positive moves it right. */
  pan: number
  /** Turn of the studio lights around the pen, in degrees: it slides the highlights across the carving. */
  light: number
  /** How shallow the focus is: 0 is sharp throughout, 1 is a macro lens wide open. */
  dof: number
  /** Opacity of the Devanagari title standing behind the pen. */
  title: number
  /** How far in front of the axis the focus plane sits, in pen units (the radius is 0.3). */
  surface: number
  /** How far the foot of the pen is swung toward the camera, in degrees: 0 stands it upright, 70 brings its base into view. */
  tilt: number
  /** How far the studio's lights are tipped forward, in degrees, so that a face looking down (the base) still catches them. */
  studioTilt: number
}

export type Chapter = {
  id: string
  /** Short name for the chapter index. */
  label: string
  heading: string
  body: string
  /** Which side of the frame the words take; the pen moves to the other. */
  side: 'left' | 'right' | 'centre'
  pose: Pose
}

const pose = (p: Partial<Pose> & Pick<Pose, 'y' | 'frame' | 'yaw'>): Pose => ({
  fov: 22, az: 0, el: 0, pan: 0, light: 0, dof: 0.5, title: 0, surface: 0.3, tilt: 0, studioTilt: 0, ...p,
})

// Copy: what the project says about the pen, in the order the camera meets it, from the crown to the foot.
export const CHAPTERS: Chapter[] = [
  {
    id: 'pen',
    label: 'The pen',
    heading: 'Khandoba Pen',
    body: 'A sterling silver fountain pen, drawn from the iconography of Lord Khandoba.',
    side: 'centre',
    pose: pose({ y: 0.1, frame: 4.75, fov: 30, yaw: 0, el: -5, dof: 0.22, title: 1, light: 0 }),
  },
  {
    id: 'gumbad',
    label: 'The gumbad',
    heading: 'The gumbad',
    body: 'The crown of the cap carries the impression of the main gumbad of the Jejuri temple: a dome worked in a lattice.',
    side: 'left',
    pose: pose({ y: 1.62, frame: 1.3, fov: 20, yaw: 40, az: -10, el: 14, pan: 0.17, light: 40, dof: 0.62 }),
  },
  {
    id: 'om',
    label: 'Om and Swastik',
    heading: 'Om and Swastik',
    body: 'Om and the Swastik, set in gold on the ring beneath the dome. They return at the foot of the pen.',
    side: 'right',
    pose: pose({ y: 1.5, frame: 1.0, fov: 18, yaw: 0, az: 7, el: 3, pan: -0.17, light: -25, dof: 0.68 }),
  },
  {
    id: 'khandoba',
    label: 'Lord Khandoba',
    heading: 'Lord Khandoba',
    body: 'Lord Khandoba stands in gold in an arched niche on the cap, among the embossed patterns and flower ornamentation of the temple.',
    side: 'left',
    pose: pose({ y: 0.84, frame: 1.6, fov: 20, yaw: 0, az: -7, el: 0, pan: 0.17, light: 12, dof: 0.55 }),
  },
  {
    id: 'sword',
    label: 'The sword',
    heading: 'The sword',
    body: 'His sword forms the clip. Either side of it, gold panels of flower scrollwork carry the Om.',
    side: 'right',
    pose: pose({ y: 0.9, frame: 1.55, fov: 20, yaw: 180, az: 5, el: 2, pan: -0.17, light: -40, dof: 0.55 }),
  },
  {
    id: 'scroll',
    label: 'The scroll',
    heading: 'The scroll',
    body: 'A scroll of gold letters wraps the pen beneath the cap. It reads Shri Martand Bhairavaya Namah, a salutation to Martand, the name this pen carries.',
    side: 'right',
    pose: pose({ y: -0.1, frame: 0.88, fov: 17, yaw: 250, az: 5, el: 3, pan: -0.17, light: -30, dof: 0.68 }),
  },
  {
    id: 'battle',
    label: 'The battle',
    heading: 'The battle',
    body: 'The barrel is ornamented with the divine battle between Khandoba, along with Mhalsa, and the demons Mani and Malla.',
    side: 'left',
    pose: pose({ y: -0.95, frame: 1.65, fov: 20, yaw: 330, az: -6, el: 3, pan: 0.17, light: 30, dof: 0.55 }),
  },
  {
    id: 'sthamb',
    label: 'Deep Sthamb',
    heading: 'Deep Sthamb',
    body: 'On the other side, the Deep Sthamb, the pillar of light: a perfect symbol of reaching the light from the darkness.',
    side: 'left',
    pose: pose({ y: -0.95, frame: 1.65, fov: 20, yaw: 540, az: -4, el: 2, pan: 0.17, light: 35, dof: 0.55 }),
  },
  {
    id: 'logo',
    label: 'The logo',
    heading: 'The logo',
    body: 'On its base the pen carries the mark of The Pen Lounge, in silver, ringed with beads and lotus petals. Om and the Swastik circle it in gold.',
    side: 'right',
    pose: pose({ y: -1.95, frame: 0.97, fov: 20, yaw: 714, az: 3, el: -18, pan: -0.2, light: -20, dof: 0.5, tilt: 68, studioTilt: 58, surface: 0.05 }),
  },
  {
    id: 'finale',
    label: 'Khandoba Pen',
    heading: 'Khandoba Pen',
    body: 'Sterling silver. Made for The Pen Lounge.',
    side: 'centre',
    pose: pose({ y: 0.1, frame: 4.75, fov: 30, yaw: 780, el: -5, dof: 0.22, title: 1, light: 10 }),
  },
]

/** Scroll length of each step between two chapters, in screens. */
export const SCREENS_PER_STEP = 0.9
/** Screens of scroll the whole story takes, on top of the one the viewer is already looking at. */
export const TRACK_SCREENS = (CHAPTERS.length - 1) * SCREENS_PER_STEP + 1

/** The share of a step during which the camera rests on a chapter, split between its two ends. */
const HOLD = 0.34

// Not every channel leaves at the same moment: the camera starts to travel first, the turn of the pen
// follows, the light and the focus settle last. The overlap is what makes the move read as one gesture.
const WINDOW: Record<keyof Pose, [number, number]> = {
  y: [0, 0.9], frame: [0, 0.86], fov: [0.04, 0.95], yaw: [0.08, 1], az: [0, 1], el: [0.1, 1],
  pan: [0.14, 1], light: [0.2, 1], dof: [0.3, 1], title: [0, 0.55], surface: [0, 1], tilt: [0.1, 0.95], studioTilt: [0.1, 0.95],
}

const clamp01 = (v: number) => Math.min(1, Math.max(0, v))
/** Slow in, slow out. */
export const smootherstep = (v: number) => { const t = clamp01(v); return t * t * t * (t * (t * 6 - 15) + 10) }
export const smoothstep = (a: number, b: number, v: number) => { const t = clamp01((v - a) / (b - a)); return t * t * (3 - 2 * t) }

const KEYS = Object.keys(CHAPTERS[0].pose) as (keyof Pose)[]

/** The chapter the scroll position is at, as a fraction: 2.5 is half way from the third to the fourth. */
export function chapterAt(progress: number): number {
  return clamp01(progress) * (CHAPTERS.length - 1)
}

/** The pose the camera and studio take at a scroll position, from 0 (the top) to 1 (the end of the story). */
export function poseAt(progress: number): Pose {
  const u = chapterAt(progress)
  const i = Math.min(CHAPTERS.length - 2, Math.floor(u))
  const t = clamp01((u - i - HOLD / 2) / (1 - HOLD)) // 0 while resting on chapter i, 1 once resting on i+1
  const a = CHAPTERS[i].pose
  const b = CHAPTERS[i + 1].pose
  const out = { ...a }
  for (const k of KEYS) {
    const [from, to] = WINDOW[k]
    out[k] = a[k] + (b[k] - a[k]) * smootherstep((t - from) / (to - from))
  }
  // Between two close-ups the camera does not slide along the pen at a macro distance: it eases back a little in
  // the middle of the move, the way a camera operator would, so the travel reads as one arc and the pen stays legible.
  // The further apart the two stops (along the pen, or around it), the more it gives.
  if (Math.max(a.frame, b.frame) < 2.5) {
    const arc = Math.sin(Math.PI * smootherstep(t))
    const reach = Math.min(0.85, 0.42 * Math.abs(b.y - a.y) + 0.3 * Math.abs(b.yaw - a.yaw) / 180)
    out.frame += arc * reach
    out.dof *= 1 - 0.35 * arc * Math.min(1, reach / 0.5) // a little more in focus while it travels
  }
  return out
}
