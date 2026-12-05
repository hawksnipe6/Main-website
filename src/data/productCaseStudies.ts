// The product and interface case studies at /work/<slug>.
//
// Every statement comes from the project's own presentation boards or from the work
// that can be seen in its images: research figures are the project's secondary research
// as the boards state them, personas are the project's personas (not real people), and
// nothing here claims results the project did not have. Images are crops of the boards,
// made by scripts/make-case-crops.mjs; the boards themselves are never shown whole.

import type { IllustrationName } from '../components/Illustration'
import type { Palette } from '../lib/palette'
import type { Shot } from './websiteCaseStudies'

/**
 * How a picture sits in the page, so no crop reads as a raw rectangle:
 *   sketch  paper removed; the lines sit straight on the page
 *   phone   a flat screen, shown in the page's own phone frame
 *   photo   a photograph, framed with rounded corners
 *   band    a photograph run edge to edge as a full-width strip
 *   paper   a mock-up on a background matched to the page paper (no frame, no edge)
 *   deep    the same, on the page's deep colour, sitting on the section's bottom edge
 */
export type PicMode = 'sketch' | 'phone' | 'photo' | 'band' | 'paper' | 'deep'

export type Pic = { src: string; width: number; height: number; alt: string; caption?: string; mode: PicMode }

/** A big number with a short label. */
export type Figure = { value: string; label: string }

/** One kind of chart or diagram, drawn on the page rather than shown as a picture. */
export type Visual =
  | {
      kind: 'scale'
      title: string
      text: string
      from: string
      to: string
      items: { label: string; text: string }[]
    }
  | {
      kind: 'matrix'
      title: string
      text: string
      columns: string[]
      /** Scores out of 5; 'partial' is a weak or conditional result, 0 is none. */
      rows: { label: string; scores: (number | 'partial')[]; ours?: boolean }[]
      takeaway: string
    }
  | {
      kind: 'empathy'
      title: string
      text: string
      quadrants: { label: string; items: string[] }[]
      takeaway: string
    }
  | {
      kind: 'effects'
      title: string
      text: string
      items: string[]
    }
  | {
      kind: 'route'
      title: string
      text: string
      stops: string[]
      facts: Figure[]
    }
  | {
      kind: 'flow'
      title: string
      text: string
      steps: { title: string; text: string }[]
    }
  | {
      kind: 'tiers'
      title: string
      text: string
      tiers: { label: string; items: string[] }[]
    }
  | {
      kind: 'cards'
      title: string
      text: string
      items: { title: string; text?: string }[]
      takeaway?: string
    }
  | {
      kind: 'tree'
      title: string
      text: string
      entry: string[]
      branches: { label: string; nodes: string[] }[]
    }
  | {
      kind: 'swatches'
      title: string
      text: string
      colours: { name: string; hex: string }[]
      type?: { name: string; note: string }
    }
  | {
      kind: 'stats'
      title: string
      text: string
      items: { value: string; label: string }[]
      source?: string
    }
  | {
      kind: 'growth'
      title: string
      text: string
      from: { value: string; label: string }
      to: { value: string; label: string }
      regions?: { label: string; value: string }[]
    }

export type Persona = {
  name: string
  age: number
  place: string
  role: string
  routine: string
  story: string
  pains: string[]
  motivations: string[]
  needs: string[]
  look: 'bun' | 'short'
}

/**
 * One screen of an app walkthrough, with a line saying what to look at. `click` is the point on
 * the previous screen (in the screens' own 1612 x 907 pixels) where the cursor clicks to get here,
 * the same click the clickable prototype has; the scrolling version of the walkthrough replays it.
 */
export type PreviewStep = {
  src: string
  alt: string
  caption: string
  click?: [number, number]
  /** Whether this step opens ('in') or closes ('out') the sidebar, so the scrolling version slides it. */
  slide?: 'in' | 'out'
}

/** A group of steps shown in the clickable app window (see AppPreview). */
export type PreviewTab = { id: string; label: string; steps: PreviewStep[] }

export type ProductCaseStudy = {
  slug: string
  name: string
  /** What the thing is, in a few words. */
  kind: string
  summary: string
  /** The light palette. The dark one is derived from it (see src/lib/palette.ts) unless `dark` sets parts of it. */
  palette: Palette
  dark?: Partial<Palette>
  meta: [string, string][]
  art: IllustrationName
  hero: Pic
  /** The client's live website: adds a "Visit" link in the overview and a floating card. */
  site?: { url: string; domain: string; shot: Shot }
  /** A walkthrough of the app's real screens in a clickable window, shown after the overview. */
  preview?: { title: string; text: string; scrollText: string; tabs: PreviewTab[] }
  overview: {
    challenge: string
    detail: string
    question: { label: string; text: string }
    figures?: { items: Figure[]; source: string }
  }
  process: { stage: string; title: string; text: string }[]
  research: Visual[]
  people?: { title: string; text: string; personas: Persona[] }
  decisions: { title: string; text: string; pics: Pic[] }[]
  /** Shows the design decisions as a grid of cells (text, with a small crop where there is one) instead of a long list. */
  decisionsGrid?: boolean
  product: { title: string; text: string; points: string[]; pics: Pic[] }
  details: { title: string; text: string; pics: Pic[] }
  close: {
    shows: string[]
    deliverables?: string[]
    context?: string
    behance?: string
  }
}

const pic = (slug: string, name: string, width: number, height: number, mode: PicMode, alt: string, caption?: string): Pic => ({
  src: `/case-studies/${slug}/${name}.webp`,
  width,
  height,
  mode,
  alt,
  caption,
})

const step = (name: string, alt: string, caption: string, click?: [number, number], slide?: 'in' | 'out'): PreviewStep => ({
  src: `/case-studies/pixelplay/${name}.webp`,
  alt,
  caption,
  click,
  slide,
})

export const PRODUCT_CASE_STUDIES: Record<string, ProductCaseStudy> = {
  pixelplay: {
    slug: 'pixelplay',
    name: 'PixelPlay',
    kind: 'A desktop companion app for a hybrid mouse and gamepad',
    summary: 'Phase mode, macros and profiles for a mouse that is also a gamepad.',
    palette: { paper: '#F6F4FD', ink: '#1C1A24', soft: '#ECE8FA', deep: '#2A2552', onDeep: '#F4F2FF', accent: '#6A5AE0' },
    meta: [
      ['Year', '2026'],
      ['Client', 'Pixelpaw Labs'],
      ['Discipline', 'UI/UX design'],
      ['Scope', 'Phase mode, macros, profiles'],
    ],
    art: 'layout',
    hero: {
      src: '/case-studies/pixelplay/phase.webp',
      width: 1612,
      height: 907,
      mode: 'photo',
      alt: 'The PixelPlay Phase screen: a gamepad half and a mouse half with their cards around them',
    },
    site: {
      url: 'https://pixelpawlabs.com',
      domain: 'pixelpawlabs.com',
      shot: { src: '/case-studies/pixelplay/pixelpaw-site.webp', width: 1440, height: 900, alt: 'The Pixelpaw Labs home page' },
    },
    preview: {
      title: 'The app, screen by screen',
      text: 'The real screens from the design file, in the app’s own window. Pick a part of the app, then step through it.',
      scrollText: 'The real screens from the design file. Keep scrolling and the app clicks through itself: the nav, the cards, the sidebars, the profiles.',
      // Every step follows the clickable prototype: `click` is where the screen before it is clicked.
      tabs: [
        {
          id: 'mouse',
          label: 'Mouse',
          steps: [
            step('home', 'The PixelPlay home screen: the device with battery, power saver and software update cards', 'Home. The device and its status: battery, power saver and software update.'),
            step('mouse', 'The Mouse screen with button markers and cards floating around the device', 'Mouse. Cards and button markers float around the device, with the layer switch underneath.', [770, 89]),
            step('conflict', 'The Mouse screen with the Left Touchpad card showing a Conflict Detected warning', 'When two actions clash, the card says so in place. No pop-up.', [512, 412]),
            step('mouse-actions', 'The Right Button sidebar listing action groups and a Macro row', 'Pick a button and its sidebar opens. The actions are grouped, and Macro is a row of its own.', [916, 296], 'in'),
          ],
        },
        {
          id: 'phase',
          label: 'Phase',
          steps: [
            step('phase', 'The Phase screen: a gamepad half beside a mouse half, with cards for each', 'Phase is a fourth pill in the nav. The device is drawn as a gamepad half beside a mouse half, each with its own cards.', [929, 89], 'out'),
            step('phase-sidebar', 'The Phase screen with the Left Touchpad sidebar open on the right', 'Select a card on either half and its sidebar opens, here the Left Touchpad.', [1150, 530], 'in'),
            step('phase-combo', 'The Phase screen with a two-button combo card set to Launch GTA 5', 'Combos get their own card: here a two-button combo set to Launch GTA 5.', [1170, 70], 'out'),
            step('phase-setter', 'The Phase screen in Setter Mode, with drag handles on every card', 'Setter Mode. Drag any card to where it reads best, or reset to default.', [1508, 158]),
          ],
        },
        {
          id: 'gamepad',
          label: 'Gamepad',
          steps: [
            step('gamepad', 'The Joystick screen with two controller halves and a Button, Trigger and Sticks selector', 'Joystick. Button, Trigger and Sticks sit in the same sliding pill selector under the device.', [851, 89]),
            step('gamepad-stick', 'The Left Stick sidebar listing an action for each direction', 'A stick opens one row per direction.', [202, 265], 'in'),
          ],
        },
        {
          id: 'profiles',
          label: 'Profiles',
          steps: [
            step('mouse', 'The Mouse screen with the profile rail on the left', 'Back on Mouse, profiles live in a rail of app icons on the left. The plus adds one.', [770, 89], 'out'),
            step('profiles-add', 'The Add New Profile sidebar listing the apps that are running', 'The plus opens Add New Profile: a search, then the apps running right now.', [70, 468], 'in'),
            step('profiles-apps', 'The profile rail now holding icons for several apps', 'Pick an app and its icon joins the rail.', [1535, 292], 'out'),
            step('profiles-sidebar', 'A profile sidebar listing assigned macros and actions', 'A profile’s sidebar lists its assigned macros and its actions.', [1478, 88], 'in'),
            step('profiles-delete', 'The profile sidebar asking to confirm deleting the profile', 'Deleting asks for confirmation inside the sidebar.', [1560, 127]),
          ],
        },
      ],
    },
    overview: {
      challenge:
        'PixelPlay is the desktop companion app for a hybrid mouse and gamepad from Pixelpaw Labs. The app was already built and running. This project added three features to it.',
      detail:
        'A Phase mode where the device works as a mouse and a gamepad at the same time. Custom macros that turn one press into a sequence. Profiles that switch by themselves when a particular app comes into focus. The brief set one rule: extend the app, never redesign it.',
      question: {
        label: 'The brief',
        text: 'How do you add three new ways of controlling a device to an app that is already finished, so they look as if they were always there?',
      },
    },
    process: [
      {
        stage: 'Audit',
        title: 'Learn the existing app',
        text: 'A look at the app’s visuals, motion and components, so each new piece could borrow from what was there: the glass cards, the sliding pill, the sidebar.',
      },
      {
        stage: 'Phase mode',
        title: 'Two roles, one device',
        text: 'Layout exploration for the Phase screen, the logic for mouse and gamepad roles, then the final screen with its active state, conflict state and sidebars.',
      },
      {
        stage: 'Macros',
        title: 'The most complex system',
        text: 'Structure and flow first, then a step-builder editor with step types and drag to reorder, and macro assignment from the button mapping.',
      },
      {
        stage: 'Profiles',
        title: 'Switching by app',
        text: 'The profile manager, the app-rule flow and the active-profile indicator, then a pass back over Phase and macros, and interactive prototypes of the flows.',
      },
    ],
    research: [],
    decisionsGrid: true,
    decisions: [
      {
        title: 'Extend, never redesign',
        text: 'Home, Mouse and Joystick were finished, so nothing in them moved. Every new piece reuses what the app already had: frosted glass cards, the sliding white pill and the one-third sidebar. The lavender accent stays for active and selected states.',
        pics: [],
      },
      {
        title: 'Phase is a fourth pill',
        text: 'Phase joins Home, Mouse and Joystick in the nav, and the pill is filled lavender while it is selected. The nav stretches slightly to fit four items.',
        pics: [],
      },
      {
        title: 'One device, two halves',
        text: 'The Phase screen draws the device as a gamepad half beside a mouse half. Each input’s card sits next to its own side, so it is clear which role you are changing.',
        pics: [],
      },
      {
        title: 'Everything opens in the sidebar, macros included',
        text: 'No pop-ups and no new windows. Actions, macros, profiles and even the delete confirmation open in the same one-third sidebar, so the screen behind stays put. Macro is a row in the action picker, beneath Mouse Buttons, Actions, Multimedia and Extra.',
        pics: [pic('pixelplay', 'crop-actions', 537, 907, 'photo', 'The Right Button sidebar with its action groups and a Macro row', 'The action picker, with Macro as a row of its own')],
      },
      {
        title: 'Conflicts show where they happen',
        text: 'When two actions clash, the card itself turns red and says why. One card and one sentence, and nothing that interrupts what you are doing.',
        pics: [pic('pixelplay', 'crop-conflict', 236, 168, 'photo', 'A Left Touchpad card with a red Conflict Detected warning', 'Left Touchpad, flagged in place')],
      },
      {
        title: 'Profiles follow the apps you use',
        text: 'Each profile is an app icon in a rail on the left. Add New Profile lists what is running right now, so choosing an app takes one tap.',
        pics: [pic('pixelplay', 'crop-profile-add', 537, 480, 'photo', 'The Add New Profile sidebar with a search field and a list of running apps', 'Add New Profile')],
      },
    ],
    product: {
      title: 'Three features, one app',
      text: 'Phase mode, macros and profiles now sit inside PixelPlay as if they had always been there.',
      points: [
        'Phase: a gamepad half and a mouse half, role cards, an active state and an inline conflict warning',
        'Macros: assigned from the action picker and built in a step editor',
        'Profiles: an app-icon rail, an add-profile flow and per-profile macros',
      ],
      pics: [],
    },
    details: { title: '', text: '', pics: [] },
    close: {
      shows: [
        'How a new feature can sit inside a finished app without changing it.',
        'One glass, pill and sidebar language carried across three features.',
        'States for when things go wrong: conflicts and deletes.',
      ],
    },
  },
  alivio: {
    slug: 'alivio',
    name: 'Alivio',
    kind: 'A wearable for posture correction and TENS therapy',
    summary:
      'One discreet device that corrects posture and relieves pain, for people living with cervical spondylosis.',
    palette: { paper: '#F4F2EE', ink: '#171615', soft: '#E9E5DF', deep: '#20302D', onDeep: '#F1F0EB', accent: '#B8262B' },
    meta: [
      ['Year', '2025'],
      ['Discipline', 'Medical product design'],
      ['Context', 'University project'],
      ['Scope', 'Research, industrial design, foam modelling'],
    ],
    art: 'spine',
    hero: {
      src: '/work-cover-alivio.webp',
      width: 808,
      height: 632,
      mode: 'photo',
      alt: 'The Alivio device on a desk beside a laptop',
    },
    overview: {
      challenge:
        'Spondylosis has long been seen as a condition of old age. Remote work, screen-heavy routines and long hours at a desk are now bringing it to much younger people.',
      detail:
        'Treatments exist, but they are split in two: some relieve the pain, others correct the posture that causes it. Most need clinic visits, bulky equipment or a routine that people drop within a week. Alivio set out to do both jobs in one product that people would actually wear.',
      question: {
        label: 'The brief',
        text: 'How might we design a discreet and effective wearable that not only corrects posture but also provides therapeutic relief for people with cervical spondylosis?',
      },
      figures: {
        items: [
          { value: '13.76%', label: 'global urban prevalence' },
          { value: '16.51%', label: 'more common in women than men' },
          { value: '90%', label: 'increase in spinal stress' },
          { value: '+27%', label: 'cervical disc pressure from poor neck posture' },
        ],
        source: 'Figures from the project’s secondary research.',
      },
    },
    process: [
      {
        stage: 'Discover',
        title: 'Understand the condition',
        text: 'How spondylosis affects the body and mind, where it is most common, and why it is rising: urban living, ageing, poor sleep and sedentary work.',
      },
      {
        stage: 'Define',
        title: 'Find the gap',
        text: 'Two personas, an empathy map and seven existing treatments scored side by side showed the opening: nothing relieved pain and corrected posture together.',
      },
      {
        stage: 'Develop',
        title: 'Sketch it on the body',
        text: 'Body patches, attachment points on the back, then neckbands and necklaces, drawn over and over and carved in foam to feel the size in the hand.',
      },
      {
        stage: 'Deliver',
        title: 'One device, two jobs',
        text: 'A compact device that combines TENS therapy with postural feedback, designed to blend into everyday life.',
      },
    ],
    research: [
      {
        kind: 'effects',
        title: 'It is never only a sore neck',
        text: 'The cervical spine links the brain and the body. Strain there reaches far beyond the spine itself.',
        items: [
          'Musculoskeletal pain',
          'Neurological symptoms',
          'Brain–body communication',
          'Emotional regulation',
          'Autonomic dysfunction',
          'Sensory and motor disruption',
          'Mental health strain',
          'Cognitive impact',
        ],
      },
      {
        kind: 'scale',
        title: 'Why it matters now',
        text: 'Four everyday factors push the condition earlier and harder, from lowest to highest impact.',
        from: 'Lower impact',
        to: 'Higher impact',
        items: [
          { label: 'Urban living', text: 'Higher prevalence from lifestyle and work patterns' },
          { label: 'Ageing', text: 'More joint pain and lower bone density when ignored' },
          { label: 'Lack of sleep', text: 'Raises risk and worsens symptoms' },
          { label: 'Sedentary lifestyle', text: 'Adds mechanical stress and speeds up degeneration' },
        ],
      },
      {
        kind: 'empathy',
        title: 'What people told us',
        text: 'An empathy map of what people living with neck and back pain say, hear, think and see.',
        quadrants: [
          {
            label: 'Says',
            items: [
              '“I don’t want people to see I’m wearing something medical.”',
              '“Physio helps for a bit, but it always comes back.”',
              '“I stopped using the posture belt after a week. It felt weird.”',
              '“Going to the clinic is tiring and expensive.”',
            ],
          },
          {
            label: 'Hears',
            items: [
              '“Just sit straight, your posture is the problem.”',
              '“Don’t rely too much on devices, they make your muscles weak.”',
              '“Tech can fix everything nowadays, maybe there’s an app?”',
            ],
          },
          {
            label: 'Thinks',
            items: [
              '“I know I should fix my posture, but I forget during work.”',
              '“Will this therapy really solve the root problem?”',
              '“If something worked while I worked, that’d be perfect.”',
            ],
          },
          {
            label: 'Sees',
            items: [
              'Friends and colleagues slouching at work',
              'Generic back braces and posture correctors online',
              'TENS machines that look bulky, clinical and outdated',
            ],
          },
        ],
        takeaway:
          'People want something discreet that relieves pain and corrects posture at the same time, without interrupting their work.',
      },
      {
        kind: 'matrix',
        title: 'Seven treatments, scored',
        text: 'Each existing option against what a daily-use solution needs.',
        columns: ['Pain relief', 'Posture', 'Portable', 'Ease of use', 'Habit forming', 'Cost', 'Tech'],
        rows: [
          { label: 'TENS + posture device', scores: [4, 5, 4, 5, 5, 4, 5], ours: true },
          { label: 'Heat and cold therapy', scores: [2, 0, 3, 4, 0, 4, 0] },
          { label: 'Standalone posture corrector', scores: ['partial', 3, 3, 3, 'partial', 4, 0] },
          { label: 'Neck brace', scores: [1, 'partial', 'partial', 'partial', 0, 3, 0] },
          { label: 'Massage device', scores: [3, 0, 'partial', 'partial', 0, 'partial', 0] },
          { label: 'Acupuncture', scores: [4, 'partial', 0, 0, 0, 0, 0] },
          { label: 'Cervical traction', scores: [3, 'partial', 0, 0, 0, 0, 0] },
        ],
        takeaway: 'Every existing option does one job, and most of them need a clinic. Combining the two jobs was the opening.',
      },
    ],
    people: {
      title: 'Two people, one problem',
      text: 'Personas drawn from the research: different ages of the same condition.',
      personas: [
        {
          name: 'Rhea Mehta',
          age: 31,
          place: 'Pune',
          role: 'UX designer at a startup',
          routine: '10 to 12 hours a day at a desk',
          story:
            'Stiffness and headaches started during the pandemic. A physiotherapist named her posture as the cause. She tried a posture belt but gave up: it was uncomfortable and nothing reminded her to use it.',
          pains: ['Forgets her posture while working', 'Relief from therapy never lasts', 'Rigid, visible supports feel awkward'],
          motivations: ['Feel strong and independent', 'Prevent long-term spine problems'],
          needs: ['Posture alerts that don’t nag', 'Therapy that doesn’t stop work', 'Discreet and comfortable to wear'],
          look: 'bun',
        },
        {
          name: 'Arvind Nair',
          age: 31,
          place: 'Kochi',
          role: 'Finance manager',
          routine: 'Long hours at a desk, occasional walking',
          story:
            'Back pain that kept growing. Massage and heat pads helped briefly. TENS therapy in hospital worked, but meant going back to the clinic. He is open to new things if they are simple and reliable.',
          pains: ['Tech that feels complicated', 'Pain worse in long meetings', 'Embarrassed by bulky medical devices'],
          motivations: ['A solution without clinic visits', 'Stay active and productive'],
          needs: ['Consistent therapy at home', 'A simple, jargon-free interface', 'Comfortable for long wear'],
          look: 'short',
        },
      ],
    },
    decisions: [
      {
        title: 'Two jobs in one device',
        text: 'Combining posture correction and TENS therapy in one device reduces the number of interactions, keeps it accessible and keeps it discreet. One device, one habit.',
        pics: [pic('alivio', 'attachment', 1260, 330, 'sketch', 'Back studies marking where straps and the TENS unit sit', 'Trying attachment points for the TENS unit across the back')],
      },
      {
        title: 'A patch, not a brace',
        text: 'People told us they stop using posture belts within a week and feel awkward in rigid, visible supports. The search started from something closer to a body patch: small, flat, close to the skin.',
        pics: [pic('alivio', 'patch', 725, 515, 'sketch', 'Sketches of small flat forms and pad placements on the upper back', '“Looking for something that acts like a body patch”')],
      },
      {
        title: 'Placed where the problem is',
        text: 'Dozens of back studies targeted the points that matter for fit and for relief, from the base of the neck down the upper spine.',
        pics: [pic('alivio', 'back-studies', 500, 495, 'sketch', 'Back views of wearable posture correctors with a TENS unit attached', 'A posture corrector with a removable TENS unit')],
      },
      {
        title: 'Worn like jewellery',
        text: 'Neckband and necklace forms let the device sit in place all day without looking medical, the thing people feared most.',
        pics: [pic('alivio', 'neckband', 1240, 334, 'sketch', 'Sketches of curved neckband forms', 'Neckbands that are discreet and comfortable')],
      },
    ],
    product: {
      title: 'Small enough to forget it is there',
      text: 'The final concept combines TENS therapy and postural feedback in one compact device: a minimal form with intuitive interaction, made to fit into everyday life so people can look after their spine without stigma or complexity.',
      points: ['TENS therapy and posture feedback in one device', 'A minimal form with intuitive interaction', 'Made to be used every day, without a clinical look'],
      pics: [],
    },
    details: {
      title: 'From a wall of sketches to foam in the hand',
      text: 'Hundreds of forms were drawn before any were carved. Foam models made size, grip and comfort real long before a render.',
      pics: [
        pic('alivio', 'tens-forms', 1290, 555, 'sketch', 'Pages of line sketches exploring shapes for the TENS unit', 'Shapes for the TENS unit'),
        pic('alivio', 'components', 1260, 360, 'sketch', 'Pill-shaped forms and a first electronics board for the device', 'A simple form to hold the components'),
        pic('alivio', 'sketch-wall', 1400, 1320, 'band', 'A wall of pinned-up paper sketches', 'The sketch wall'),
        pic('alivio', 'foam', 1400, 826, 'band', 'Dozens of white foam models laid out on sketches', 'Foam models, carved and compared'),
        pic('alivio', 'foam-close', 1400, 546, 'band', 'Close views of foam models on paper', 'Testing size and grip in foam'),
      ],
    },
    close: {
      shows: [
        'Research that turns a medical condition into a clear, single design question',
        'Form found on the body, through sketches and foam, not only on screen',
        'A health device designed to be worn without stigma',
      ],
      deliverables: ['Secondary research', 'Personas', 'Empathy map', 'Treatment comparison', 'Concept sketches', 'Foam models', 'Final render'],
      context: 'University project. A design concept, not a certified medical device.',
      behance: 'https://www.behance.net/gallery/227654211/Alivio-Posture-Corrector-and-TENS-Device',
    },
  },

  sailfish: {
    slug: 'sailfish',
    name: 'Sailfish',
    kind: 'A ticketing app for an inter-island hyperloop',
    summary: 'Booking, boarding and tracking a 700 km/h ride between the Hawaiian islands, made to feel calm.',
    palette: { paper: '#DDEDFE', ink: '#0B1A33', soft: '#C9DFFA', deep: '#004B9D', onDeep: '#F1F6FD', accent: '#0950C2' },
    meta: [
      ['Year', '2025'],
      ['Discipline', 'Mobility app design'],
      ['Context', 'Concept project'],
      ['Scope', 'Brand, UX flows, interface design'],
    ],
    art: 'islands',
    hero: pic('sailfish', 'screen-welcome', 352, 752, 'phone', 'The Sailfish welcome screen: “An experience that connects you to Hawaii whenever you set sail.”'),
    overview: {
      challenge:
        'Sailfish is imagined as the first hyperloop network across Hawaii: all seven islands linked by a dual-lane line with capacity for up to 200 people.',
      detail:
        'A brand-new kind of transport asks a lot of trust from its first riders. The app has to make booking feel familiar, explain what is new without alarming anyone, and keep people informed from the platform to arrival.',
      question: {
        label: 'Objective',
        text: 'Design a seamless, premium commute for inter-island travellers: intuitive booking, real-time tracking and an interface that reflects the islands’ natural beauty.',
      },
      figures: {
        items: [
          { value: '7', label: 'islands connected' },
          { value: '700+', label: 'km/h top speed' },
          { value: '200', label: 'people capacity' },
          { value: '2', label: 'lanes across the network' },
        ],
        source: 'From the project brief. Sailfish and its network are speculative.',
      },
    },
    process: [
      {
        stage: 'Discover',
        title: 'Imagine the service',
        text: 'A hyperloop for Hawaii: who rides it, between which islands, and what else it could carry. Cargo became part of the idea, a faster, cheaper option than air or sea freight for an island economy.',
      },
      {
        stage: 'Define',
        title: 'Set the objective',
        text: 'Make an unfamiliar, very fast way of travelling feel safe and effortless, from sign-up to the end of the ride.',
      },
      {
        stage: 'Develop',
        title: 'Brand and flows',
        text: 'A swept, sail-like mark, a deep ocean blue and island photography, then the core flow: sign up, plan, book, ride, look back.',
      },
      {
        stage: 'Deliver',
        title: 'The app',
        text: 'Onboarding, home, booking, ticket, live tracking, ride complete, history and profile, with parcels alongside rides.',
      },
    ],
    research: [
      {
        kind: 'route',
        title: 'One line, seven islands',
        text: 'The network the app is built around: all seven islands on one dual-lane line. Stations such as Oʻahu Park and Maui Station run through every screen.',
        stops: ['', 'Oʻahu', '', '', 'Maui', '', ''],
        facts: [
          { value: '700+ km/h', label: 'cruising speed' },
          { value: 'Rides + parcels', label: 'people and cargo on one network' },
        ],
      },
      {
        kind: 'flow',
        title: 'The journey through the app',
        text: 'Every screen answers one question, in the order a rider asks it.',
        steps: [
          { title: 'Sign up', text: 'Name and phone, or one tap with Google, Apple or Facebook. A short intro explains what Sailfish is.' },
          { title: 'Plan', text: 'From and to, with recent bookings and safety prompts close at hand.' },
          { title: 'Book', text: 'Time slots and passengers appear only after “Proceed”, one decision at a time.' },
          { title: 'Ticket', text: 'Route, time, coach, seat and passengers on one card, with a short window to cancel.' },
          { title: 'Track', text: 'A floating mini-ticket expands into a full-screen live map of the ride.' },
          { title: 'Arrive', text: 'A calm confirmation closes the trip, with a prompt to rate it.' },
          { title: 'Look back', text: 'Ride and parcel history, loyalty points and settings in the profile.' },
        ],
      },
    ],
    decisions: [
      {
        title: 'Explain the new before asking for anything',
        text: 'Most people have never ridden a hyperloop. A short introduction answers “What is Sailfish?” first, and sign-up asks only for a name and a phone number, or one tap with Google, Apple or Facebook. Safety prompts then stay close at hand on the home screen.',
        pics: [pic('sailfish', 'signup', 573, 690, 'paper', 'The sign-up screen beside the “What is Sailfish?” introduction')],
      },
      {
        title: 'One question per screen',
        text: 'Choosing a time and the number of passengers only appears after the route is set. Progressive disclosure keeps the load low and the errors few.',
        pics: [pic('sailfish', 'screen-booking', 295, 636, 'phone', 'The booking screen with time slots and passenger counters')],
      },
      {
        title: 'A ticket that turns into a map',
        text: 'After payment the ticket holds everything needed to board. During the ride it shrinks to a floating card and opens into live tracking.',
        pics: [
          pic('sailfish', 'screen-ticket', 182, 468, 'phone', 'The ticket with a QR code, route, coach and seats', 'Ticket'),
          pic('sailfish', 'screen-track', 222, 480, 'phone', 'Live tracking of the ride over a map of the islands', 'Live tracking'),
          pic('sailfish', 'screen-done', 182, 476, 'phone', 'Ride complete, with the journey summary', 'Ride complete'),
        ],
      },
      {
        title: 'Rides and parcels, one history',
        text: 'A two-tab history keeps trips and cargo apart but in one place. The profile adds rides taken and points earned.',
        pics: [pic('sailfish', 'history', 800, 734, 'deep', 'The history screen with ride and parcel tabs, and the profile screen in a hand')],
      },
    ],
    product: {
      title: 'A brand that belongs to the islands',
      text: 'A swept mark, a deep ocean blue and photography of the islands themselves. The interface stays dark and quiet so the landscape and the essentials stand out.',
      points: ['Wordmark and swept sail symbol', 'Ocean-blue palette over dark, quiet screens', 'Island photography behind key moments'],
      pics: [
        pic('sailfish', 'brand', 464, 462, 'photo', 'The Sailfish logo on a blue tile'),
      ],
    },
    details: {
      title: '',
      text: '',
      pics: [],
    },
    close: {
      shows: [
        'A new kind of travel made to feel familiar and safe',
        'Booking broken into small, single steps',
        'One flow from ticket to live tracking to arrival',
      ],
      deliverables: ['Brand mark', 'Onboarding', 'Booking flow', 'Ticket and live tracking', 'History and profile', 'Parcel bookings'],
      context: 'Concept project. Sailfish and its hyperloop network are speculative.',
      behance: 'https://www.behance.net/gallery/225607573/Sailfish-Hyperloop-Commuting-app',
    },
  },

  medwise: {
    slug: 'medwise',
    name: 'Medwise',
    kind: 'An app that checks medicines, food and drink for interactions',
    summary: 'Name what you take and see straight away whether it is safe together.',
    palette: { paper: '#EEF4FE', ink: '#0B1433', soft: '#DDE8FB', deep: '#020916', onDeep: '#E8F5FF', accent: '#0A56DF' },
    meta: [
      ['Year', '2025'],
      ['Discipline', 'Healthcare app design'],
      ['Context', 'Concept project'],
      ['Scope', 'Research, information architecture, brand, interface'],
    ],
    art: 'pills',
    hero: pic('medwise', 'hero', 1400, 789, 'photo', 'The Medwise logo beside a woman in profile'),
    overview: {
      challenge:
        'Medication errors and adverse drug interactions are among the causes of hospital admissions worldwide.',
      detail:
        'Reference sites such as Drugs.com, WebMD and Medscape exist, but checking whether two things are safe together is still not easy at home. Medwise set out to make that check accessible to anyone: patients, the people who care for them and the professionals they see.',
      question: {
        label: 'The aim',
        text: 'Make identifying drug-to-drug interactions accessible, for patient safety and safer medicine use at home.',
      },
    },
    process: [
      {
        stage: 'Discover',
        title: 'Set the context',
        text: 'Who is involved, from patients and their families to pharma companies, insurers and regulators, and which tools people already turn to.',
      },
      {
        stage: 'Define',
        title: 'Name the failures',
        text: 'Four everyday ways things go wrong: missing information, mistakes in self-reporting, mistakes in telling a doctor, and medicines that get overlooked.',
      },
      {
        stage: 'Develop',
        title: 'Structure, then wireframes',
        text: 'An information architecture with four branches from the home screen, then grey wireframes for every screen before any colour.',
      },
      {
        stage: 'Deliver',
        title: 'Brand and screens',
        text: 'A cross-shaped mark in navy and cobalt, the Urbanist typeface, and the finished screens: results, overview, saved medicines, database, logbook and medical details.',
      },
    ],
    research: [
      {
        kind: 'tiers',
        title: 'Who it serves',
        text: 'The stakeholders, from the people who use it every day to those who shape it from a distance.',
        tiers: [
          { label: 'Primary', items: ['Patients', 'Healthcare professionals', 'Family members'] },
          { label: 'Secondary', items: ['Pharma companies', 'Healthcare institutions', 'Insurance and tech'] },
          { label: 'Tertiary', items: ['Research', 'Medicine vendors', 'Regulatory bodies'] },
        ],
      },
      {
        kind: 'cards',
        title: 'Where it goes wrong',
        text: 'Four problems people face around their medicines, each one a reason an interaction slips through.',
        items: [
          { title: 'Lack of information' },
          { title: 'Errors in self-reporting' },
          { title: 'Errors in reporting to a doctor' },
          { title: 'Overlooked medication' },
        ],
      },
      {
        kind: 'tree',
        title: 'Four ways in from home',
        text: 'The information architecture: a short way in, then four branches, each a few taps deep.',
        entry: ['Intro', 'Sign in or sign up', 'Onboarding', 'Home'],
        branches: [
          {
            label: 'Search',
            nodes: [
              'Scan or type',
              'Add a drug, food or medicine',
              'Result: safe, warning or dangerous',
              'Details, side effects, timing',
              'Save, share or consult a physician',
              'History: view, delete, export',
            ],
          },
          { label: 'Profile', nodes: ['Personal database', 'Allergies and ongoing medicines', 'Medical conditions', 'Frequently used'] },
          { label: 'Drug database', nodes: ['All drug names', 'Search', 'Common side effects', 'Interactions with other drugs', 'Brand names'] },
          { label: 'Help and SOS', nodes: ['Family member', 'Ambulance'] },
        ],
      },
      {
        kind: 'swatches',
        title: 'Clinical, without the coldness',
        text: 'A navy and cobalt palette with a soft ice blue, and one rounded, friendly typeface.',
        colours: [
          { name: 'Navy blue', hex: '#002879' },
          { name: 'Cobalt', hex: '#0A56DF' },
          { name: 'Ice blue', hex: '#E8F5FF' },
          { name: 'Sterile white', hex: '#FFFFFF' },
          { name: 'Charcoal', hex: '#151515' },
        ],
        type: { name: 'Urbanist', note: 'in regular, semi-bold and bold, for every word in the app.' },
      },
    ],
    decisions: [
      {
        title: 'One clear verdict',
        text: 'Every check ends in a plain result, safe, warning or dangerous, before any detail. The reasons, side effects and alternatives follow for anyone who wants them.',
        pics: [],
      },
      {
        title: 'Food and drink count too',
        text: 'Interactions are not only between medicines. A search can add a drug, a food or a drink, so a question like “antibiotic with grapefruit juice?” has an answer.',
        pics: [],
      },
      {
        title: 'Your medicines, remembered',
        text: 'A profile holds allergies, ongoing medicines and conditions, and saved medicines sit one tap away, so nothing has to be recalled from memory at the doctor’s.',
        pics: [],
      },
      {
        title: 'Help is always visible',
        text: 'An SOS button sits on the main screens, leading straight to a family member or an ambulance.',
        pics: [],
      },
    ],
    product: {
      title: 'A mark people can trust',
      text: 'A rounded cross mark in navy and cobalt, carried from the app icon to a billboard. The billboard line sums up the product: keep yourself accountable.',
      points: ['Rounded cross mark in navy and cobalt', 'App icon and launch billboard', '“Keep yourself accountable.”'],
      pics: [
        pic('medwise', 'logo', 650, 350, 'photo', 'The Medwise logo on its construction grid'),
        pic('medwise', 'appicon', 654, 350, 'photo', 'The Medwise app icon on a phone home screen'),
        pic('medwise', 'billboard', 1340, 350, 'photo', 'A billboard reading “Medwise. Keep yourself accountable.”'),
      ],
    },
    details: {
      title: 'From grey boxes to finished screens',
      text: 'Every screen was laid out in grey first, then brought to life in the brand: results, overview, saved medicines, the A to Z database, a symptom logbook and medical details.',
      pics: [
        pic('medwise', 'wireframes', 1400, 1080, 'band', 'Grey wireframes of the home, database, emergency and profile screens', 'Wireframes'),
        pic('medwise', 'screens-a', 1400, 950, 'band', 'Finished screens: an interaction result, a drug overview and saved medicines', 'Results, overview and saved medicines'),
        pic('medwise', 'screens-b', 1400, 1285, 'band', 'Finished screens: the medicine database, the symptom logbook and medical details', 'Database, logbook and medical details'),
        pic('medwise', 'search', 1400, 789, 'band', 'A phone showing a Medwise search, resting on an orange chair', 'In use'),
      ],
    },
    close: {
      shows: [
        'A safety problem reduced to one clear answer',
        'An information architecture that stays a few taps deep',
        'A health brand that feels calm, not clinical',
      ],
      deliverables: ['Stakeholder map', 'Problem framing', 'Information architecture', 'Wireframes', 'Brand identity', 'Interface design'],
      context: 'Concept project. Not medical advice, and not a certified medical tool.',
      behance: 'https://www.behance.net/gallery/214356855/Medwise-Drug-Drug-Interaction-App',
    },
  },

  'ev-charging': {
    slug: 'ev-charging',
    name: 'EV Charging',
    kind: 'A system study and a portable charger for shared parking',
    summary: 'Charging an electric vehicle where most people actually park: in a shared residential lot.',
    palette: { paper: '#EEF1F4', ink: '#0D1116', soft: '#E1E6EB', deep: '#1B232D', onDeep: '#EAF0F7', accent: '#7A5504' },
    dark: { paper: '#0D1116', ink: '#EAF0F7', soft: '#161C24', deep: '#1B232D', onDeep: '#EAF0F7', accent: '#F2B84B' },
    meta: [
      ['Year', '2025'],
      ['Discipline', 'Mobility system design'],
      ['Context', 'Concept project'],
      ['Scope', 'System mapping, research, product design'],
    ],
    art: 'charger',
    hero: pic('ev-charging', 'sketch-render', 770, 490, 'photo', 'A rendered sketch of the charger on a wall beside its dimensioned drawing'),
    overview: {
      challenge:
        'On a map, India’s EV charging looks established. Study the system and it comes apart: no standard for fast chargers, little real-time support, range anxiety, and too few places to charge for the people who live in shared buildings.',
      detail:
        'The project maps the whole ecosystem first, then narrows to the place it fails most plainly: shared residential parking, where nobody is sure who pays for the installation, who does it, who maintains it, or how the electricity is paid for.',
      question: {
        label: 'The brief',
        text: 'How might we improve the charging experience for EV users in residential apartments with accessible, convenient and reliable solutions that fit daily routines, for residents, building management and service providers alike?',
      },
      figures: {
        items: [
          { value: '25 km', label: 'a charging station required every 25 km on highways and major roads' },
          { value: '3 × 3 km', label: 'at least one station in every urban grid of this size' },
          { value: '35 min', label: 'average trip length, a national figure from an insider' },
          { value: '4–5 km', label: 'average distance covered per trip' },
        ],
        source: 'Guidelines and averages as quoted on the project’s boards; trip figures from an interview with a charging-infrastructure designer.',
      },
    },
    process: [
      {
        stage: 'Discover',
        title: 'Map the system',
        text: 'A giga map of resources, behaviour, transport and energy, a causal loop of how the pieces push on each other, and a look at how people charge today.',
      },
      {
        stage: 'Define',
        title: 'Hear from the inside',
        text: 'An interview with a charging-infrastructure designer, then a problem statement and a brief focused on shared residential parking.',
      },
      {
        stage: 'Develop',
        title: 'Sketch, then story',
        text: 'An inspiration board, pages of form sketches, and a storyboard that follows one resident from the problem to the fix.',
      },
      {
        stage: 'Deliver',
        title: 'A 2-in-1 charger',
        text: 'A compact, portable unit for Level 1 and Level 2 charging, with a screen, a holder and a way to use a standard three-pin plug.',
      },
    ],
    research: [
      {
        kind: 'cards',
        title: 'Where the system breaks',
        text: 'Four things that pull the experience apart, even where the network looks well established.',
        items: [
          { title: 'No standard', text: 'There is no standardisation for fast chargers, and popular two-wheelers use different plugs.' },
          { title: 'Little real-time support', text: 'Stations with maintenance issues can leave users stranded when a location is out of service.' },
          { title: 'Range anxiety', text: 'Will it have good range? Will the battery degrade? Where can I charge?' },
          { title: 'Too little where people live', text: 'Charging slots in shared parking, offices and colleges are very limited.' },
        ],
      },
      {
        kind: 'cards',
        title: 'What an insider told us',
        text: 'Notes from a conversation with a charging-infrastructure designer at an EV maker.',
        items: [
          { title: '“Charging infrastructure becomes very important, especially when you live with your very own EV.”' },
          { title: '“At the moment, there is no standardisation for fast chargers.”' },
          { title: '“Battery swapping is not ideal: more moving parts, and reliability is lower than integrated.”' },
          { title: '“Wireless charging is suboptimal: with each mm of distance between pad and vehicle, efficiency differs drastically.”' },
        ],
        takeaway: 'The primary cause the interview traced: electricity is not for common usage, which leaves payment, installation and maintenance unanswered.',
      },
      {
        kind: 'cards',
        title: 'Four questions nobody had answered',
        text: 'For a resident in a shared building, charging raises four questions. The design answers each one.',
        items: [
          { title: 'Who pays for the installation?', text: 'The user pays for installing the charging infrastructure.' },
          { title: 'Who does the installation?', text: 'External service providers install it.' },
          { title: 'Who maintains it?', text: 'Service providers, during the warranty period; after that users pay a small fee.' },
          { title: 'How is the electricity paid for?', text: 'Once charging is done, payment goes directly to the residential complex.' },
        ],
      },
      {
        kind: 'cards',
        title: 'What it has to do',
        text: 'The key requirements from the brief.',
        items: [
          { title: 'Work in rural and urban India', text: 'Affordable, with Indian three-pin plugs, tolerating voltage fluctuations, at Level 1 and 2.' },
          { title: 'Be easy to use', text: 'Portable, safe and intuitive for people who are not technical.' },
          { title: 'Scale', text: 'For two-, three- and four-wheelers, without complex or fixed installation.' },
          { title: 'Solve real problems', text: 'Range anxiety, no rural access, high home-setup costs, inconsistent interfaces, no emergency charging.' },
          { title: 'Reduce dependence', text: 'Less reliance on public chargers and more confidence for new EV owners.' },
          { title: 'Fit the system', text: 'A user-centred, scalable solution that bridges infrastructure, behaviour and accessibility.' },
        ],
      },
    ],
    decisions: [
      {
        title: 'Start where people park',
        text: 'Shared residential parking is where charging slots are scarcest. People already charge scooters inside homes and entrances; the design starts from there.',
        pics: [pic('ev-charging', 'homes', 492, 169, 'photo', 'Three photographs of electric scooters being charged inside homes', 'How people charge today')],
      },
      {
        title: 'One charger for scooters and cars',
        text: 'The same unit charges an EV scooter or a car, and it is portable and compact, so residents do not have to juggle between a portable charger and a wall-mounted one.',
        pics: [pic('ev-charging', 'story-use', 303, 193, 'photo', 'Storyboard panels: the charger beside an electric scooter, and held at the boot of a car', 'One charger, two vehicles')],
      },
      {
        title: 'Plug into what already exists',
        text: 'The brief asks for Indian three-pin plugs and Level 1 and 2 charging, so the unit takes a standard three-pin charger and keeps the connection secure with a built-in pogo pin. Early sketches try holders, coiled cables and oval forms around that.',
        pics: [pic('ev-charging', 'sketch-coil', 770, 556, 'photo', 'Sketches of oval holders and coiled cables, with a standing figure for scale', 'Holders, coils and oval forms')],
      },
      {
        title: 'Settle the money up front',
        text: 'Once charging is done, payment can be sent directly to the residential complex, which answers how the electricity is paid for.',
        pics: [pic('ev-charging', 'story-pay', 299, 193, 'photo', 'Storyboard panels: a resident paying from a phone at the charger', 'Pay on the spot')],
      },
    ],
    product: {
      title: 'A 2-in-1 charger you can carry',
      text: 'A compact, lightweight unit that combines Level 1 and Level 2 charging. A built-in pogo pin keeps the connection secure, and a dedicated adapter lets you attach a standard three-pin charger. A touch screen greets the user, and the holder keeps the unit in place at home or on the go.',
      points: ['Level 1 and Level 2 charging in one unit', 'Pogo-pin connection, plus a three-pin plug point', 'Touch screen, power button, charging gun socket and holder'],
      pics: [pic('ev-charging', 'device-diagram', 1230, 590, 'deep', 'The charger from the front and the side, with its parts labelled: touch screen, power button, case and holder, charging gun socket, three-pin plug point')],
    },
    details: {
      title: 'From form studies to a dimensioned drawing',
      text: 'Pages of sketches tested shapes, plugs and holders before one form was drawn to scale.',
      pics: [
        pic('ev-charging', 'sketch-forms', 490, 380, 'photo', 'Pencil sketches of wall-mounted charger shapes', 'First shapes'),
        pic('ev-charging', 'sketch-notes', 1280, 595, 'photo', 'A sheet of annotated sketches of charger and holder concepts', 'Annotated concepts'),
      ],
    },
    close: {
      shows: [
        'A large system problem narrowed to one place where it can be solved',
        'Four unanswered questions about cost and care answered inside the design',
        'A charger that works with the plugs and vehicles people already have',
      ],
      deliverables: ['System map', 'Causal loop', 'Problem statement', 'Insider interview', 'Storyboard', 'Sketches', 'Product renders', 'Dimensioned drawing'],
      context: 'Concept project. The charger and its service model are proposals.',
      behance: 'https://www.behance.net/gallery/229720139/EV-Charging-ecosystem-System-Design',
    },
  },

  'audio-1': {
    slug: 'audio-1',
    name: 'Audio 1',
    kind: 'A speaker with a power bank built in, for travel',
    summary: 'A retro-minded portable speaker that also charges your phone.',
    palette: { paper: '#F3F0F1', ink: '#171515', soft: '#E7E2E4', deep: '#1B1B1B', onDeep: '#F3F0F1', accent: '#B33510' },
    meta: [
      ['Year', '2024'],
      ['Discipline', 'Consumer electronics'],
      ['Context', 'Concept study'],
      ['Scope', 'Research, sketching, CMF, interface detail, renders'],
    ],
    art: 'speaker',
    hero: pic('audio-1', 'product', 640, 385, 'photo', 'The Audio 1 speaker: a grey fabric body with two dials, a small screen and an orange pull loop'),
    overview: {
      challenge:
        'Audio 1 combines speaker functionality with integrated power bank technology, drawing on the iconic SK series by Braun, renowned for its retro design.',
      detail:
        'It is imagined as an ideal travel companion: something people carry outdoors and around the city that sounds good, looks considered and keeps their devices charged. The work starts by studying what makes classic Braun products read the way they do, then asks how that language fits a modern way of living.',
      question: {
        label: 'The idea',
        text: 'A single device that serves two needs at once, listening and charging, without looking like either a gadget or a battery.',
      },
    },
    process: [
      {
        stage: 'Discover',
        title: 'Study a design language',
        text: 'Seven words keep coming back in Braun’s products: functional, appealing, companion, sleek, connected, compact and retro.',
      },
      {
        stage: 'Define',
        title: 'Ask why a speaker',
        text: 'An empathy map and two personas, plus the case for a speaker from the user’s, the designer’s and the business’s side.',
      },
      {
        stage: 'Develop',
        title: 'Sketch, then hold it',
        text: 'Notebook pages of controls and grilles, then a cardboard model carried in the hand to feel the size.',
      },
      {
        stage: 'Deliver',
        title: 'Colour, material, finish',
        text: 'A graphite and orange palette, four materials in two finishes, a small screen, and final renders.',
      },
    ],
    research: [
      {
        kind: 'cards',
        title: 'Seven words from Braun’s language',
        text: 'Studying Braun products showed what they have in common.',
        items: [
          { title: 'Functional' },
          { title: 'Appealing' },
          { title: 'Companion' },
          { title: 'Sleek' },
          { title: 'Connectivity' },
          { title: 'Compact' },
          { title: 'Retro' },
        ],
      },
      {
        kind: 'tiers',
        title: 'Why a speaker?',
        text: 'The case for the product, from three sides.',
        tiers: [
          { label: 'User perspective', items: ['Portability and versatility', 'Functionality and convenience', 'Aesthetic appeal'] },
          { label: 'Design perspective', items: ['Efficiency in space utilisation', 'User interaction and interface', 'Distinctive design language'] },
          { label: 'Business perspective', items: ['Market differentiation and appeal', 'Production efficiency and sustainability', 'Brand recognition and loyalty'] },
        ],
      },
      {
        kind: 'empathy',
        title: 'Who it is for',
        text: 'An empathy map of the person Audio 1 is designed around.',
        quadrants: [
          {
            label: 'Hear',
            items: ['Information about multifunctional gadgets and convenience', 'Discussions on sustainability and eco-friendly materials'],
          },
          {
            label: 'Does',
            items: ['Engages in various activities, both urban and outdoor', 'Seeks devices that match modern living needs and enhance productivity'],
          },
          {
            label: 'Thinks',
            items: [
              'Values convenience and wants gadgets that complement their lifestyle',
              'Seeks a balance between functionality, aesthetics and practicality in tech products',
            ],
          },
          {
            label: 'Says',
            items: ['Needs tech that suits their lifestyle and values', 'Wants a gadget that integrates seamlessly into their lifestyle'],
          },
        ],
        takeaway: 'Great sound, a compact and stylish form, sustainable materials and a way to charge a phone: all in one object.',
      },
      {
        kind: 'cards',
        title: 'Two people, in their words',
        text: 'The personas the design was checked against.',
        items: [
          {
            title: '“I need a speaker that’s not just about great sound but also respects nature: built from sustainable materials and ready to charge my devices on the go.”',
            text: 'Aarav Patel, 37, music and tech enthusiast',
          },
          {
            title: '“I look for compact, stylish tech that keeps up: great sound, minimalist design, and a built-in charger for my smartphone.”',
            text: 'Preeti Kohli, 28, city dweller',
          },
        ],
      },
      {
        kind: 'swatches',
        title: 'Colour, material, finish',
        text: 'One bright note against a quiet graphite.',
        colours: [
          { name: 'Urban Sunset', hex: '#FF6230' },
          { name: 'Graphite Veil', hex: '#535353' },
        ],
        type: { name: 'Materials', note: 'ABS plastic, grey fabric, silicone rubber and tempered glass, in smooth and grainy finishes.' },
      },
    ],
    decisions: [
      {
        title: 'Two jobs in one body',
        text: 'Building a power bank into the speaker means one object to carry instead of two, and a reason to keep it in the bag.',
        pics: [],
      },
      {
        title: 'Think in controls first',
        text: 'Braun’s products look simple, but every measurement hides a decision: the position of a dial, a button or an antenna. Sketching the controls and the grille first meant each element had a reason to be where it is.',
        pics: [],
      },
      {
        title: 'Hold it before building it',
        text: 'A cardboard model, marked with the dials and the screen, showed how it feels to carry and hold long before any rendering.',
        pics: [],
      },
      {
        title: 'Screens make things feel alive',
        text: 'A small screen shows the time, the battery level and what is playing, so a quiet object can still tell you what it is doing.',
        pics: [],
      },
    ],
    product: {
      title: 'Quiet, sturdy, ready to travel',
      text: 'A fabric-wrapped body with a graphite-grey end, two dials, a small screen and a bright orange loop. Urban Sunset appears only where a hand touches the object, against an otherwise quiet graphite.',
      points: ['Speaker and power bank in one body', 'Two dials, play and pause, and four charge lights', 'A screen for the time, the battery and what is playing'],
      pics: [pic('audio-1', 'screen', 560, 535, 'photo', 'A close view of the Audio 1 screen showing the time and an 85% battery level')],
    },
    details: {
      title: 'From notebook to cardboard',
      text: 'The sketchbook, the worktable and a cardboard model: how the shape was found.',
      pics: [
        pic('audio-1', 'sketchbook', 775, 698, 'photo', 'A sketchbook open on pages of speaker and control studies', 'Sketching the controls'),
        pic('audio-1', 'worktable', 615, 400, 'photo', 'A laptop and handwritten notes reading “portable speaker”', 'Words on the worktable'),
        pic('audio-1', 'cardboard', 615, 378, 'photo', 'Two views of a cardboard model held in a hand', 'A cardboard model, in the hand'),
        pic('audio-1', 'render-dark', 1400, 800, 'band', 'The Audio 1 speaker in low light, with an orange loop and four charge lights', 'Audio 1 in low light'),
      ],
    },
    close: {
      shows: [
        'A design language studied before it was borrowed',
        'Two needs, listening and charging, solved in one object',
        'Controls, materials and screen thought through together',
      ],
      deliverables: ['Design study', 'Empathy map', 'Personas', 'Sketches', 'Cardboard model', 'CMF direction', 'Screen studies', 'Product renders'],
      context: 'Concept study inspired by the Braun SK series. Not affiliated with or endorsed by Braun.',
      behance: 'https://www.behance.net/gallery/190090001/Audio-1',
    },
  },

  osmo: {
    slug: 'osmo',
    name: 'OSMO Vision 1',
    kind: 'A binocular proposed for a drone and camera maker',
    summary: 'Study a brand until its shapes make sense, then design the product it has not made yet.',
    palette: { paper: '#D9D9D9', ink: '#141414', soft: '#E8E8E8', deep: '#111315', onDeep: '#F2F2F2', accent: '#0A58B2' },
    meta: [
      ['Year', '2024'],
      ['Discipline', 'Product development'],
      ['Context', 'Team project, 20 days'],
      ['Scope', 'Brand study, ideation, foam models, CMF'],
    ],
    art: 'binoculars',
    hero: pic('osmo', 'body-top', 1400, 296, 'photo', 'The top of the OSMO Vision 1 body, with pebbles floating around it against black'),
    overview: {
      challenge: 'The goal of this project was to analyse a brand and deliver a potential product for it.',
      detail:
        'The brand is DJI, whose aim is to give people a complete and versatile toolkit for capturing and creating content. The team studied its users, its portfolio and its market, then looked for a product that could sit in that family and be launched in the future. The answer was a binocular: OSMO Vision 1.',
      question: {
        label: 'The aim',
        text: 'Understand the thinking behind the brand’s products, then shortlist a new product that fits the portfolio.',
      },
      figures: {
        items: [
          { value: '20', label: 'days from brief to proposal' },
          { value: '5', label: 'people on the team' },
          { value: '70%', label: 'of the drone market held by DJI, as the board states it' },
          { value: '4', label: 'factors consumers use to compare drones' },
        ],
        source: 'From the project’s boards. A speculative study, not affiliated with DJI.',
      },
    },
    process: [
      {
        stage: 'Discover',
        title: 'Research the brand',
        text: 'A brief, then primary and secondary research: the brand’s story, its users, its products and the market around it.',
      },
      {
        stage: 'Define',
        title: 'Decode the brand',
        text: 'Aesthetic attributes, brand identity and market projection, boiled down to a design brief and a choice of product.',
      },
      {
        stage: 'Develop',
        title: 'Generate forms fast',
        text: 'Rapid sketching, speed form generation and a red-dot method to pick, then foam models to test the shapes.',
      },
      {
        stage: 'Deliver',
        title: 'Test and refine',
        text: 'Mock-ups, fitment and renders, learning, iterating and repeating until the concept was final.',
      },
    ],
    research: [
      {
        kind: 'tiers',
        title: 'Who the brand serves',
        text: 'The people the brand builds for, and what it builds.',
        tiers: [
          { label: 'User base', items: ['Adventure enthusiasts', 'Security personnel', 'Content creators', 'Nature photographers'] },
          { label: 'Product portfolio', items: ['Drones', 'Cameras', 'Gimbals', 'Robots'] },
        ],
      },
      {
        kind: 'cards',
        title: 'Thirteen words for the brand',
        text: 'Words from the team’s brand-analysis notes, all pointing at one consumer connection.',
        items: [
          { title: 'Stealth' },
          { title: 'Reliable' },
          { title: 'Compact' },
          { title: 'Dynamic' },
          { title: 'Versatile' },
          { title: 'Rugged' },
          { title: 'Smart' },
          { title: 'Homing' },
          { title: 'Adaptability' },
          { title: 'Modular' },
          { title: 'Connection' },
          { title: 'Limitless' },
          { title: 'Progressive' },
        ],
      },
      {
        kind: 'tiers',
        title: 'The market around it',
        text: 'The other makers in the space, and what consumers weigh when choosing a drone.',
        tiers: [
          { label: 'Market players', items: ['Skydio', 'Parrot', 'Autel', 'Yuneec'] },
          { label: 'How consumers compare', items: ['Performance', 'Ease of use', 'Quality and safety', 'Customer support'] },
        ],
      },
      {
        kind: 'cards',
        title: 'Why binoculars?',
        text: 'The reasoning for a binocular in the line-up, built on what the brand already does best.',
        items: [
          { title: 'Seamless integration' },
          { title: 'Product integration' },
          { title: 'Advanced imaging' },
          { title: 'Image stabilisation' },
          { title: 'High-resolution optics' },
        ],
      },
      {
        kind: 'swatches',
        title: 'Colour, material, finish',
        text: 'A palette of greys and blacks with two signal colours, and a short list of materials and finishes.',
        colours: [
          { name: 'Warm grey', hex: '#B9B6AF' },
          { name: 'Slate', hex: '#58606B' },
          { name: 'Graphite', hex: '#313536' },
          { name: 'Signal green', hex: '#12CF12' },
          { name: 'Signal orange', hex: '#FF5E2F' },
          { name: 'Charcoal', hex: '#262626' },
          { name: 'Dark grey', hex: '#444444' },
          { name: 'Off white', hex: '#FAF6F3' },
        ],
        type: { name: 'Materials', note: 'ABS plastic, carbon fibre, aluminium and rubber, in shiny, matte and grainy finishes.' },
      },
    ],
    decisions: [
      {
        title: 'Read the brand before drawing',
        text: 'The brand’s aim is a complete, versatile toolkit for capturing content, and its boards read simplicity, modernity and innovation down the margin. The study came first; the shapes followed.',
        pics: [],
      },
      {
        title: 'Borrow the family’s shapes',
        text: 'The foam models were annotated with what they borrow: the pill shape of drone fans, the core shape of gimbals and antennas, the rear surface of almost every drone, and surfaces that meet together at one point.',
        pics: [],
      },
      {
        title: 'Carve it to test it',
        text: 'Foam models let the team judge volume, proportion and surface play in the hand, with section lines to read each form, before any shape was settled.',
        pics: [],
      },
      {
        title: 'Choose what fits the line-up',
        text: 'After the brand study the team shortlisted products that could fit the portfolio and be launched in future. A binocular, which builds on the imaging and stabilisation the brand already works with, was the proposal.',
        pics: [],
      },
    ],
    product: {
      title: 'OSMO Vision 1',
      text: 'A binocular in the brand’s language: a dark, textured body with a ridge along the top, ribbed rings on each barrel and a stripe of orange at one end. The name is engraved on the top.',
      points: ['A dark, textured body', 'A ribbed ring on each barrel', 'A stripe of orange at one end'],
      pics: [],
    },
    details: {
      title: 'Forms found in foam',
      text: 'Each model carries its own notes: what it borrows, where the surfaces play, and where they meet.',
      pics: [pic('osmo', 'attribute', 1295, 690, 'paper', 'Foam models of binocular forms, marked with blue section lines and handwritten notes', 'The attribute study: what each form borrows from the brand')],
    },
    close: {
      shows: [
        'A brand decoded before a single shape was drawn',
        'A product chosen because it fits the line-up, not only because it could be made',
        'A form found by cutting foam, not by software alone',
      ],
      deliverables: ['Brand study', 'Market analysis', 'Design brief', 'Rapid sketches', 'Foam models', 'CMF direction', 'Render'],
      context: 'Team project, completed in 20 days. A speculative study; not affiliated with or endorsed by DJI.',
      behance: 'https://www.behance.net/gallery/192907129/OSMO-VISION-1',
    },
  },

  bedizen: {
    slug: 'bedizen',
    name: 'Bedizen',
    kind: 'A cranial audio headset, built on bone conduction',
    summary: 'A headset that leaves the ear open, for people who want to hear the world and everything else too.',
    palette: { paper: '#F2F9F5', ink: '#0F1F1A', soft: '#DDEEE5', deep: '#1E4A3A', onDeep: '#EAF7F0', accent: '#2A6B52' },
    meta: [
      ['Year', '2024'],
      ['Discipline', 'Wearable product design'],
      ['Context', 'Concept project'],
      ['Scope', 'Research, ideation, product design, exploded view'],
    ],
    art: 'ear',
    hero: pic('bedizen', 'render', 1400, 812, 'photo', 'The Bedizen headset, a rounded green pod with a glass front, floating among green spheres'),
    overview: {
      challenge:
        'Cranial audio headsets deliver sound as vibrations through the bones of the head, bypassing the outer and middle ear. The ear canal stays open, so outside sound still gets in.',
      detail:
        'That makes them a good choice wherever hearing traffic or other sounds matters, and for people whom ordinary earbuds do not serve. Bedizen takes the technology and designs it for people with minor hearing impairments and congenital conditions like anotia, and for anyone who wants to wear it every day.',
      question: {
        label: 'The brief',
        text: 'Design cranial audio headsets that blend into everyday life while delivering high-quality, efficient sound, with accessibility, comfort and discretion first.',
      },
      figures: {
        items: [
          { value: '3', label: 'per 1,000 births have anotia' },
          { value: '31%', label: 'of adults aged 65 and over live with mild hearing loss' },
          { value: '26%', label: 'of users expressed interest in daily wear' },
          { value: '$603.29M', label: 'projected market by 2030' },
        ],
        source: 'Figures from the project’s own research, as stated on its boards.',
      },
    },
    process: [
      {
        stage: 'Discover',
        title: 'Learn how it works',
        text: 'How bone conduction reaches the inner ear, where it began, and what it is used for today, from military communication to everyday listening.',
      },
      {
        stage: 'Define',
        title: 'Size the need',
        text: 'The market, who it serves and what daily wear could offer, then a design brief built on accessibility, comfort and discretion.',
      },
      {
        stage: 'Develop',
        title: 'Try it on heads',
        text: 'Forms drawn directly on profiles of many different heads, to see how each sits behind and around the ear.',
      },
      {
        stage: 'Deliver',
        title: 'A pod that fits',
        text: 'A rounded pod with a glass front, drawn out as an exploded view of every part inside it.',
      },
    ],
    research: [
      {
        kind: 'growth',
        title: 'A market still growing',
        text: 'Anotia remains a specialised niche, but lifestyle and mild hearing loss segments are expected to drive expansion through technology and demographic trends. Regional figures as the project lists them.',
        from: { value: '$376.65M', label: 'Present' },
        to: { value: '$603.29M', label: 'By 2030' },
        regions: [
          { value: '19.7%', label: 'USA' },
          { value: '13.5%', label: 'Asia' },
          { value: '10%', label: 'Europe' },
          { value: '11.2%', label: 'Africa and Middle East' },
        ],
      },
      {
        kind: 'stats',
        title: 'Who it is for',
        text: 'Three groups the research set out to serve.',
        items: [
          { value: '3', label: 'per 1,000 births: anotia' },
          { value: '31%', label: 'of adults 65 and over: mild hearing loss' },
          { value: '26%', label: 'of users: interested in daily wear' },
        ],
        source: 'From the project’s own research.',
      },
      {
        kind: 'stats',
        title: 'What daily use could change',
        text: 'The touchpoints the project set out to improve, with the figures it cites.',
        items: [
          { value: '45%', label: 'reduction in ear fatigue' },
          { value: '68%', label: 'improved comfort during prolonged usage' },
          { value: '57%', label: 'improved ear hygiene and reduction in infections' },
          { value: '49%', label: 'added spatial awareness during daily tasks' },
        ],
        source: 'From the project’s own research.',
      },
    ],
    decisions: [
      {
        title: 'Leave the ear open',
        text: 'Sound travels through the bone to the cochlea, so nothing needs to sit in the ear canal. People can still hear traffic and conversation, which is why bone conduction suits the outdoors and everyday life.',
        pics: [pic('bedizen', 'ear-diagram', 420, 420, 'sketch', 'A diagram of the ear showing sound waves travelling through the bone to the cochlea', 'How it works: sound reaches the inner ear through bone')],
      },
      {
        title: 'Keep it discreet',
        text: 'The brief asks for accessibility, comfort and discretion. A first row of profile sketches tried slim forms that sit behind the ear.',
        pics: [pic('bedizen', 'heads-sketch', 940, 140, 'sketch', 'A row of side-on head sketches with different headset forms around the ear', 'Forms behind the ear')],
      },
      {
        title: 'Try it on real heads',
        text: 'Forms were then drawn over photographs of different heads and hairstyles, with contact points marked, so each idea was judged on how it sits, not only how it looks alone.',
        pics: [pic('bedizen', 'heads-photos', 940, 475, 'photo', 'Photographs of side profiles with headset forms drawn in red around the ear, and sketches of contact points', 'Ideas drawn on different heads')],
      },
    ],
    product: {
      title: 'Everything inside the pod',
      text: 'An exploded view shows what the headset is made of: a battery pack and connector, a PCB, a holding plate, a copper coil, a woofer, a vibrating membrane and a casing, with a microphone module and connecting wires.',
      points: ['Bone-conduction transducer: coil, woofer and vibrating membrane', 'PCB, battery pack and connector', 'A microphone module and a casing'],
      pics: [pic('bedizen', 'exploded', 1160, 570, 'sketch', 'An exploded view of the headset with each part labelled: battery pack, battery connector, PCB, holding plate, copper coil, woofer, vibrating membrane, casing, microphone module, connecting wires')],
    },
    details: { title: '', text: '', pics: [] },
    close: {
      shows: [
        'A technology explained clearly enough to design with',
        'Forms tested on many heads, not drawn in isolation',
        'A product designed for the people existing earbuds overlook',
      ],
      deliverables: ['Technology study', 'Market analysis', 'Consumer research', 'Design brief', 'Ideation', 'Exploded view', 'Product renders'],
      context: 'Concept project. A design proposal, not a certified hearing device.',
      behance: 'https://www.behance.net/gallery/190092645/Bedizen-Cranial-Audio-Headset',
    },
  },

  'ice-tray': {
    slug: 'ice-tray',
    name: 'Ice Tray',
    kind: 'A universal-design ice tray',
    summary: 'A kitchen object rethought for every hand: fill it, freeze it, and pop out the ice without a twist.',
    palette: { paper: '#F3F3F3', ink: '#10201B', soft: '#E4E7E5', deep: '#1B3A2E', onDeep: '#EAF4EE', accent: '#256A41' },
    meta: [
      ['Year', '2023'],
      ['Discipline', 'Universal design'],
      ['Context', 'College project'],
      ['Scope', 'Market study, sketching, product design, usability'],
    ],
    art: 'icetray',
    hero: pic('ice-tray', 'colourways', 1320, 650, 'photo', 'Three Ice Tray units in blue, grey and green, each with a frosted cover'),
    overview: {
      challenge:
        'An ice tray is one of the simplest objects in a kitchen, but traditional designs still have real problems: water spills while filling, trays stack poorly in the freezer, and cubes are hard to remove without force.',
      detail:
        'This universal-design project works on those three problems at once, for people of all abilities. The principles it follows are user-centred design, usability and equitable use.',
      question: {
        label: 'The brief',
        text: 'Design a universally accessible, user-friendly ice tray: minimal water spillage when filling, efficient stacking, easy removal without excessive force, and tolerance for filling errors.',
      },
      figures: {
        items: [
          { value: '21', label: 'ice cubes in one tray' },
          { value: '3', label: 'parts: cover, tray and base' },
          { value: '3', label: 'colourways' },
          { value: '6', label: 'steps from filling to ice' },
        ],
        source: 'From the project’s boards.',
      },
    },
    process: [
      {
        stage: 'Discover',
        title: 'Look at what exists',
        text: 'A market study of ice trays and bottles: lids that divide, bottles, metal moulds with levers, and press-and-release mechanisms.',
      },
      {
        stage: 'Define',
        title: 'Name the problems',
        text: 'Analysis and synthesis turned the study into three problems to solve: spillage, stackability and removal, plus tolerance for errors.',
      },
      {
        stage: 'Develop',
        title: 'Mood and sketches',
        text: 'A moodboard of translucent, flexible and ribbed materials, and sketches of trays, sliding lids, springs and shapes.',
      },
      {
        stage: 'Deliver',
        title: 'Three parts, tested',
        text: 'A translucent cover, a 21-cube tray and a base with a spring, shown in three colours and tested in a six-step usability study.',
      },
    ],
    research: [
      {
        kind: 'cards',
        title: 'What the market already tries',
        text: 'Six approaches the study looked at, each a different answer to the same small problems.',
        items: [
          { title: 'Lid as a divider' },
          { title: 'Lid to avoid spillage' },
          { title: 'Bottled up' },
          { title: 'Metal mould with a mechanism' },
          { title: 'Press and release mechanism' },
          { title: 'Sleek and sectioned' },
        ],
      },
      {
        kind: 'cards',
        title: 'What it has to do',
        text: 'The brief, as four requirements that any hand should be able to meet.',
        items: [
          { title: 'Spill less', text: 'Minimise water spillage during filling.' },
          { title: 'Stack well', text: 'Stack efficiently to use freezer space.' },
          { title: 'Release easily', text: 'Remove ice cubes without excessive force.' },
          { title: 'Forgive errors', text: 'Tolerate filling mistakes, for users of all abilities.' },
        ],
      },
      {
        kind: 'flow',
        title: 'Six steps, no twisting',
        text: 'The usability study, from the first touch to the ice.',
        steps: [
          { title: 'Take the product', text: 'Pick up the tray with the cover on.' },
          { title: 'Slide the cover', text: 'Slide it off to reveal the tray.' },
          { title: 'Fill with water', text: 'Fill the tray according to your need.' },
          { title: 'Cover and freeze', text: 'Slide the cover back, and let it freeze.' },
          { title: 'Push to release', text: 'Take it out and push the tray to let the ice slide up.' },
          { title: 'You have the ice', text: 'The cubes are ready, with no twist or turn.' },
        ],
      },
    ],
    decisions: [
      {
        title: 'Design for every hand',
        text: 'The tray is judged by who can use it. The brief asks for tolerance for filling errors and for use by people of all abilities, so spills, force and fiddly steps are the things to remove.',
        pics: [pic('ice-tray', 'analysis', 1200, 320, 'sketch', 'Line drawings of a standard ice tray being twisted, stacked and filled under a tap', 'The problems with a standard tray: twisting, stacking, filling')],
      },
      {
        title: 'Release without a twist',
        text: 'The tray insert is made from two materials, ABS plastic and silicone, so cubes come out without any twist or turn. Curved protrusions in the base then pop the ice when the tray is pushed down, using a simple spring.',
        pics: [pic('ice-tray', 'sketches', 640, 690, 'sketch', 'Sketches of ice trays with sliding lids, silicone inserts and a spring release', 'Sliders, silicone and springs')],
      },
      {
        title: 'One product, three colours',
        text: 'The same tray comes in blue, grey and green, each with a frosted cover and a fine-grained finish.',
        pics: [pic('ice-tray', 'views', 1300, 560, 'paper', 'The green Ice Tray seen from above, from the side and from the end')],
      },
    ],
    product: {
      title: 'Three parts, one calm object',
      text: 'A translucent cover holds up the ice and prevents water spillage. The ice tray itself, a stencil that holds 21 cubes, is made from ABS plastic and silicone. A base tray with curved protrusions pops the ice when the tray is pushed down, through a simple spring mechanism.',
      points: ['Translucent cover: holds the ice and prevents spillage', 'Ice tray: 21 cubes, ABS plastic and silicone', 'Base tray: curved protrusions and a simple spring'],
      pics: [pic('ice-tray', 'exploded', 1190, 670, 'paper', 'An exploded view of the Ice Tray: a translucent cover, a 21-cube ice tray and a base tray, each described')],
    },
    details: {
      title: 'The usability study',
      text: 'Each step drawn out, from picking up the tray to the ice sliding free.',
      pics: [pic('ice-tray', 'usability', 1210, 640, 'sketch', 'Seven drawn steps: take the product, slide the cover, fill water, slide the cover back, freeze, push the tray, and the ice slides out', 'From the first touch to “You have the ice!”')],
    },
    close: {
      shows: [
        'A simple object looked at closely enough to improve',
        'Universal design applied as a method, not a label',
        'A mechanism that takes the force out of removing ice',
      ],
      deliverables: ['Market study', 'Analysis and synthesis', 'Moodboard', 'Sketches', 'Exploded view', 'Colourways', 'Usability study'],
      context: 'College project. A concept; not a manufactured product.',
      behance: 'https://www.behance.net/gallery/210538601/Ice-Tray-Universal-Design',
    },
  },

  palan: {
    slug: 'palan',
    name: 'Palan',
    kind: 'A brand and packaging for a plantation kit',
    summary: 'A kit that makes starting a garden feel like looking after something, not a chore.',
    palette: { paper: '#FBF6E4', ink: '#26301A', soft: '#F0E6C4', deep: '#516F36', onDeep: '#FFF7C4', accent: '#8A4A12' },
    meta: [
      ['Year', '2024'],
      ['Discipline', 'Packaging and brand design'],
      ['Context', 'College project'],
      ['Scope', 'Brand, illustration, packaging form, mock-ups'],
    ],
    art: 'plantbox',
    hero: pic('palan', 'field-tree', 1164, 1150, 'photo', 'The Palan plantation kit, a kraft carry box printed with leaf drawings, resting against a tree among yellow flowers'),
    overview: {
      challenge: 'The objective is to enrich the gardening experience for amateurs and beginners, at home, at a desk, indoors, as a hobby or as therapy.',
      detail:
        'Palan is a brand and a packaged plantation kit. It speaks to beginners and amateurs looking for convenience, educational resources or a gift, and it is aimed at partners such as nurseries, NGOs, agricultural suppliers and government bodies, online and offline.',
      question: {
        label: 'The aim',
        text: 'Enrich the gardening experience for beginners, in a pack that is easy to carry, honest about what it is made of and good to give.',
      },
      figures: {
        items: [
          { value: '5', label: 'colours in the brand palette' },
          { value: '100%', label: 'biodegradable, as printed on the pack' },
          { value: '4', label: 'people who inspired the brand' },
          { value: '3', label: 'final card mock-ups' },
        ],
        source: 'From the project’s boards.',
      },
    },
    process: [
      {
        stage: 'Discover',
        title: 'Set the objective',
        text: 'Who gardening is for, why it matters, and who might help it reach more people.',
      },
      {
        stage: 'Define',
        title: 'Create the brand',
        text: 'A name with a meaning, a mark built on a golden spiral, five colours, one typeface and a tagline.',
      },
      {
        stage: 'Develop',
        title: 'Draw, then fold',
        text: 'Dozens of pack forms sketched, then built from paper and card to see which one holds, opens and carries well.',
      },
      {
        stage: 'Deliver',
        title: 'Print and photograph',
        text: 'Line illustrations for the pack, final card mock-ups, and the finished kit photographed outdoors.',
      },
    ],
    research: [
      {
        kind: 'tiers',
        title: 'Who it is for',
        text: 'The people the kit is for, and the organisations that could help it reach them.',
        tiers: [
          { label: 'Gardeners', items: ['Beginners and amateurs seeking convenience', 'Educational resources', 'Gifting options'] },
          { label: 'Partners', items: ['Government bodies', 'NGOs', 'Agricultural suppliers', 'Corporations', 'Nurseries'] },
        ],
      },
      {
        kind: 'cards',
        title: 'A name that means something',
        text: 'The brand starts from one word.',
        items: [
          { title: 'पालन (Palan)', text: 'To nurture. To take care.' },
          { title: 'The mark', text: 'The Devanagari letter पा, drawn as a pot with a sprouting leaf, built on a golden spiral.' },
          { title: '“Nurture nature, nurture you.”', text: 'The tagline.' },
        ],
      },
      {
        kind: 'swatches',
        title: 'Colours from the garden',
        text: 'Soft cream and warm clay against two greens.',
        colours: [
          { name: 'Cream', hex: '#FFF7C4' },
          { name: 'Sand', hex: '#DDA15E' },
          { name: 'Clay', hex: '#BC6C25' },
          { name: 'Leaf', hex: '#98BF64' },
          { name: 'Forest', hex: '#516F36' },
        ],
        type: { name: 'Montserrat', note: 'in regular, bold and thin, for everything the pack says.' },
      },
      {
        kind: 'cards',
        title: 'People who inspired it',
        text: 'Four people who turned land green, each given a card in the brand’s story.',
        items: [
          { title: 'V. Vidyadharan', text: 'A Kerala advocate for sustainability who harnesses rainwater and promotes organic farming.' },
          { title: 'Saalumarada Thimmakka', text: 'The “Mother of Trees”, who planted nearly 400 banyan trees.' },
          { title: 'Pamela and Anil Malhotra', text: 'Turned a small piece of barren land in the Western Ghats into a thriving forest sanctuary.' },
          { title: 'Jadav Payeng', text: 'The “Forest Man of India”, who transformed a barren sandbar into a forest.' },
        ],
      },
    ],
    decisions: [
      {
        title: 'Start with the name',
        text: 'Palan means to nurture and to take care, which is what a beginner is about to do. The mark turns the letter पा into a pot with a leaf rising from it, and the whole brand speaks in one tagline.',
        pics: [pic('palan', 'brand-logo', 1160, 356, 'photo', 'The Palan mark and its golden-spiral construction beside the word पालन, meaning to nurture, to take care'), pic('palan', 'brand-tagline', 1160, 314, 'photo', 'The tagline “Nurture nature, Nurture you” beside the white PALAN wordmark on dark green')],
      },
      {
        title: 'Draw the garden on the box',
        text: 'The packaging is covered in line illustration: hanging pots, leaves and the people who tend them. Printed in dark ink on kraft board, the drawings echo the garden the kit grows.',
        pics: [pic('palan', 'plants', 1130, 810, 'sketch', 'Black line drawings of hanging plants in geometric pots', 'Hanging plants'), pic('palan', 'people', 1200, 330, 'sketch', 'Line drawings of four people tending plants', 'The people who tend them')],
      },
      {
        title: 'Fold it by hand',
        text: 'Dozens of pack forms were sketched before any was built. Paper and card models then tested the forms in three dimensions.',
        pics: [pic('palan', 'ideation', 1190, 600, 'sketch', 'Pages of sketches of box and pack forms', 'Forms for the pack'), pic('palan', 'models', 1175, 214, 'photo', 'Four paper and card models of different pack forms', 'Paper and card models')],
      },
      {
        title: 'Test the last model',
        text: 'The final form is a wedge-shaped carry box with a handle at the top. Three full-size card mock-ups, shown in sequence, refined its folds.',
        pics: [
          pic('palan', 'final-1', 322, 452, 'photo', 'The first final card mock-up, a pale box with a handle'),
          pic('palan', 'final-2', 356, 452, 'photo', 'The second card mock-up, with a clean wedge shape'),
          pic('palan', 'final-3', 322, 452, 'photo', 'The third card mock-up, in brown corrugated board on a table'),
        ],
      },
    ],
    product: {
      title: 'A kit made to be carried and given',
      text: 'A kraft-board box with a handle, printed with leaf and hanging-plant drawings and a green label that reads “Plantation Kit: Nurture Nature, Nurture You”. The pack states that it is made in India, 100% biodegradable and sealed with natural adhesive.',
      points: ['Kraft board with a carry handle', 'Line illustration printed in dark ink', 'Made in India, 100% biodegradable, natural adhesive'],
      pics: [pic('palan', 'artwork', 570, 598, 'photo', 'The flat pack artwork: the Palan mark, a green “Plantation Kit” label and leaf drawings along the bottom')],
    },
    details: {
      title: 'The kit, out in the world',
      text: 'Photographed outdoors: carried by hand, among branches and on a wooden spool.',
      pics: [
        pic('palan', 'field-row', 1164, 484, 'photo', 'Three photographs: the box carried by hand while walking, held up in front of leaves, and opened to show its inside', 'Carried, held and opened'),
        pic('palan', 'field-spool', 1164, 1540, 'photo', 'The Palan box on a wooden surface in front of a large wooden spool', 'On a wooden spool'),
      ],
    },
    close: {
      shows: [
        'A brand built from one word and carried through everything printed',
        'Packaging that is also the illustration',
        'A form found by folding card, not only by drawing it',
      ],
      deliverables: ['Brand identity', 'Colour and type', 'Line illustrations', 'Pack ideation', 'Card models', 'Final mock-ups', 'Packaging artwork', 'Photography'],
      context: 'College project. A packaging concept; not a product in market.',
      behance: 'https://www.behance.net/gallery/210581509/Palan-Packaging-Design',
    },
  },
}

