import { useEffect, useState } from 'react'
import { Icon } from './Icons.jsx'

async function copyText(text) {
  if (navigator.clipboard && navigator.clipboard.writeText) {
    await navigator.clipboard.writeText(text)
    return
  }
  const el = document.createElement('textarea')
  el.value = text
  el.setAttribute('readonly', '')
  el.style.position = 'absolute'
  el.style.left = '-9999px'
  document.body.appendChild(el)
  el.select()
  document.execCommand('copy')
  document.body.removeChild(el)
}

export default function ClientModal({ name, videos, onClose, onPlay }) {
  const [copied, setCopied] = useState(false)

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

  const copyLink = async () => {
    try {
      await copyText(window.location.href)
      setCopied(true)
      window.setTimeout(() => setCopied(false), 1800)
    } catch {
      setCopied(false)
    }
  }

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
          <div className="client-modal__head-row">
            <h3>{name}</h3>
            <button
              type="button"
              className={`client-modal__copy ${copied ? 'is-copied' : ''}`}
              onClick={copyLink}
              aria-label={`Copy link to ${name}`}
              title="Copy client link"
            >
              <Icon name={copied ? 'check' : 'link'} size={15} />
              <span>{copied ? 'Copied' : 'Copy link'}</span>
            </button>
          </div>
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
