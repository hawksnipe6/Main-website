import { WORK_SAMPLES, type WorkSample } from '../data/workSamples'
import styles from './WorkPage.module.css'
import { MartandCaseStudy } from './MartandCaseStudy'
import { galleryFor } from '../data/projectImages'
import { WebsiteCaseStudy } from './WebsiteCaseStudy'
import { WEBSITE_CASE_STUDIES } from '../data/websiteCaseStudies'
import { PRODUCT_CASE_STUDIES } from '../data/productCaseStudies'
import { ProductCaseStudy } from './ProductCaseStudy'
import { BrandCaseStudy } from './BrandCaseStudy'
import { BRAND_CASE_STUDIES } from '../data/brandCaseStudies'
import { PixelArrow } from './PixelArrow'
import { ProjectPager } from './ProjectPager'

type WorkCaseStudy = WorkSample & {
  role: string
  problem: string
  insight: string
  approach: string[]
  decisions: { label: string; desc: string }[]
  outcome: { stat: string; label: string }[]
  deliverables: string[]
  quote: string
}

const CASE_STUDY_DETAILS: Record<string, Omit<WorkCaseStudy, keyof WorkSample>> = {
  renderfolio: {
    role: '3D visualisation, lighting, material direction, product storytelling',
    problem:
      'A CGI portfolio has to prove more than software control. It needs to show whether the object feels intentional, whether materials read correctly, and whether the render can make a product feel desirable without relying on clutter.',
    insight:
      'Strong product CGI works when the viewer understands the object before noticing the rendering technique.',
    approach: [
      'Built compact render studies around controlled lighting, material response, camera discipline, and object hierarchy.',
      'Used restraint in composition so surface, scale, shadow, and silhouette could carry the story.',
      'Sequenced the work as a visual capability sample rather than a loose render dump.'
    ],
    decisions: [
      { label: 'Material first', desc: 'Surfaces were treated as the main proof of craft, with careful attention to reflection, roughness, and edge behaviour.' },
      { label: 'Controlled framing', desc: 'Camera angles were kept deliberate so each render reads like a product image, not a software output.' },
      { label: 'Portfolio pacing', desc: 'The project was structured to show range while keeping the visual language compact and consistent.' }
    ],
    outcome: [
      { stat: 'CGI', label: 'Product render studies' },
      { stat: 'CMF', label: 'Material and lighting control' },
      { stat: 'Visual', label: 'Object-led storytelling' }
    ],
    deliverables: ['Render direction', 'Lighting studies', 'Material tests', 'Product compositions', 'Portfolio presentation'],
    quote: 'The object has to feel designed before the render feels impressive.'
  },
  armor: {
    role: 'Visual design, campaign direction, product-led social assets',
    problem:
      'Armor needed product communication that could turn technical features into crisp, scroll-stopping visuals without making the brand feel noisy or over-designed.',
    insight:
      'Feature-led campaigns work better when every visual has one job: explain the value, sharpen the product, and make the brand easier to remember.',
    approach: [
      'Translated product features into modular campaign assets with strong hierarchy and high-contrast compositions.',
      'Built repeatable visual structures for launch moments, social posts, and product-led storytelling.',
      'Kept the system direct so the brand could scale content without losing consistency.'
    ],
    decisions: [
      { label: 'Product as hero', desc: 'The visual system keeps attention on the feature or object instead of surrounding it with decorative noise.' },
      { label: 'Campaign modules', desc: 'Layouts were designed as repeatable frames that can support product claims, launches, and feature drops.' },
      { label: 'High contrast clarity', desc: 'The system uses strong visual contrast to make each asset readable at social feed speed.' }
    ],
    outcome: [
      { stat: 'Brand', label: 'Visual direction' },
      { stat: 'Launch', label: 'Campaign-ready assets' },
      { stat: 'Social', label: 'Repeatable content system' }
    ],
    deliverables: ['Campaign visuals', 'Product feature frames', 'Social media layouts', 'Launch compositions', 'Visual system direction'],
    quote: 'A brand asset should explain the product before the caption has to.'
  },
  martand: {
    role: 'Industrial design, ornament and form development',
    problem: 'A sterling silver fountain pen that carries temple ornament and a story while staying comfortable to write with.',
    insight: 'Motion becomes material when every frame is designed, not just transitioned through.',
    approach: [
      'Rendered the sequence frame by frame for frame-perfect scrubbing.',
      'Tied playback to scroll position so the viewer controls the pace.',
      'Treated animation as a designed surface rather than a passing transition.',
    ],
    decisions: [
      { label: 'Frame-perfect', desc: 'Every frame is a keyframe, so scrubbing stays smooth at any scroll speed.' },
      { label: 'Scroll-driven', desc: 'Playback maps directly to scroll, putting pace in the viewer’s hands.' },
      { label: 'Seamless surface', desc: 'The animation blends into the site background for a continuous feel.' },
    ],
    outcome: [
      { stat: 'Motion', label: 'Scroll-driven sequence' },
      { stat: 'Frame', label: 'All-intra rendering' },
      { stat: 'Craft', label: 'Animation as material' },
    ],
    deliverables: ['Animation sequence', 'Art direction', 'Frame rendering', 'Scroll interaction'],
    quote: 'Motion becomes material when every frame is designed.',
  }
}

const WORK_CASE_STUDIES: WorkCaseStudy[] = WORK_SAMPLES.map(sample => ({
  ...sample,
  ...CASE_STUDY_DETAILS[sample.slug],
}))

function WorkCard({ work, onClick }: { work: WorkCaseStudy; onClick: () => void }) {
  return (
    <article className={styles.card} onClick={onClick}>
      <div className={styles.cardCover}>
        {work.image ? (
          <img src={work.image} alt={`${work.title} cover`} loading="lazy" decoding="async" />
        ) : (
          <div className={styles.cardPlaceholder} />
        )}
        <div className={styles.cardOverlay}>
          <div className={styles.cardInfo}>
            <h3 className={styles.cardTitle}>{work.title}</h3>
            <p className={styles.cardTagline}>{work.description}</p>
            <span className={styles.viewProject}>View project</span>
          </div>
        </div>
      </div>
    </article>
  )
}

function WorkDetail({ work, onBack, onNavigate }: { work: WorkCaseStudy; onBack: () => void; onNavigate?: (path: string) => void }) {
  const gallery = galleryFor(work.slug)
  // Slice the Behance sequence into the narrative:
  // [0]     opening board, right after the hero copy
  // [1..2]  process pair, after the insight
  // [3]     full-width board, after the approach
  // [4..]   closing board sequence, before the outcome
  const opening = gallery[0]
  const processPair = gallery.slice(1, 3)
  const decisionBoard = gallery[3]
  const boards = gallery.slice(4)

  return (
    <>
    <div className={styles.detail}>
      <button className={styles.backBtn} onClick={onBack}>
        <PixelArrow dir="left" size={18} />
        All work
      </button>

      <header className={styles.detailHero}>
        <div className={styles.detailMeta}>
          <span className={styles.tag}>{work.format}</span>
          <span className={styles.tagOutline}>{work.category}</span>
          <span className={styles.tagOutline}>{work.year}</span>
        </div>
        <h1 className={styles.detailTitle}>{work.title}</h1>
        <p className={styles.detailTagline}>{work.description}</p>
      </header>

      <section className={styles.heroImageBlock}>
        {/* React 18.3 doesn't recognize the fetchPriority prop (added in React 19) — the
            lowercase attribute form still reaches the DOM correctly and sets the real hint. */}
        <img src={opening ?? work.image} alt={`${work.title} project visual`} loading="eager" fetchpriority="high" />
      </section>

      <section className={styles.section}>
        <span className={styles.sectionLabel}>Project role</span>
        <p className={styles.bodyLarge}>{work.role}</p>
      </section>

      <section className={styles.section}>
        <span className={styles.sectionLabel}>The problem</span>
        <p className={styles.bodyLarge}>{work.problem}</p>
      </section>

      <section className={styles.insightBlock}>
        <span className={styles.sectionLabel}>Core insight</span>
        <p className={styles.insightText}>“{work.insight}”</p>
      </section>

      {processPair.length > 0 && (
        <section className={styles.imageSection}>
          <span className={styles.sectionLabel}>Process</span>
          <div className={styles.imagePair}>
            {processPair.map((src, i) => (
              <img key={src} src={src} alt={`${work.title} process board ${i + 1}`} loading="lazy" decoding="async" />
            ))}
          </div>
        </section>
      )}

      <section className={styles.section}>
        <span className={styles.sectionLabel}>Approach</span>
        <div className={styles.approachGrid}>
          {work.approach.map((item, index) => (
            <div key={item} className={styles.approachCard}>
              <span className={styles.stepNum}>{String(index + 1).padStart(2, '0')}</span>
              <p>{item}</p>
            </div>
          ))}
        </div>
      </section>

      {decisionBoard && (
        <section className={styles.imageSection}>
          <div className={styles.imageFull}>
            <img src={decisionBoard} alt={`${work.title} design development board`} loading="lazy" decoding="async" />
          </div>
        </section>
      )}

      <section className={styles.section}>
        <span className={styles.sectionLabel}>Key design decisions</span>
        <div className={styles.solutionGrid}>
          {work.decisions.map(decision => (
            <div key={decision.label} className={styles.solutionCard}>
              <span className={styles.solutionIndex}>{decision.label}</span>
              <p className={styles.solutionDesc}>{decision.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {boards.length > 0 && (
        <section className={styles.imageSection}>
          <span className={styles.sectionLabel}>Selected boards</span>
          <div className={styles.boardStack}>
            {boards.map((src, i) => (
              <img key={src} src={src} alt={`${work.title} presentation board ${i + 1}`} loading="lazy" decoding="async" />
            ))}
          </div>
        </section>
      )}

      <section className={styles.section}>
        <span className={styles.sectionLabel}>What the project demonstrates</span>
        <div className={styles.statsGrid}>
          {work.outcome.map(item => (
            <div key={`${item.stat}-${item.label}`} className={styles.statCard}>
              <span className={styles.statNum}>{item.stat}</span>
              <span className={styles.statLabel}>{item.label}</span>
            </div>
          ))}
        </div>
      </section>

      <section className={styles.section}>
        <span className={styles.sectionLabel}>Deliverables</span>
        <div className={styles.deliverablesGrid}>
          {work.deliverables.map(item => (
            <span key={item} className={styles.deliverable}>{item}</span>
          ))}
        </div>
      </section>

      <section className={styles.quoteBlock}>
        <p className={styles.quote}>{work.quote}</p>
      </section>

      <section className={styles.projectLinkBlock}>
        <div>
          <span className={styles.sectionLabel}>Full project</span>
          <h2>Open the complete Behance case study</h2>
          <p>The external project contains the full visual sequence, process images, renders, screens, and presentation boards.</p>
        </div>
        <a href={work.href} target="_blank" rel="noreferrer" className={styles.projectLink}>
          View on Behance
          <PixelArrow dir="right" size={18} />
        </a>
      </section>
    </div>
    <ProjectPager slug={work.slug} onNavigate={onNavigate} />
    </>
  )
}

export function WorkPage({
  embedded = false,
  activeSlug,
  onNavigate,
}: {
  embedded?: boolean
  activeSlug?: string
  onNavigate?: (path: string) => void
} = {}) {
  function openWork(slug: string) {
    onNavigate?.(`/work/${slug}`)
  }

  function closeWork() {
    onNavigate?.('/work')
  }

  const activeWork = activeSlug ? WORK_CASE_STUDIES.find(work => work.slug === activeSlug) : undefined

  // Website case studies have their own full-width layout, without this page's frame.
  const website = activeWork && WEBSITE_CASE_STUDIES[activeWork.slug]
  if (website) {
    return (
      <main className="routeEnter">
        <WebsiteCaseStudy study={website} onBack={closeWork} onNavigate={onNavigate} />
      </main>
    )
  }

  // Product and interface case studies have their own layout too.
  const product = activeWork && PRODUCT_CASE_STUDIES[activeWork.slug]
  if (product) {
    return (
      <main className="routeEnter">
        <ProductCaseStudy study={product} onBack={closeWork} onNavigate={onNavigate} />
      </main>
    )
  }

  // Brand and poster case studies too.
  const brand = activeWork && BRAND_CASE_STUDIES[activeWork.slug]
  if (brand) {
    return (
      <main className="routeEnter">
        <BrandCaseStudy study={brand} onBack={closeWork} onNavigate={onNavigate} />
      </main>
    )
  }

  const body = activeWork ? (
    activeWork.slug === 'martand'
      ? <MartandCaseStudy onBack={closeWork} onNavigate={onNavigate} />
      : <WorkDetail work={activeWork} onBack={closeWork} onNavigate={onNavigate} />
  ) : (
    <>
      {!embedded && (
        <header className={styles.pageHeader}>
          <h1 className={styles.pageTitle}>Work</h1>
          <p className={styles.pageSubtitle}>
            Selected work structured as case studies across product design, interface systems, CGI, packaging, mobility, healthcare, and brand visuals.
          </p>
        </header>
      )}

      <div className={styles.grid}>
        {WORK_CASE_STUDIES
          .filter(work => work.slug !== 'renderfolio')
          .map(work => (
            <WorkCard key={work.slug} work={work} onClick={() => openWork(work.slug)} />
          ))}
      </div>
    </>
  )

  if (embedded) return <div className={styles.embedded}>{body}</div>

  return <main className={`${styles.page} routeEnter`}>{body}</main>
}
