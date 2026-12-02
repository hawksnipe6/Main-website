// Brand and campaign case studies at /work/<slug>: small, image-led pages for work that is
// a mark and a set of posters rather than a product or a website. Every statement here comes
// from what can be seen in the images; nothing claims results the project did not have.

import type { Palette } from '../lib/palette'
import type { Pic, Visual } from './productCaseStudies'

export type BrandCaseStudy = {
  slug: string
  name: string
  kind: string
  summary: string
  palette: Palette
  dark?: Partial<Palette>
  meta: [string, string][]
  logo: Pic
  overview: { challenge: string; detail: string }
  /** The mark and its colours: a swatches visual with its own heading and text. */
  mark: Extract<Visual, { kind: 'swatches' }>
  posters: { pic: Pic; title: string; text: string }[]
  voice: { title: string; text: string; lines: string[]; closing: string }
}

const FOLDER = '/case-studies/lowkey-dough/'

export const BRAND_CASE_STUDIES: Record<string, BrandCaseStudy> = {
  'lowkey-dough': {
    slug: 'lowkey-dough',
    name: 'Lowkey Dough',
    kind: 'Brand and posters for a cookie brand',
    summary: 'A round, loud wordmark and three posters for a cookie brand that sells by direct message.',
    palette: { paper: '#FFF7EE', ink: '#2A160D', soft: '#FDE8D5', deep: '#F26722', onDeep: '#FFFFFF', accent: '#B8470C' },
    meta: [
      ['Year', '2026'],
      ['Discipline', 'Brand identity, poster design'],
      ['Scope', 'Logo, three posters'],
    ],
    logo: {
      src: FOLDER + 'logo.webp',
      width: 150,
      height: 150,
      alt: 'The Lowkey Dough logo: the name in white, puffy letters over a cookie dough texture.',
      mode: 'photo',
    },
    overview: {
      challenge: 'Lowkey Dough sells cookies and takes its orders by direct message, so what it puts in a feed has to be spotted and remembered.',
      detail:
        'The work gives it one orange, one round style of lettering and a voice in everyday slang. Each poster pairs a close, appetising photograph with big soft type and a single line, and each ends the same way: DM for orders.',
    },
    mark: {
      kind: 'swatches',
      title: 'Puffy letters, one orange',
      text: 'The wordmark is set in soft, puffy letters that read like dough. It is white on orange on the posters, and it comes back on the logo tile, the cap and the tee.',
      colours: [
        { name: 'Orange', hex: '#F26722' },
        { name: 'White', hex: '#FFFFFF' },
        { name: 'Chocolate', hex: '#402923' },
      ],
      type: { name: 'Round lettering', note: 'for titles, stickers and the order line. The chocolate comes from the photographs.' },
    },
    posters: [
      {
        pic: {
          src: FOLDER + 'poster-1.webp',
          width: 593,
          height: 841,
          alt: 'Poster: four chocolate chunk cookies stacked on solid orange under the words Lowkey Dough, with round stickers reading free aura points, bussin all day and G.O.A.T of em all.',
          mode: 'photo',
        },
        title: 'The stack',
        text: 'Four chocolate chunk cookies, stacked high on solid orange under a huge wordmark. Three round stickers carry the lines: free aura points, bussin’ all day, G.O.A.T of em’ all.',
      },
      {
        pic: {
          src: FOLDER + 'poster-2.webp',
          width: 592,
          height: 838,
          alt: 'Poster: two hands hold up a plate of cookies above an orange cap printed with the Lowkey Dough logo, under the line we want you to leave no crumbs.',
          mode: 'photo',
        },
        title: 'No crumbs',
        text: 'A plate of cookies held up above an orange cap that wears the logo, under “We want you to leave no crumbs”, with loose line flourishes around the headline.',
      },
      {
        pic: {
          src: FOLDER + 'poster-3.webp',
          width: 592,
          height: 838,
          alt: 'Poster: a woman in white sunglasses and an orange Lowkey Dough tee leans against a white tiled wall, under the line get a room to eat, with cookies on the counter below.',
          mode: 'photo',
        },
        title: 'A room to eat',
        text: 'A tiled bathroom, white sunglasses and an orange tee with the logo, under “Get a room to eat”, with a tray of cookies waiting at the bottom edge.',
      },
    ],
    voice: {
      title: 'Written the way people talk',
      text: 'The lines on the posters are short and in slang, set in the same round lettering as the name.',
      lines: ['Free aura points', 'Bussin’ all day', 'G.O.A.T of em’ all!', 'We want you to leave no crumbs', 'It’s honestly lit', 'Get a room to eat'],
      closing: 'Every poster closes with the same line: “DM @lowkey_dough for orders!”',
    },
  },
}
