import { useEffect } from 'react'
import { Icon } from './Icons.jsx'

export default function ClientModal({ name, videos, onClose, onPlay }) {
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

  const category = videos[0]?.category

  return (
    <div
      className="modal client-modal"
      role="dialog"
      aria-modal="true"
      aria-label={`${name} projects`}
    >
      <button
        className="modal__backdrop"
        onClick={onClose}
        aria-label="Close"
      />
      <div className="modal__panel client-modal__panel">
        <button className="modal__close" onClick={onClose} aria-label="Close">
          <Icon name="close" size={20} />
        </button>

        <div className="client-modal__head">
          <span className="modal__cat">{category}</span>
          <h3>{name}</h3>
          <p>
            {videos.length} project{videos.length === 1 ? '' : 's'} in this
            collection. Tap any thumbnail to play.
          </p>
        </div>

        <div className="client-modal__grid">
          {videos.map((video) => (
            <button
              key={video.id}
              className={`client-modal__item is-${video.orientation}`}
              onClick={() => onPlay(video)}
              aria-label="Play video"
            >
              <span className="client-modal__thumb">
                <img src={video.poster} alt="" loading="lazy" />
                <span className="client-modal__play" aria-hidden="true">
                  <Icon name="play" size={16} />
                </span>
              </span>
            </button>
          ))}
        </div>
      </div>
    </div>
  )
}
