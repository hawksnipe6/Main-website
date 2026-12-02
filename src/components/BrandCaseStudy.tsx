import type { CSSProperties } from 'react'
import type { BrandCaseStudy as Study } from '../data/brandCaseStudies'
import { CaseVisual } from './case/CaseVisuals'
import { Picture, Section } from './ProductCaseStudy'
import { PixelArrow } from './PixelArrow'
import { ProjectPager } from './ProjectPager'
import { useStudyColours } from '../hooks/useStudyColours'
import product from './ProductCaseStudy.module.css'
import styles from './BrandCaseStudy.module.css'

// A short case study for brand and poster work: the three posters up top, then what the
// mark is, what each poster does and how the brand talks. It wears the same quiet layout and
// light and dark colours as the product case studies (it borrows their stylesheet), and its
// words, colours and images live in src/data/brandCaseStudies.ts.

export function BrandCaseStudy({
  study,
  onBack,
  onNavigate,
}: {
  study: Study
  onBack: () => void
  onNavigate?: (path: string) => void
}) {
  const colours = useStudyColours(study.palette, study.dark)
  const { overview, mark, voice, logo } = study

  return (
    <article key={study.slug} className={product.study} style={colours}>
      <header className={product.hero}>
        <button type="button" className={product.back} onClick={onBack}>
          <PixelArrow dir="left" size={18} /> All work
        </button>
        <p className={product.kind}>{study.kind}</p>
        <h1 className={product.name} data-glitch="">
          {study.name}
        </h1>
        <p className={product.summary}>{study.summary}</p>
        <dl className={product.meta}>
          {study.meta.map(([k, v]) => (
            <div key={k}>
              <dt>{k}</dt>
              <dd>{v}</dd>
            </div>
          ))}
        </dl>
        <div className={`${product.heroVisual} ${styles.posters}`}>
          {study.posters.map((p) => (
            <Picture key={p.pic.src} pic={p.pic} eager />
          ))}
        </div>
      </header>

      <Section label="Overview">
        <div className={product.overview}>
          <div>
            <p className={product.challenge}>{overview.challenge}</p>
            <p className={product.detail}>{overview.detail}</p>
          </div>
          <img className={styles.logo} src={logo.src} width={logo.width} height={logo.height} alt={logo.alt} loading="lazy" decoding="async" />
        </div>
      </Section>

      <Section label="The mark">
        <h3 className={product.title} data-glitch="">
          {mark.title}
        </h3>
        <p className={product.lead}>{mark.text}</p>
        <CaseVisual visual={mark} />
      </Section>

      <Section label="Posters">
        <ol className={product.process} style={{ '--count': study.posters.length } as CSSProperties}>
          {study.posters.map((p, i) => (
            <li key={p.title}>
              <span className={product.stage}>{String(i + 1).padStart(2, '0')}</span>
              <h3>{p.title}</h3>
              <p>{p.text}</p>
            </li>
          ))}
        </ol>
      </Section>

      <Section label="Voice">
        <h3 className={product.title} data-glitch="">
          {voice.title}
        </h3>
        <p className={product.lead}>{voice.text}</p>
        <ol className={product.shows}>
          {voice.lines.map((line, i) => (
            <li key={line}>
              <span>{String(i + 1).padStart(2, '0')}</span>
              {line}
            </li>
          ))}
        </ol>
        <p className={product.takeaway}>{voice.closing}</p>
      </Section>

      <ProjectPager slug={study.slug} onNavigate={onNavigate} />
    </article>
  )
}
