import { useEffect, useRef, useState } from 'react'
import { posts } from '../data/posts.generated.js'
import { Icon } from './Icons.jsx'

const platforms = ['instagram', 'tiktok']

function Lightbox({ post, onClose }) {
  useEffect(() => {
    const onKey = (e) => {
      if (e.key === 'Escape') onClose()
    }
    document.addEventListener('keydown', onKey)
    const prev = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    return () => {
      document.removeEventListener('keydown', onKey)
      document.body.style.overflow = prev
    }
  }, [onClose])

  return (
    <div className="feed-lightbox" role="dialog" aria-modal="true" aria-label="Post">
      <button
        type="button"
        className="feed-lightbox__backdrop"
        onClick={onClose}
        aria-label="Close post"
      />
      <button type="button" className="feed-lightbox__close" onClick={onClose} aria-label="Close">
        <Icon name="close" size={20} />
      </button>
      <img className="feed-lightbox__img" src={post.src} alt="" />
    </div>
  )
}

function FeedRow({ row, reverse, onOpen }) {
  const railRef = useRef(null)
  const pausedRef = useRef(false)
  const dragRef = useRef({ down: false, startX: 0, startLeft: 0, moved: false })
  const suppressClickRef = useRef(false)
  const resumeTimerRef = useRef(null)

  useEffect(() => {
    const rail = railRef.current
    if (!rail) return

    let raf
    let started = false
    const step = () => {
      const half = rail.scrollWidth / 2
      if (half > 0) {
        // Reverse rows start at the middle so they can scroll left without
        // being clamped at 0.
        if (!started) {
          started = true
          if (reverse) rail.scrollLeft = half
        }
        if (!pausedRef.current && !dragRef.current.down) {
          rail.scrollLeft += reverse ? -0.5 : 0.5
        }
        if (rail.scrollLeft >= half) {
          rail.scrollLeft -= half
        } else if (rail.scrollLeft <= 0) {
          rail.scrollLeft += half
        }
      }
      raf = requestAnimationFrame(step)
    }
    raf = requestAnimationFrame(step)
    return () => cancelAnimationFrame(raf)
  }, [reverse])

  useEffect(() => {
    const onUp = (e) => {
      if (!dragRef.current.down) {
        if (e.pointerType !== 'mouse') pausedRef.current = false
        return
      }
      dragRef.current.down = false
      railRef.current?.classList.remove('is-dragging')
      if (dragRef.current.moved) {
        suppressClickRef.current = true
        setTimeout(() => {
          suppressClickRef.current = false
        }, 0)
      }
    }
    window.addEventListener('pointerup', onUp)
    window.addEventListener('pointercancel', onUp)
    return () => {
      window.removeEventListener('pointerup', onUp)
      window.removeEventListener('pointercancel', onUp)
    }
  }, [])

  useEffect(() => () => clearTimeout(resumeTimerRef.current), [])

  const pauseTemporarily = () => {
    pausedRef.current = true
    clearTimeout(resumeTimerRef.current)
    resumeTimerRef.current = setTimeout(() => {
      pausedRef.current = false
    }, 1400)
  }

  const onPointerDown = (e) => {
    pausedRef.current = true
    if (e.pointerType !== 'mouse') return
    dragRef.current = {
      down: true,
      startX: e.clientX,
      startLeft: railRef.current.scrollLeft,
      moved: false,
    }
    railRef.current.classList.add('is-dragging')
  }

  const onPointerMove = (e) => {
    const drag = dragRef.current
    if (!drag.down) return
    const dx = e.clientX - drag.startX
    if (Math.abs(dx) > 5) drag.moved = true
    railRef.current.scrollLeft = drag.startLeft - dx
  }

  const onWheel = () => {
    pauseTemporarily()
  }

  const onCardClick = (post) => {
    if (suppressClickRef.current) return
    onOpen(post)
  }

  return (
    <div
      className={`feed__row ${reverse ? 'feed__row--reverse' : ''}`}
      ref={railRef}
      onMouseEnter={() => {
        pausedRef.current = true
      }}
      onMouseLeave={() => {
        if (!dragRef.current.down) pausedRef.current = false
      }}
      onPointerDown={onPointerDown}
      onPointerMove={onPointerMove}
      onWheel={onWheel}
    >
      <div className="feed__track">
        {[...row, ...row].map((post, i) => {
          const clone = i >= row.length
          const platform = platforms[i % platforms.length]
          return (
            <article
              className="feed-card"
              key={`${post.id}-${i}`}
              aria-hidden={clone ? 'true' : undefined}
            >
              <button
                type="button"
                className="feed-card__btn"
                onClick={() => onCardClick(post)}
                tabIndex={clone ? -1 : 0}
                aria-label="Open post"
                draggable={false}
              >
                <img src={post.src} alt="" loading="lazy" draggable={false} />
                <span className="feed-card__platform" aria-hidden="true">
                  <Icon name={platform} size={14} />
                </span>
              </button>
            </article>
          )
        })}
      </div>
    </div>
  )
}

export default function SocialFeed() {
  const [active, setActive] = useState(null)

  if (posts.length === 0) return null

  const rows = [
    posts.filter((_, i) => i % 2 === 0),
    posts.filter((_, i) => i % 2 === 1),
  ].filter((row) => row.length > 0)

  return (
    <section className="section feed" id="feed">
      <div className="container feed__head">
        <span className="eyebrow eyebrow--center">
          <span className="eyebrow__line" />
          From the feed
          <span className="eyebrow__line" />
        </span>
        <h2 className="feed__title">
          Content built to live in the <span className="serif serif--gold">scroll.</span>
        </h2>
        <p className="feed__sub">
          A look at the posts, reels and shorts I&apos;ve delivered — each one
          planned around a hook, a platform and a clear next action.
        </p>
      </div>

      <div className="feed__rows">
        {rows.map((row, rowIndex) => (
          <FeedRow
            key={rowIndex}
            row={row}
            reverse={rowIndex % 2 === 1}
            onOpen={setActive}
          />
        ))}
      </div>

      {active && <Lightbox post={active} onClose={() => setActive(null)} />}
    </section>
  )
}
