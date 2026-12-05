// The four things Nocturnal does, named and described as the home page's "What you get" has them,
// and the projects that belong to each (newest first). The work page groups its list and its grid
// by these. A project in WORK_SAMPLES that is not named here does not appear on the work page, and a
// slug that is not in WORK_SAMPLES (a draft, on the built site) is skipped.

export type DisciplineId = 'industrial' | 'brand' | 'ui-ux' | 'motion'

export type Discipline = {
  id: DisciplineId
  title: string
  /** The name where there is little room, such as a switch. */
  short: string
  body: string
  slugs: string[]
}

export const DISCIPLINES: Discipline[] = [
  {
    id: 'industrial',
    title: 'Industrial Design',
    short: 'Industrial',
    body: 'Industrial design for physical products, from research and form direction to prototype-ready 3D output.',
    slugs: ['martand', 'alivio', 'ev-charging', 'bedizen', 'osmo', 'ice-tray', 'audio-1'],
  },
  {
    id: 'brand',
    title: 'Brand Design',
    short: 'Brand',
    body: 'Brand identity systems that define positioning, visual language, communication, and recall.',
    slugs: ['lowkey-dough', 'armor', 'palan'],
  },
  {
    id: 'ui-ux',
    title: 'UI/UX System',
    short: 'UI/UX',
    body: 'Product UI/UX systems for apps, dashboards, AI workflows, and digital products that need clarity at scale.',
    slugs: ['pixelplay', 'lava-casa', 'anaah', 'pen-lounge', 'sailfish', 'medwise'],
  },
  {
    id: 'motion',
    title: 'Motion Design',
    short: 'Motion',
    body: 'CGI, product visualization, motion assets, and interaction details for campaigns, launches, and product communication.',
    slugs: ['renderfolio'],
  },
]

export const discipline = (id: DisciplineId) => DISCIPLINES.find((d) => d.id === id)!
