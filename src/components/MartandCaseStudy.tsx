import { useEffect, useRef, useState } from 'react'
import styles from './MartandCaseStudy.module.css'
import { Footer } from './Footer'
import { ProjectPager } from './ProjectPager'
import { PenHero } from './PenHero'
import { MARTAND_PHOTOS as GALLERY } from '../data/projectImages'
import { PixelArrow } from './PixelArrow'

const MUTE_KEY = 'penlounge-device-muted'

const clamp01 = (v: number) => Math.min(1, Math.max(0, v))

function MartandPage({ onBack, onNavigate }: { onBack: () => void; onNavigate?: (path: string) => void }) {
  const overlayRef = useRef<HTMLDivElement>(null)
  const progressRef = useRef<HTMLDivElement>(null)
  const navBgRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    document.body.style.overflow = 'hidden'
    return () => { document.body.style.overflow = '' }
  }, [])

  // The bar under the nav follows the whole page; the nav gets a solid backdrop once the pen's story is
  // over and the rest of the page scrolls in beneath it.
  useEffect(() => {
    const el = overlayRef.current
    if (!el) return
    const track = el.querySelector<HTMLElement>('[data-hero-track]')
    const update = () => {
      const pageP = clamp01(el.scrollTop / Math.max(1, el.scrollHeight - el.clientHeight))
      const heroP = clamp01(el.scrollTop / Math.max(1, (track?.offsetHeight ?? 0) - el.clientHeight))
      if (progressRef.current) progressRef.current.style.width = `${pageP * 100}%`
      if (navBgRef.current) navBgRef.current.style.opacity = heroP > 0.985 ? '1' : '0'
    }
    el.addEventListener('scroll', update, { passive: true })
    window.addEventListener('resize', update)
    update()
    return () => {
      el.removeEventListener('scroll', update)
      window.removeEventListener('resize', update)
    }
  }, [])

  return (
    <div ref={overlayRef} className={styles.overlay} data-nav-scroll="">

      {/* Solid backdrop behind the nav once the reveal scrolls in */}
      <div ref={navBgRef} className={styles.navBackdrop} aria-hidden="true" />

      {/* Progress bar — direct child of overlay so it paints above reveal content */}
      <div className={styles.progressTrack}>
        <div ref={progressRef} className={styles.progressBar} />
      </div>

      {/* The pen, live, with the story of its design told as the page scrolls */}
      <PenHero scrollerRef={overlayRef} onBack={onBack} />

      <MartandReveal onNavigate={onNavigate} />
    </div>
  )
}

// ── Reveal: device showcase, blurb, gallery, disclaimer ───────────────────
// Responsive down to a phone: one column of words, the video at a phone's size, one column of photographs.
function MartandReveal({ onNavigate }: { onNavigate?: (path: string) => void }) {
  const deviceRef = useRef<HTMLVideoElement>(null)

  const [muted, setMuted] = useState(() => {
    if (typeof window === 'undefined') return true
    const stored = window.localStorage.getItem(MUTE_KEY)
    return stored === null ? true : stored === 'true'
  })

  // ── Device video: autoplay (muted) when in view, pause when out ─────────
  useEffect(() => {
    const v = deviceRef.current
    if (!v) return
    const io = new IntersectionObserver(
      (entries) => {
        const e = entries[0]
        if (e.isIntersecting) {
          // Respect the user's persisted mute choice; never force-unmute.
          v.muted = muted
          v.play().catch(() => { v.muted = true; v.play().catch(() => {}) })
        } else {
          v.pause()
        }
      },
      { threshold: 0.5 }
    )
    io.observe(v)
    return () => io.disconnect()
  }, [muted])

  const toggleMute = () => {
    const v = deviceRef.current
    if (!v) return
    v.muted = !v.muted
    setMuted(v.muted)
    if (typeof window !== 'undefined') window.localStorage.setItem(MUTE_KEY, String(v.muted))
    if (!v.muted && v.paused) v.play().catch(() => {})
  }

  return (
    <div className={styles.reveal}>

      <section className={styles.deviceBlock}>
        <div className={styles.deviceCard}>
          <video
            ref={deviceRef}
            src="/pen-lounge-device.mp4"
            poster="/pen-lounge-device-poster.webp"
            className={styles.deviceVideo}
            playsInline
            loop
            muted
            preload="metadata"
          />
          <button
            className={styles.muteBtn}
            onClick={toggleMute}
            aria-label={muted ? 'Unmute video' : 'Mute video'}
          >
            {muted ? (
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                <path d="M4 9v6h4l5 4V5L8 9H4Z" fill="currentColor" />
                <path d="M17 9l4 6M21 9l-4 6" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
              </svg>
            ) : (
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                <path d="M4 9v6h4l5 4V5L8 9H4Z" fill="currentColor" />
                <path d="M16.5 8.5a5 5 0 0 1 0 7M18.5 6a8 8 0 0 1 0 12" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
              </svg>
            )}
          </button>
        </div>

        <div className={styles.deviceText}>
          <p className={styles.deviceKicker}>Available at The Pen Lounge</p>
          <h2 className={styles.deviceHeading}>A pen carved from devotion</h2>
          <p className={styles.blurbBody}>
            The Khandoba Pen translates temple craft into an object you can hold every day. Every surface, from the Shikhara-inspired cap to the battle reliefs along the barrel, is drawn from the iconography of Lord Khandoba. It is part writing instrument, part keepsake, made for those who value story as much as form.
          </p>
          <dl className={styles.penFacts}>
            <div>
              <dt>Material</dt>
              <dd>Sterling silver</dd>
            </div>
            <div>
              <dt>Inspired by</dt>
              <dd>Lord Khandoba</dd>
            </div>
            <div>
              <dt>Made for</dt>
              <dd>The Pen Lounge</dd>
            </div>
          </dl>
          <a
            className={styles.penLink}
            href="https://thepenlounge.com/product/bespoke-martand-malhari-jejuri-heritage-limited-edition-fountain-pen/"
            target="_blank"
            rel="noreferrer"
          >
            Visit The Pen Lounge
            <PixelArrow dir="right" size={18} />
          </a>
        </div>
      </section>

      <section className={styles.gallery}>
        {GALLERY.map((img, i) => (
          <div key={img.src} className={styles.galleryItem}>
            <img
              src={img.src}
              width={img.width}
              height={img.height}
              alt={`Khandoba Pen detail ${i + 1}`}
              loading="lazy"
              decoding="async"
            />
          </div>
        ))}
      </section>

      <section className={styles.disclaimer}>
        <p>
          © {new Date().getFullYear()} The Pen Lounge. All rights reserved. This design and all associated visual assets, 3D models, animations, renders, and product imagery are the copyrighted property of The Pen Lounge. No part of this work may be reproduced, copied, modified, distributed, or sold without prior written permission. All trademarks and references remain the property of their respective owners.
        </p>
      </section>

      <ProjectPager slug="martand" onNavigate={onNavigate} flush />
      <Footer onNavigate={onNavigate} />
    </div>
  )
}

/** The Martand page, on every screen: the pen, live, with the story of its design told as the page scrolls, then the rest. */
export function MartandCaseStudy(props: { onBack: () => void; onNavigate?: (path: string) => void }) {
  return <MartandPage {...props} />
}
