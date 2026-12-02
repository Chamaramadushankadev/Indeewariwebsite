import { useEffect } from 'react'
import { Icon } from './Icons.jsx'

function isYouTube(url) {
  return /youtube\.com|youtu\.be/.test(url)
}

function toEmbed(url) {
  const idMatch =
    url.match(/(?:youtu\.be\/|v=|embed\/|shorts\/)([\w-]{6,})/) || []
  const id = idMatch[1]
  return id ? `https://www.youtube.com/embed/${id}?autoplay=1&rel=0` : url
}

export default function VideoModal({ video, onClose }) {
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

  const hasSource = Boolean(video.src)

  return (
    <div className="modal" role="dialog" aria-modal="true" aria-label="Video">
      <button
        className="modal__backdrop"
        onClick={onClose}
        aria-label="Close video"
      />
      <div
        className={`modal__panel modal__panel--${
          video.orientation === 'vertical' ? 'vertical' : 'horizontal'
        }`}
      >
        <button className="modal__close" onClick={onClose} aria-label="Close">
          <Icon name="close" size={20} />
        </button>

        <div className="modal__media">
          {hasSource ? (
            isYouTube(video.src) ? (
              <iframe
                src={toEmbed(video.src)}
                title="Video player"
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                allowFullScreen
              />
            ) : (
              <video
                src={video.src}
                poster={video.poster}
                controls
                autoPlay
                playsInline
              />
            )
          ) : (
            <div className="modal__placeholder">
              <img src={video.poster} alt="Video preview" />
              <div className="modal__placeholder-note">
                <Icon name="film" size={20} />
                <span>
                  Preview coming soon — add this project&apos;s video URL in{' '}
                  <code>src/data/videos.js</code>
                </span>
              </div>
            </div>
          )}
        </div>

        <div className="modal__info">
          <div>
            <span className="modal__cat">{video.category}</span>
            <p>{video.description}</p>
          </div>
          <div className="modal__tags">
            <span className="modal__client">{video.client}</span>
            {video.tags?.map((tag) => (
              <span key={tag} className="tag tag--sm">
                {tag}
              </span>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}
