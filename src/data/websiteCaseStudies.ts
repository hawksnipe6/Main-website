// The website case studies at /work/<slug>.
//
// Each one is told from the side of the person buying: the question they arrive
// with, how the website answers it, and what that does for the business. Keep
// build and technical matters out.
//
// Every claim must be something a visitor can see on the live website (checked
// 1 December 2026) or a design decision recorded during the project. Don't add
// sales or traffic results without the client's agreement. Screens are captures
// of the live sites; anything called a photograph has to be a real one.

export type Shot = { src: string; width: number; height: number; alt: string }

/** One step on the way to buying. */
export type Moment = {
  stage: string
  /** What the shopper is wondering, in our words. Not a customer quote. */
  question: string
  design: string
  buyer: string
  business: string
  shot: Shot
  /** A part of the screen to magnify, in the capture's own pixels. */
  detail: { x: number; y: number; w: number; h: number; note: string }
}

/** One of the studio's five moves, as applied to this client. */
export type ProcessStep = { move: 'Understand' | 'Probe' | 'Layout' | 'Shape' | 'Engage'; text: string }

/** A part of the website worth a close look. */
export type Feature = {
  name: string
  title: string
  text: string
  /** The small decision a visitor may never notice, but feels. */
  detail: string
  shot: Shot
}

/** One usability heuristic (Nielsen's ten), checked against the live site. */
export type Heuristic = { name: string; finding: string; status: 'strong' | 'grow' }

export type WebsiteCaseStudy = {
  slug: string
  client: string
  url: string
  domain: string
  headline: string
  /** The client's own colours: the page wears them. */
  theme: { paper: string; ink: string; soft: string; deep: string; onDeep: string; accent: string }
  /** Parts of the dark palette to set by hand; the rest is derived from `theme`. */
  dark?: Partial<{ paper: string; ink: string; soft: string; deep: string; onDeep: string; accent: string }>
  /** A tall capture of the home page, shown on the laptop's screen. */
  hero: Shot
  statement: string
  facts: [string, string][]
  journeyTitle: string
  moments: Moment[]
  photos?: { title: string; intro: string; items: (Shot & { caption: string })[] }
  process?: { title: string; intro: string; steps: ProcessStep[] }
  features?: { title: string; intro: string; items: Feature[] }
  trust?: { title: string; intro: string; items: { signal: string; where: string; why: string }[] }
  heuristics?: { title: string; intro: string; method: string; items: Heuristic[] }
  next?: { title: string; intro: string; items: { title: string; text: string }[] }
  /** Figures read out as one sentence: the lead, then "value label" for each. */
  proof: { lead: string; items: { value: number; suffix?: string; label: string }[] }
  phones: { title: string; text: string; shots: Shot[] }
  look: { title: string; text: string; colours: { hex: string; name: string; use: string }[]; type: string }
  closing?: { shopper: string; business: string }
  /** Set while something is unconfirmed. The page shows this note. */
  draft?: string
}

const desk = (slug: string, name: string, alt: string): Shot => ({
  src: `/case-studies/${slug}/${name}.webp`,
  width: 1800,
  height: 1125,
  alt,
})

const phone = (slug: string, name: string, alt: string): Shot => ({
  src: `/case-studies/${slug}/phone-${name}.webp`,
  width: 780,
  height: 1688,
  alt,
})

const martandPhoto = (file: string, width: number, height: number, alt: string, caption: string) => ({
  src: `/pen-lounge/${file}.webp`,
  width,
  height,
  alt,
  caption,
})

export const WEBSITE_CASE_STUDIES: Record<string, WebsiteCaseStudy> = {
  'lava-casa': {
    slug: 'lava-casa',
    client: 'LAVA CASA',
    url: 'https://lava-casa.com',
    domain: 'lava-casa.com',
    headline: 'A showroom that helps you ask for exactly what you want.',
    theme: { paper: '#F7F6F3', ink: '#1A1A1A', soft: '#ECEAE4', deep: '#161616', onDeep: '#F7F6F3', accent: '#1A1A1A' },
    hero: { src: '/case-studies/lava-casa/hero.webp', width: 1800, height: 4504, alt: 'The LAVA CASA home page' },
    statement:
      'Nobody chooses a stone counter from a thumbnail. People want to see the surface, picture it in their own room and ask a precise question. We designed lava-casa.com around those moments.',
    facts: [
      ['Client', 'LAVA CASA'],
      ['Market', 'Dubai, UAE'],
      ['Sector', 'Interiors, stone and fit-out'],
      ['Our work', 'Website design and development'],
    ],
    journeyTitle: 'How someone buys from LAVA CASA',
    moments: [
      {
        stage: 'Arrive',
        question: 'What can you actually do for my home?',
        design:
          'Just below the opening film, four stages sit side by side: choosing materials, design, manufacture and installation, with two ways to start talking.',
        buyer: 'Within a scroll you know one team can take on the whole job, not just sell you a piece of it.',
        business: 'People can arrive with a whole room in mind, not only a single item.',
        shot: desk('lava-casa', 'type', 'The four stages of the work: materials, design, manufacture and installation'),
        detail: { x: 500, y: 690, w: 800, h: 170, note: 'Visit the showroom or ask for a consultation' },
      },
      {
        stage: 'Explore',
        question: 'Do you have the look I want?',
        design:
          'Furniture, materials and sanitaryware sit alongside counters, cabinets, drawers and mirrors made to order. Filters and sorting stay beside a grid of matching square frames.',
        buyer: 'Surfaces and finishes sit side by side at the same size, so comparing them is easy and fair.',
        business: 'A very wide range stays calm to look through, which gives people a reason to keep looking.',
        shot: desk('lava-casa', 'grid', 'Products shown side by side in matching square frames'),
        detail: { x: 36, y: 404, w: 384, h: 470, note: 'Narrow the range without leaving it' },
      },
      {
        stage: 'Picture it',
        question: 'Will it work in a room like mine?',
        design:
          'Bathroom projects are shown in stages: before, 3D and after. Materials, finishes and sizes sit alongside, with one button to request a similar project.',
        buyer: 'You can start from a room that looks like yours and see what went into the design.',
        business: 'Every project becomes a ready-made starting point for the next enquiry.',
        shot: desk('lava-casa', 'project', 'A bathroom project, opening on the room before the work'),
        detail: { x: 1104, y: 372, w: 672, h: 300, note: 'One button asks for a project like this' },
      },
      {
        stage: 'Choose',
        question: 'Which parts go together?',
        design:
          'Showers are put together step by step. Pick one style or several, and each opens its own matching finishes, sizes and accessories.',
        buyer: 'No guessing what fits. You watch your choices take shape and check them all before asking.',
        business: 'It is built to bring in complete sets, with less back and forth about what someone meant.',
        shot: desk('lava-casa', 'builder', 'The step-by-step shower builder'),
        detail: { x: 1136, y: 350, w: 636, h: 405, note: 'Start with one shower style or several' },
      },
      {
        stage: 'Ask',
        question: 'What will it cost for my space?',
        design:
          'Made-to-measure pieces invite an enquiry, not a checkout. Add what you like and send the whole list as one WhatsApp message. Consultation requests can carry photos of your space.',
        buyer: 'You explain once, with the 10-year warranty stated on the product page. The price follows your measurements, not a guess.',
        business: 'The first reply can be about fit and price, because the products are already named.',
        shot: desk('lava-casa', 'enquiry', 'A product page with its enquiry button'),
        detail: { x: 936, y: 276, w: 830, h: 215, note: 'Choose a finish, then add it to your enquiry' },
      },
    ],
    process: {
      title: 'Five moves from a brief to a showroom online',
      intro:
        'A stone counter is bought on trust: people need to believe the surface, the size and the team before they ask. Every decision on lava-casa.com was made to earn that belief.',
      steps: [
        {
          move: 'Understand',
          text: 'Homeowners, designers and contractors in Dubai buy here, mostly made-to-measure pieces. They are not hunting for a price tag. They want to know the finish, the fit and who will install it.',
        },
        {
          move: 'Probe',
          text: 'We walked through how a showroom visit really goes and wrote down the questions people ask before they commit. Those questions became the pages: can you do the whole room, do you have my look, will it fit, what goes together, what will it cost.',
        },
        {
          move: 'Layout',
          text: 'Four doors, named the way buyers think: Shop for ready pieces, Customize for made-to-measure, Spaces for finished rooms, Consult to start talking. One page lists every category, so nothing is more than a couple of clicks away.',
        },
        {
          move: 'Shape',
          text: 'A quiet black and white frame so stone, metal and wood read true. Square product frames of one size, so surfaces compare fairly. A shower builder modelled on the way Apple lets you configure a product: one decision at a time, with the picture updating as you go.',
        },
        {
          move: 'Engage',
          text: 'Made-to-measure work starts with a conversation, not a checkout. Every product can be added to one enquiry, every project has "Request similar project", and the consultation form takes photos of your space.',
        },
      ],
    },
    features: {
      title: 'Inside the website',
      intro: 'The parts a buyer uses most, and the small decisions inside each one.',
      items: [
        {
          name: 'Build your shower',
          title: 'Configure it like a product, not a catalogue',
          text: 'Pick one shower style or several. Each opens its own short list of tasks: a finish, a head size, then optional arms and mixers. The picture changes colour the moment a finish is chosen, and a counter shows how many tasks are left.',
          detail: 'Only matching finishes, sizes and accessories are offered for each style, so a buyer cannot put together a set that does not fit.',
          shot: desk('lava-casa', 'finish', 'The shower builder with Lustre Bronze chosen and the shower head shown in that finish'),
        },
        {
          name: 'Choose styles',
          title: 'Several choices, one view',
          text: 'Choosing a wall shower and a hand shower shows both, side by side, in the same finish. Each keeps its own progress, so a buyer can stop and return without losing their place.',
          detail: 'Once a wall shower and a hand shower are picked, the full shower set dims: the page steers people away from ordering the same thing twice.',
          shot: desk('lava-casa', 'styles', 'Two shower styles chosen and shown side by side'),
        },
        {
          name: 'Shop the collection',
          title: 'A very wide range that stays calm',
          text: 'Filters sit beside the grid and open by family: furniture, materials, sanitary ware. Each chosen filter shows as a tag above the products, and "Clear all" undoes everything at once.',
          detail: 'Availability shows its count before you click, so nobody filters their way into an empty page.',
          shot: desk('lava-casa', 'filters', 'The collection filtered to marble, with a tag for the filter and Clear all'),
        },
        {
          name: 'Materials',
          title: 'Surfaces first, at a size you can judge',
          text: 'Every material family opens on a large swatch with its product count: Corian, marble, microcement, onyx, porcelain, quartz and more.',
          detail: 'Swatches are cropped tight to the surface, with no styling around them, so the colour and veining are what you compare.',
          shot: desk('lava-casa', 'materials', 'Material families shown as large swatches with product counts'),
        },
        {
          name: 'Choose a type',
          title: 'Options you can see, not read',
          text: 'Shower glass offers curved or straight edges, framed or frameless, as four tiles of the same size. Choose one or more, then add them to the enquiry.',
          detail: 'The tiles are drawings of the edge itself, so the difference between framed and frameless is clear at a glance.',
          shot: desk('lava-casa', 'glass', 'Fluted shower glass with four edge types to choose from'),
        },
        {
          name: 'Product page',
          title: 'Honest about size and cover',
          text: 'Each counter gives its length, depth and heights in millimetres, the warranty in plain words and related pieces from the same range.',
          detail: 'Beneath the sizes: "Please consult us to confirm the right size for your space." The page admits a room is not a catalogue and invites the question.',
          shot: desk('lava-casa', 'product', 'A counter product page with dimensions, warranty and Add to enquiry'),
        },
        {
          name: 'Spaces',
          title: 'Every project is a starting point',
          text: 'A finished penthouse lists its type, built-up area, year and scope, then every material, finish and fitting used, with one button to request a similar project.',
          detail: 'The specifications are written the way a client briefs a designer, so they can be copied straight into a new conversation.',
          shot: desk('lava-casa', 'space', 'A penthouse project page with its specifications and Request similar project'),
        },
        {
          name: 'Answers',
          title: 'Questions answered before they are asked',
          text: 'The FAQs cover services, materials, the showroom, custom vanities and delivery, with a date showing when they were last updated.',
          detail: 'Answers link to the matching products and services, so a question becomes a next step, and search engines read the same links.',
          shot: desk('lava-casa', 'faqs', 'The frequently asked questions page'),
        },
      ],
    },
    trust: {
      title: 'Trust is built in small, visible proofs',
      intro: 'Nobody spends on a bathroom with a stranger. The site puts a proof at each point where a buyer might hesitate.',
      items: [
        { signal: 'One team, four stages', where: 'Home page, About', why: 'Material selection, design, manufacture and installation are shown as one service, with in-house manufacturing and installation teams.' },
        { signal: 'Cover, stated where you choose', where: 'Every product page', why: 'A 10-year warranty on counters and a lifetime warranty on Meir fittings, each linked to the full terms.' },
        { signal: 'A real place to visit', where: 'Footer, Consult', why: 'The Al Quoz showroom address, opening hours seven days a week and two phone numbers are on every page.' },
        { signal: 'Finished rooms, with specifications', where: 'Spaces', why: 'Projects list their area, materials and fittings, so the work can be judged, not just admired.' },
        { signal: 'Answers in advance', where: 'FAQs, Shipping and delivery', why: 'Common questions are answered openly and kept up to date.' },
        { signal: 'A human at one tap', where: 'Every page', why: 'WhatsApp is always in the corner, and an enquiry arrives already naming the products.' },
      ],
    },
    heuristics: {
      title: 'A heuristic evaluation of the live site',
      intro:
        'We checked lava-casa.com against the ten usability heuristics that designers use to judge an interface. Eight are strong. Two show where the site goes next.',
      method: 'Checked by Nocturnal on the live site, December 2026, desktop and phone. Each finding names what a visitor can see.',
      items: [
        { name: 'Visibility of system status', finding: 'The builder counts tasks ("1 of 2 tasks complete") and ticks each chosen finish. Active filters show as tags above the grid.', status: 'strong' },
        { name: 'Match with the real world', finding: 'Rooms and trades are named the way buyers say them: villa, penthouse, bathroom, counter, cabinets. Sizes are in millimetres.', status: 'strong' },
        { name: 'User control and freedom', finding: 'Filters come off one by one or all at once. Builder steps fold away and reopen without losing choices.', status: 'strong' },
        { name: 'Consistency and standards', finding: 'Every product sits in the same square frame with the same "Add to enquiry" button, across all three shops.', status: 'strong' },
        { name: 'Error prevention', finding: 'Each shower style only offers compatible finishes, sizes and accessories. Product pages ask buyers to confirm sizes before ordering.', status: 'strong' },
        { name: 'Recognition over recall', finding: 'Finishes are shown as named swatches and the product image updates. Breadcrumbs show where you are on every page.', status: 'strong' },
        { name: 'Flexibility and efficiency', finding: 'Experts jump from the one-page category index; newcomers browse by room. Search and WhatsApp are always one tap away.', status: 'strong' },
        { name: 'Aesthetic and minimal design', finding: 'The frame stays quiet so materials lead. But the newsletter box opens over the first products on a first visit and covers part of the grid.', status: 'grow' },
        { name: 'Recovering from errors', finding: 'The consultation form marks required fields and states photo limits up front. It can do more to confirm answers while they are typed.', status: 'grow' },
        { name: 'Help and documentation', finding: 'FAQs, shipping and delivery and full warranty terms are linked from the pages where the questions come up.', status: 'strong' },
      ],
    },
    proof: {
      lead: 'On the website today:',
      items: [
        { value: 800, suffix: '+', label: 'products to browse' },
        { value: 29, label: 'bathroom projects that begin with the real room' },
        { value: 4, label: 'stages handled by one team' },
        { value: 16, label: 'common questions answered in advance' },
      ],
    },
    phones: {
      title: 'A showroom in your hand',
      text: 'Browse two products across, narrow them down with a thumb, and put a shower set together without losing sight of your choices.',
      shots: [
        phone('lava-casa', 'home', 'The home page on a phone'),
        phone('lava-casa', 'grid', 'A product grid on a phone'),
        phone('lava-casa', 'builder', 'The shower builder on a phone'),
      ],
    },
    look: {
      title: 'A quiet frame, so the material shows',
      text: 'Shoppers are judging stone, metal and wood. The design stays black, white and soft grey so those colours read true.',
      colours: [
        { hex: '#1A1A1A', name: 'Ink', use: 'The words you need to read' },
        { hex: '#ECEAE4', name: 'Stone', use: 'A soft ground behind products' },
        { hex: '#F7F6F3', name: 'Chalk', use: 'Room to pause between sections' },
        { hex: '#FFFFFF', name: 'White', use: 'Clear space around each piece' },
      ],
      type: 'One typeface, Gotham, geometric and calm, so nothing competes with the products.',
    },
    closing: {
      shopper:
        'You see what one team can take on, compare finishes side by side, picture the work in a room like yours and send one clear question with your choices attached.',
      business:
        'The website is built to bring in enquiries that already name the products, open conversations about whole rooms and let past projects lead to new ones.',
    },
  },

  anaah: {
    slug: 'anaah',
    client: 'Anaah',
    url: 'https://anaah.care',
    domain: 'anaah.care',
    headline: 'A new idea in personal care, made easy to choose.',
    theme: { paper: '#F5F0D6', ink: '#5C3D22', soft: '#EBE3C1', deep: '#6A4728', onDeep: '#F5F0D6', accent: '#88A3B4' },
    hero: { src: '/case-studies/anaah/hero.webp', width: 1800, height: 4939, alt: 'The Anaah home page' },
    statement:
      'Care without water is new to most shoppers. Before they buy, they need to understand it, find the product that fits them and trust what is inside. The website answers in that order.',
    facts: [
      ['Client', 'Anaah'],
      ['Market', 'India'],
      ['Sector', 'Hair, face and body care'],
      ['Our work', 'Website design and development'],
    ],
    journeyTitle: 'From curious to confident',
    moments: [
      {
        stage: 'Understand',
        question: 'What is care without water?',
        design: 'The home page leads with the idea in one headline and a short reason, before a price appears.',
        buyer: 'You get the reason first, in plain words, so the products make sense when you meet them.',
        business: 'A new brand gets remembered for one clear idea.',
        shot: desk('anaah', 'home', 'The Anaah home page leading with its water-free idea'),
        detail: { x: 20, y: 896, w: 700, h: 190, note: 'The reason comes before the price' },
      },
      {
        stage: 'Find yours',
        question: 'Which one is for me?',
        design: 'The range opens as four cards: hair, face, body and hands. Each starts with what you want to care for.',
        buyer: 'You choose by your need, without having to learn product names first.',
        business: 'Every product gets a clear role and its own way in.',
        shot: desk('anaah', 'range', 'Cards that group the range by hair, face, body and hands'),
        detail: { x: 20, y: 690, w: 440, h: 200, note: 'Each card names the need first' },
      },
      {
        stage: 'Trust',
        question: 'What is left out, and why?',
        design: 'Twelve things the brand leaves out are listed together, from sulphates to silicones. Open any one to read the thinking behind it.',
        buyer: 'You can check what matters to you without reading a wall of text.',
        business: 'Being open about choices becomes a reason to choose the brand.',
        shot: desk('anaah', 'omissions', 'The list of ingredients the brand leaves out'),
        detail: { x: 140, y: 232, w: 540, h: 258, note: 'Open any name to read why' },
      },
      {
        stage: 'Decide',
        question: 'Will this work for me?',
        design: 'Each product page puts pictures and the buying choice first. Benefits, everyday use and skin type sit right below, with how to use and care folded under them.',
        buyer: 'The answers are where you look for them, at the moment you are deciding.',
        business: 'Fewer open questions stand between interest and an order.',
        shot: desk('anaah', 'product', 'An Anaah product page'),
        detail: { x: 1050, y: 558, w: 640, h: 236, note: 'Three quick answers, one tap apart' },
      },
      {
        stage: 'Come back',
        question: 'How do I get the most from it?',
        design: 'An ingredients guide arranged by product, how-to-use help, common questions and a journal, with a WhatsApp button for anything else.',
        buyer: 'Help is there before you buy and after the parcel arrives.',
        business: 'People have reasons to return between orders.',
        shot: desk('anaah', 'ingredients', 'The Anaah ingredients guide'),
        detail: { x: 90, y: 690, w: 520, h: 430, note: 'Ingredients, shown product by product' },
      },
    ],
    proof: {
      lead: 'A small range, made clear:',
      items: [
        { value: 5, label: 'products, each with its own job' },
        { value: 4, label: 'ways to shop, by what you care for' },
        { value: 12, label: 'left-out ingredients, each explained' },
        { value: 5, label: 'journal reads to learn from' },
      ],
    },
    phones: {
      title: 'Made for a quick look on the phone',
      text: 'The promise, the four ways in and the product details, in one easy column.',
      shots: [
        phone('anaah', 'home', 'The Anaah home page on a phone'),
        phone('anaah', 'range', 'The range cards on a phone'),
        phone('anaah', 'product', 'An Anaah product page on a phone'),
      ],
    },
    look: {
      title: 'Warm like the ingredients, matched to the pack',
      text: 'Earth brown and parchment feel natural without leaning on leaf green. The blue comes from the packaging, so the screen and the product on your shelf agree.',
      colours: [
        { hex: '#6A4728', name: 'Earth', use: 'Everything you read and tap' },
        { hex: '#F5F0D6', name: 'Parchment', use: 'A soft page, easy on the eyes' },
        { hex: '#88A3B4', name: 'Pack blue', use: 'The colour you will recognise' },
        { hex: '#FFFFFF', name: 'White', use: 'Clear space for the details' },
      ],
      type: 'Jost, clean and open, easy to read on a small screen.',
    },
    closing: {
      shopper:
        'You understand the idea first, choose by what you want to care for, check what is left out and learn how to use it. If something is unclear, WhatsApp is one tap away.',
      business:
        'A new brand gets a clear reason to be chosen, a visible role for each of its five products and its own place to explain itself and stay in touch.',
    },
  },

  'pen-lounge': {
    slug: 'pen-lounge',
    client: 'The Pen Lounge',
    url: 'https://thepenlounge.com',
    domain: 'thepenlounge.com',
    headline: 'One remarkable pen out front, every pen within reach.',
    theme: { paper: '#FBF7EF', ink: '#1D2736', soft: '#F1E9D8', deep: '#1D2736', onDeep: '#FBF7EF', accent: '#CC9F53' },
    hero: { src: '/case-studies/pen-lounge/hero.webp', width: 1800, height: 5250, alt: 'The Pen Lounge home page' },
    statement:
      'A fountain pen is chosen slowly. People come to look, to compare and to find the one that feels like theirs.',
    facts: [
      ['Business', 'The Pen Lounge'],
      ['Market', 'India'],
      ['Sector', 'Pens and fine stationery'],
    ],
    journeyTitle: 'From first look to the right pen',
    moments: [
      {
        stage: 'Arrive',
        question: 'Is this a place for people who love pens?',
        design: 'The home page opens on Martand, shown large.',
        buyer: 'One remarkable piece sets the tone for everything around it.',
        business: 'A rare piece draws the eye to the whole shop.',
        shot: desk('pen-lounge', 'home', 'The Pen Lounge home page opening on Martand'),
        detail: { x: 1090, y: 300, w: 420, h: 480, note: 'Martand, given the whole stage' },
      },
      {
        stage: 'Find',
        question: 'Where is the pen I have in mind?',
        design: 'Search, brand menus and categories sit near the top. The shop filters by price, brand, nib size and colour, and pre-owned pens have their own way in.',
        buyer: 'You can go straight to a brand you know or browse until something catches you.',
        business: 'A deep catalogue stays within reach.',
        shot: desk('pen-lounge', 'shop', 'The Pen Lounge shop page'),
        detail: { x: 136, y: 655, w: 360, h: 430, note: 'Filter by price, brand, nib size and colour' },
      },
    ],
    photos: {
      title: 'Martand, up close',
      intro: 'Photographs of the silver pen that the studio also presents in its Martand project.',
      items: [
        martandPhoto('4', 1200, 1500, 'The Martand pen standing against quartz and ferns', 'The full pen'),
        martandPhoto('5', 1200, 1500, 'The Martand pen uncapped beside its cap', 'Uncapped'),
        martandPhoto('2', 1200, 1601, 'Close view of the engraved cap', 'The cap'),
      ],
    },
    proof: {
      lead: 'The breadth on offer:',
      items: [
        { value: 1300, suffix: '+', label: 'products in the shop' },
        { value: 40, suffix: '+', label: 'brand pages to browse' },
      ],
    },
    phones: {
      title: 'On the phone',
      text: 'The home page and the shop on a phone screen.',
      shots: [phone('pen-lounge', 'home', 'The Pen Lounge home page on a phone'), phone('pen-lounge', 'shop', 'The Pen Lounge shop on a phone')],
    },
    look: {
      title: 'Gold on a calm ground',
      text: 'A warm gold marks the things you can act on, while pale grounds let each pen stand out.',
      colours: [
        { hex: '#CC9F53', name: 'Gold', use: 'Buttons and highlights' },
        { hex: '#1D2736', name: 'Midnight', use: 'The bars at the top and foot' },
        { hex: '#333333', name: 'Graphite', use: 'Names and prices' },
        { hex: '#FFFFFF', name: 'White', use: 'Behind each product' },
      ],
      type: 'Work Sans for reading, Lato for section headings.',
    },
    draft:
      'Draft preview, shown on this computer only. Nocturnal’s role on this website is still to be confirmed, so this page describes only what a visitor can see.',
  },
}
