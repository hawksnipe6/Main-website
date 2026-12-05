// The home page's selected-work ticker: one scene per project, in the order they run.
//
// Each scene is built in CSS around the project's own images, so it is sharp at any size and follows
// nothing but the card's shape. A website or an app is shown on a device (monitor, laptop or phones);
// an object or a brand is shown as its own render or poster, full bleed.
//
// To use a finished mockup export instead, give a project `{ kind: 'render', src: '/ticker/<slug>.webp' }`.

export type TickerScene =
  // A screen on a desktop monitor or a laptop. A tall page is shown from its top.
  | { kind: 'monitor' | 'laptop'; screen: string; bg: string }
  // One or two phones. Portrait cards show the first; landscape cards show both.
  | { kind: 'phones'; screens: [string, string]; bg: string }
  // The picture itself, filling the card; a logo badge can sit on it.
  | { kind: 'render'; src: string; bg: string; position?: string; logo?: TickerLogo }

// The project's logo as a badge in the card's corner. `bg` is the colour of the picture's own ground, so
// the badge is seamless.
export type TickerLogo = { src: string; width: number; height: number; bg: string; alt: string }

export type TickerItem = {
  slug: string
  // On a large screen the cards differ in shape; on a phone every card is landscape.
  shape: 'landscape' | 'portrait'
  scene: TickerScene
}

export const TICKER: TickerItem[] = [
  {
    slug: 'pixelplay',
    shape: 'landscape',
    scene: { kind: 'monitor', screen: '/work-index/pixelplay.webp', bg: 'linear-gradient(135deg, #e3defc, #b8aef0)' },
  },
  {
    slug: 'martand',
    shape: 'landscape',
    scene: { kind: 'render', src: '/work-index/martand.webp', bg: '#cfc7bd' },
  },
  {
    slug: 'sailfish',
    shape: 'portrait',
    scene: {
      kind: 'phones',
      screens: ['/case-studies/sailfish/screen-welcome.webp', '/case-studies/sailfish/screen-track.webp'],
      bg: 'linear-gradient(160deg, #16365c, #08111f)',
    },
  },
  {
    slug: 'lava-casa',
    shape: 'landscape',
    scene: { kind: 'monitor', screen: '/ticker/lava-casa.webp', bg: 'linear-gradient(135deg, #dfe6e3, #aebdb8)' },
  },
  {
    slug: 'osmo',
    shape: 'landscape',
    scene: { kind: 'render', src: '/work-index/osmo.webp', bg: '#050505' },
  },
  {
    slug: 'medwise',
    shape: 'landscape',
    scene: {
      kind: 'render',
      src: '/ticker/medwise.webp',
      bg: '#b9772a',
      position: '55% 50%',
      logo: { src: '/ticker/medwise-logo.webp', width: 290, height: 70, bg: '#e8f1ff', alt: 'Medwise' },
    },
  },
  {
    slug: 'anaah',
    shape: 'landscape',
    scene: { kind: 'laptop', screen: '/ticker/anaah.webp', bg: 'linear-gradient(135deg, #fbdcbc, #f0b27e)' },
  },
  {
    slug: 'lowkey-dough',
    shape: 'landscape',
    scene: { kind: 'render', src: '/work-index/lowkey-dough.webp', bg: '#f26a1b' },
  },
  {
    slug: 'audio-1',
    shape: 'landscape',
    scene: { kind: 'render', src: '/work-index/audio-1.webp', bg: '#ededeb' },
  },
  {
    slug: 'pen-lounge',
    shape: 'landscape',
    scene: { kind: 'monitor', screen: '/ticker/pen-lounge.webp', bg: 'linear-gradient(135deg, #f4e3bd, #e0b265)' },
  },
]
