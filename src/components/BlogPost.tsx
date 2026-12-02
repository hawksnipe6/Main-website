import type { MouseEvent } from 'react'
import { BLOG_POSTS, formatDate, readMinutes, type BlogPost as Post } from '../data/blogPosts'
import { Illustration } from './Illustration'
import { PixelArrow } from './PixelArrow'
import styles from './BlogPost.module.css'

// One journal post: a narrow, quiet column built for reading.

export function BlogPost({ post, onNavigate }: { post: Post; onNavigate: (path: string) => void }) {
  const index = BLOG_POSTS.findIndex((p) => p.slug === post.slug)
  const next = BLOG_POSTS[(index + 1) % BLOG_POSTS.length]

  const go = (e: MouseEvent<HTMLAnchorElement>, path: string) => {
    if (e.metaKey || e.ctrlKey || e.shiftKey) return
    e.preventDefault()
    onNavigate(path)
  }

  /** Post text may hold links written as [words](/path); site paths stay in the app. */
  const rich = (text: string) =>
    text.split(/(\[[^\]]+\]\([^)]+\))/g).map((part, i) => {
      const link = part.match(/^\[([^\]]+)\]\(([^)]+)\)$/)
      if (!link) return part
      const [, words, href] = link
      return href.startsWith('/') ? (
        <a key={i} href={href} onClick={(e) => go(e, href)}>
          {words}
        </a>
      ) : (
        <a key={i} href={href} target="_blank" rel="noreferrer">
          {words}
        </a>
      )
    })

  return (
    <main className={`${styles.page} routeEnter`}>
      <article className={styles.article}>
        <a className={styles.back} href="/blog" onClick={(e) => go(e, '/blog')}>
          <PixelArrow dir="left" size={18} /> Journal
        </a>
        <header className={styles.head}>
          <p className={styles.meta}>
            {post.category} · <time dateTime={post.date}>{formatDate(post.date)}</time> · {readMinutes(post)} min read
          </p>
          <h1 data-glitch="">{post.title}</h1>
          <p className={styles.summary}>{post.summary}</p>
        </header>
        <div className={styles.hero}>
          <Illustration name={post.art} label={post.title} />
        </div>

        <div className={styles.body}>
          {post.body.map((block, i) => {
            switch (block.type) {
              case 'h2':
                return <h2 key={i}>{block.text}</h2>
              case 'p':
                return <p key={i}>{rich(block.text)}</p>
              case 'quote':
                return <blockquote key={i}>{rich(block.text)}</blockquote>
              case 'list':
                return (
                  <ul key={i}>
                    {block.items.map((item) => (
                      <li key={item}>{rich(item)}</li>
                    ))}
                  </ul>
                )
              case 'figure':
                // The hero already shows the post's own drawing.
                if (block.art === post.art && i < 4) return null
                return (
                  <figure key={i} className={styles.figure}>
                    <Illustration name={block.art} />
                    <figcaption>{block.caption}</figcaption>
                  </figure>
                )
            }
          })}
        </div>

        <aside className={styles.cta}>
          <p>Want this thinking on your website or product?</p>
          <a href="/contact" onClick={(e) => go(e, '/contact')}>
            Start a project <PixelArrow dir="right" size={18} />
          </a>
        </aside>
      </article>

      <a className={styles.next} href={`/blog/${next.slug}`} onClick={(e) => go(e, `/blog/${next.slug}`)} data-cursor-label="Read">
        <span className={styles.nextArt} aria-hidden="true">
          <Illustration name={next.art} />
        </span>
        <span>
          <span className={styles.nextLabel}>Next in the journal</span>
          <strong>{next.title}</strong>
        </span>
        <PixelArrow dir="right" size={27} />
      </a>
    </main>
  )
}
