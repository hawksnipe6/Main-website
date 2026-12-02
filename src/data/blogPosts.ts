// The journal at /blog. Plain words for people who run a business and are deciding
// what their website, product or brand should do. Each post is a list of blocks so
// the page can set type, figures and lists consistently.
//
// Drafts by the studio, December 2026. Keep claims general or tied to work shown on
// this site; no client figures without their agreement.

import type { IllustrationName } from '../components/Illustration'

export type Block =
  | { type: 'p'; text: string }
  | { type: 'h2'; text: string }
  | { type: 'list'; items: string[] }
  | { type: 'quote'; text: string }
  | { type: 'figure'; art: IllustrationName; caption: string }

export type BlogPost = {
  slug: string
  title: string
  /** One sentence for the index row and the search result. */
  summary: string
  description: string
  category: 'Process' | 'Websites' | 'Commerce' | 'Phygital'
  date: string // ISO
  /** Set when a post is meaningfully revised (ISO). */
  updated?: string
  art: IllustrationName
  body: Block[]
}

export const BLOG_POSTS: BlogPost[] = [
  {
    slug: 'five-moves-website-design-process',
    title: 'How we design a website in five moves',
    summary: 'Understand, probe, lay out, shape, engage: the order we work in, and why skipping one costs you later.',
    description:
      'Nocturnal’s website design process in five moves: understand the buyer, probe the brief, lay out the journey, shape the interface and engage visitors until they act.',
    category: 'Process',
    date: '2026-12-02',
    art: 'understand',
    body: [
      { type: 'p', text: 'Most websites fail quietly. Nobody complains; they just leave. The cause is rarely the colour of a button. It is usually a decision that was skipped early, when it would have been cheap to make.' },
      { type: 'p', text: 'We work in five moves. They run in order, each one hands something concrete to the next, and every project goes through all five, whether it is a one-page launch or an 800-product showroom.' },
      { type: 'h2', text: '1. Understand' },
      { type: 'figure', art: 'understand', caption: 'Many loose inputs, one clear picture.' },
      { type: 'p', text: 'We start with the person who will buy, not the person who commissioned the site. What are they trying to get done? What do they already believe? What makes them hesitate? We collect everything the client knows: sales calls, WhatsApp threads, the questions the showroom staff answer ten times a day.' },
      { type: 'p', text: 'The output is short: a page that says who the site is for, what they need to decide, and what would make them trust you enough to act.' },
      { type: 'h2', text: '2. Probe' },
      { type: 'figure', art: 'probe', caption: 'Peeling a brief back, layer by layer.' },
      { type: 'p', text: 'Then we test that page against reality. We walk through the current site, competitors and the offline experience, and score them against [usability heuristics](/blog/heuristic-evaluation-website). We look for the gap between what the business says and what the buyer sees.' },
      { type: 'p', text: 'Probing turns opinions into a list of problems with evidence attached. "The filters are confusing" becomes "a visitor cannot see which filters are on once they scroll".' },
      { type: 'h2', text: '3. Layout' },
      { type: 'figure', art: 'layout', caption: 'A route from first visit to the goal.' },
      { type: 'p', text: 'Layout is the route. We decide the pages, the order of sections and the single next step on each screen. Names come from the buyer’s vocabulary, not the org chart: "Spaces", not "Portfolio"; "Customize", not "Bespoke Solutions".' },
      { type: 'list', items: ['Every page has one primary action.', 'Nothing important is more than two clicks away.', 'Each step answers the question the visitor arrived with.'] },
      { type: 'h2', text: '4. Shape' },
      { type: 'figure', art: 'shape', caption: 'Many ideas narrowing to one decision.' },
      { type: 'p', text: 'Only now do we design the surface: type, colour, spacing, motion. Shape is where most studios start, which is why so many sites look finished and still do not work.' },
      { type: 'p', text: 'By this point the decisions are constrained in a useful way. If buyers judge stone by colour, the interface steps back and stays neutral. If they compare, every product sits in a frame of the same size.' },
      { type: 'h2', text: '5. Engage' },
      { type: 'figure', art: 'engage', caption: 'A queue reaching an open door.' },
      { type: 'p', text: 'The last move is the handover from browsing to talking. For made-to-measure businesses that is rarely a checkout; it is an enquiry that already names the product, the finish and the size. We design that moment as carefully as the home page.' },
      { type: 'quote', text: 'Good brands get attention. Great digital experiences turn it into action.' },
      { type: 'h2', text: 'Why the order matters' },
      { type: 'p', text: 'Each move is cheap compared with fixing its absence later. A missing Understand step shows up months after launch as a beautiful site that brings the wrong enquiries. If you are planning a website, ask any studio which of these five they will skip. The honest ones will tell you.' },
    ],
  },
  {
    slug: 'heuristic-evaluation-website',
    title: 'What a heuristic evaluation tells you about your website',
    summary: 'Ten tests, an afternoon of work and a clear list of what to fix first. No guesswork, no redesign required.',
    description:
      'A heuristic evaluation checks your website against ten proven usability principles. What it is, how it is done, what you get and how to act on the findings.',
    category: 'Websites',
    date: '2026-11-24',
    art: 'evaluate',
    body: [
      { type: 'p', text: 'Before anyone redesigns anything, it helps to know what is actually wrong. It is the second of [our five moves](/blog/five-moves-website-design-process), and the one most often skipped. A heuristic evaluation is the fastest honest way to find out.' },
      { type: 'figure', art: 'evaluate', caption: 'Most boxes ticked, one still open.' },
      { type: 'h2', text: 'What it is' },
      { type: 'p', text: 'A designer walks through your website and checks it against a fixed set of principles. The most widely used are Jakob Nielsen’s ten usability heuristics, first published in the 1990s and still the common language of interface design.' },
      { type: 'list', items: ['Visibility of system status: does the site show what is happening?', 'Match with the real world: does it use your buyer’s words?', 'User control and freedom: can people undo and go back?', 'Consistency and standards: does the same thing always look the same?', 'Error prevention: does it stop mistakes before they happen?', 'Recognition over recall: are choices visible, not memorised?', 'Flexibility and efficiency: are there shortcuts for regulars?', 'Aesthetic and minimal design: is anything competing for attention?', 'Recovering from errors: when something goes wrong, is the way out clear?', 'Help and documentation: are answers there when questions come up?'] },
      { type: 'h2', text: 'How we run one' },
      { type: 'p', text: 'We pick the journeys that matter to revenue: finding a product, comparing two options, asking for a quote. We walk each one on a desktop and a phone and record every place a heuristic is met or broken, with a screenshot.' },
      { type: 'p', text: 'Each finding gets a status and a severity. A strong result is worth protecting during any redesign. A weak one becomes a task with a clear owner.' },
      { type: 'h2', text: 'What you get' },
      { type: 'p', text: 'A short scorecard, not a hundred-page deck. Ten lines, each saying what a visitor can see and whether it helps or hurts. Then a prioritised list: what to fix this week, this month and in the next redesign.' },
      { type: 'quote', text: 'An evaluation is not a grade. It is a map of where your visitors trip.' },
      { type: 'h2', text: 'What it will not tell you' },
      { type: 'p', text: 'Heuristics catch usability problems. They do not tell you whether your offer is right, whether your prices are competitive or whether the people visiting are the people who buy. Pair the evaluation with analytics and a handful of real conversations with customers.' },
      { type: 'h2', text: 'When to run one' },
      { type: 'list', items: ['Before a redesign, so you keep what works.', 'After a launch, once real visitors have used the site for a month.', 'When enquiries drop and nobody can say why.'] },
      { type: 'p', text: '[Our case study of the LAVA CASA website](/work/lava-casa) includes a full evaluation of the live site, eight strong, two with room to grow, if you want to see what the output looks like.' },
    ],
  },
]

export const blogPost = (slug: string) => BLOG_POSTS.find((p) => p.slug === slug)

export const formatDate = (iso: string) =>
  new Date(`${iso}T00:00:00Z`).toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' })

/** About 220 words a minute. */
export const readMinutes = (post: BlogPost) => {
  const words = post.body.reduce((n, b) => n + ('text' in b ? b.text.replace(/\[([^\]]+)\]\([^)]+\)/g, '$1') : 'items' in b ? b.items.join(' ') : b.caption).split(/\s+/).length, 0)
  return Math.max(2, Math.round(words / 220))
}
