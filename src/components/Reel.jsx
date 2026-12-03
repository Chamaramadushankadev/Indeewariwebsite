import { useEffect, useRef, useState } from 'react'
import { videos } from '../data/videos.js'
import { Icon } from './Icons.jsx'
import VideoModal from './VideoModal.jsx'

export default function Reel() {
  const [active, setActive] = useState(null)
  const railRef = useRef(null)
  const trackRef = useRef(null)
  const pausedRef = useRef(false)
  const dragRef = useRef({ down: false, startX: 0, startLeft: 0, moved: false })
  const suppressClickRef = useRef(false)

  const reels = videos.filter((v) => v.orientation === 'vertical')
  // Duplicate once so the rail can loop seamlessly while scrolling.
  const track = [...reels, ...reels]

  useEffect(() => {
    const rail = railRef.current
    const trackEl = trackRef.current
    if (!rail || !trackEl) return

    let raf
    const step = () => {
      const half = trackEl.scrollWidth / 2
      if (half > 0) {
        if (!pausedRef.current && !dragRef.current.down) {
          rail.scrollLeft += 0.6
        }
        // Wrap around for an endless strip.
        if (rail.scrollLeft >= half) {
          rail.scrollLeft -= half
        } else if (rail.scrollLeft < 0) {
          rail.scrollLeft += half
        }
      }
      raf = requestAnimationFrame(step)
    }
    raf = requestAnimationFrame(step)
    return () => cancelAnimationFrame(raf)
  }, [])

  const pause = () => {
    pausedRef.current = true
  }

  const resume = () => {
    if (!dragRef.current.down) pausedRef.current = false
  }

  const onPointerDown = (e) => {
    pause()
    if (e.pointerType !== 'mouse') return
    const rail = railRef.current
    dragRef.current = {
      down: true,
      startX: e.clientX,
      startLeft: rail.scrollLeft,
      moved: false,
    }
    rail.classList.add('is-dragging')
  }

  const onPointerMove = (e) => {
    const drag = dragRef.current
    if (!drag.down) return
    const dx = e.clientX - drag.startX
    if (Math.abs(dx) > 5) drag.moved = true
    railRef.current.scrollLeft = drag.startLeft - dx
  }

  const endDrag = (e) => {
    const drag = dragRef.current
    if (!drag.down) {
      if (e.pointerType !== 'mouse') resume()
      return
    }
    drag.down = false
    railRef.current.classList.remove('is-dragging')
    if (drag.moved) {
      suppressClickRef.current = true
      setTimeout(() => {
        suppressClickRef.current = false
      }, 0)
    }
  }

  useEffect(() => {
    const onUp = (e) => endDrag(e)
    window.addEventListener('pointerup', onUp)
    window.addEventListener('pointercancel', onUp)
    return () => {
      window.removeEventListener('pointerup', onUp)
      window.removeEventListener('pointercancel', onUp)
    }
  }, [])

  const onCardClick = (video) => {
    if (suppressClickRef.current) return
    setActive(video)
  }

  return (
    <section className="section reel" id="reel">
      <div className="container">
        <div className="reel__head">
          <span className="eyebrow eyebrow--center">
            <span className="eyebrow__line" />
            Made for the feed
            <span className="eyebrow__line" />
          </span>
          <h2 className="reel__title">
            <span>Short-form</span>
            <span className="reel__title-serif serif">video production</span>
          </h2>
          <p className="reel__sub">
            Vertical-first edits built to hook in the first second and hold to the
            last. Reels, Shorts and TikToks — consistently, at scale.
          </p>
        </div>
      </div>

      <div
        className="reel__rail"
        ref={railRef}
        onMouseEnter={pause}
        onMouseLeave={resume}
        onFocus={pause}
        onBlur={resume}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={endDrag}
        onPointerCancel={endDrag}
      >
        <div className="reel__track" ref={trackRef}>
          {track.map((video, i) => {
            const clone = i >= reels.length
            return (
              <div
                key={`${video.id}-${i}`}
                className="reel__item"
                aria-hidden={clone ? 'true' : undefined}
              >
                <button
                  type="button"
                  className="reel-card"
                  onClick={() => onCardClick(video)}
                  tabIndex={clone ? -1 : 0}
                  aria-label="Play video"
                  draggable={false}
                >
                  <img src={video.poster} alt="" loading="lazy" draggable={false} />
                  <span className="reel-card__shade" aria-hidden="true" />
                  <span className="reel-card__play" aria-hidden="true">
                    <Icon name="play" size={16} />
                  </span>
                  <span className="reel-card__meta">
                    <span className="reel-card__cat">{video.category}</span>
                  </span>
                </button>
              </div>
            )
          })}
        </div>
      </div>

      <div className="container reel__foot">
        <span className="reel__foot-note">
          <Icon name="vertical" size={16} /> 9:16 · captions · sound design ·
          drag or scroll to explore
        </span>
        <a href="#work" className="btn btn--ghost btn--small">
          See all reels
          <Icon name="arrow" size={16} />
        </a>
      </div>

      {active && <VideoModal video={active} onClose={() => setActive(null)} />}
    </section>
  )
}
