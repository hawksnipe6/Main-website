import { useState, type MouseEvent } from 'react'
import { BLOG_POSTS, formatDate, readMinutes, type BlogPost } from '../data/blogPosts'
import { Illustration } from './Illustration'
import { PixelArrow } from './PixelArrow'
import styles from './BlogIndex.module.css'

// The journal index. Wide screens: a still panel on the left with the title, the
// filters and the drawing of whichever post is pointed at; the posts scroll past on
// the right. Phones: one column.

const CATEGORIES = ['All', ...Array.from(new Set(BLOG_POSTS.map((p) => p.category)))] as const

export function BlogIndex({ onNavigate }: { onNavigate: (path: string) => void }) {
  const [filter, setFilter] = useState<string>('All')
  const posts = filter === 'All' ? BLOG_POSTS : BLOG_POSTS.filter((p) => p.category === filter)
  const [hovered, setHovered] = useState<BlogPost>(BLOG_POSTS[0])

  const open = (e: MouseEvent<HTMLAnchorElement>, slug: string) => {
    if (e.metaKey || e.ctrlKey || e.shiftKey) return
    e.preventDefault()
    onNavigate(`/blog/${slug}`)
  }

  return (
    <main className={`${styles.page} routeEnter`}>
      <aside className={styles.panel}>
        <div className={styles.panelTop}>
          <p className={styles.kicker}>Journal</p>
          <h1 data-glitch="">Notes on making things people use.</h1>
          <p className={styles.lede}>
            Short, practical writing from the studio on websites, products and the decisions between them. For people who run the business, not only those who build it.
          </p>
          <div className={styles.filters} role="group" aria-label="Filter by topic">
            {CATEGORIES.map((c) => (
              <button key={c} type="button" aria-pressed={filter === c} onClick={() => setFilter(c)}>
                {c}
              </button>
            ))}
          </div>
        </div>
        <figure className={styles.art} aria-hidden="true">
          {BLOG_POSTS.map((p) => (
            <div key={p.slug} data-on={p.slug === hovered.slug ? '' : undefined}>
              <Illustration name={p.art} />
            </div>
          ))}
          <figcaption>{hovered.title}</figcaption>
        </figure>
      </aside>

      <section className={styles.list} aria-label="Posts">
        <ol>
          {posts.map((post, i) => (
            <li key={post.slug}>
              <a
                href={`/blog/${post.slug}`}
                onClick={(e) => open(e, post.slug)}
                onMouseEnter={() => setHovered(post)}
                onFocus={() => setHovered(post)}
                data-cursor-label="Read"
                data-active={post.slug === hovered.slug ? '' : undefined}
              >
                <span className={styles.n}>{String(i + 1).padStart(2, '0')}</span>
                <span className={styles.phoneArt} aria-hidden="true">
                  <Illustration name={post.art} />
                </span>
                <h2>{post.title}</h2>
                <span className={styles.meta}>
                  {post.category} · {formatDate(post.date)} · {readMinutes(post)} min read
                </span>
                <p>{post.summary}</p>
                <span className={styles.go} aria-hidden="true">
                  <PixelArrow dir="right" size={18} />
                </span>
              </a>
            </li>
          ))}
        </ol>
      </section>
    </main>
  )
}
