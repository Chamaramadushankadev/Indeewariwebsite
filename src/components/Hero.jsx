import { useState } from 'react'
import { profile, stats } from '../data/site.js'
import { Icon } from './Icons.jsx'

export default function Hero() {
  const [imgOk, setImgOk] = useState(true)

  return (
    <section className="hero" id="top">
      <div className="hero__bg" aria-hidden="true" />
      <div className="container hero__inner">
        <div className="hero__copy">
          <span className="eyebrow eyebrow--pill">
            <span className="status-dot" />
            {profile.availability}
          </span>

          <h1 className="hero__title">
            Social media strategy and video editing that turn attention into{' '}
            <em className="serif serif--gold">measurable growth.</em>
          </h1>

          <p className="hero__lead">{profile.intro}</p>

          <div className="hero__actions">
            <a href="#work" className="btn">
              View my work
              <Icon name="arrow" size={18} />
            </a>
            <a href="#contact" className="btn btn--ghost">
              Book a call
            </a>
          </div>

          <div className="hero__meta">
            <a href={`mailto:${profile.email}`} className="hero__meta-item">
              <Icon name="mail" size={17} />
              {profile.email}
            </a>
            <span className="hero__meta-item">
              <Icon name="pin" size={17} />
              {profile.location}
            </span>
          </div>
        </div>

        <div className="hero__visual">
          <div className="portrait">
            <div className="portrait__halo" aria-hidden="true" />
            <div className="portrait__frame">
              {imgOk ? (
                <img
                  src="/profile.jpg"
                  alt={`${profile.name} — ${profile.role}`}
                  onError={() => setImgOk(false)}
                />
              ) : (
                <div className="portrait__fallback" aria-hidden="true">
                  <span className="portrait__monogram">IR</span>
                  <span className="portrait__role">
                    Video Editor
                    <br />
                    &amp; Social Media Strategist
                  </span>
                </div>
              )}
              <div className="portrait__shade" aria-hidden="true" />
              <span className="portrait__tag">
                {profile.name.split(' ')[0]} · {profile.name.split(' ')[1]}
              </span>
            </div>

            <div className="float-card float-card--stat">
              <span className="float-card__value">15k+</span>
              <span className="float-card__label">Assets delivered</span>
              <div className="float-card__bar" aria-hidden="true">
                <span />
              </div>
            </div>

            <div className="float-card float-card--ratios">
              <span className="ratio-chip">
                <Icon name="vertical" size={16} /> 9:16
              </span>
              <span className="ratio-chip">
                <Icon name="horizontal" size={16} /> 16:9
              </span>
            </div>

            <a href="#reel" className="float-card float-card--reel">
              <span className="play-dot">
                <Icon name="play" size={14} />
              </span>
              <span>
                Watch showreel
                <small>01:24</small>
              </span>
            </a>
          </div>
        </div>
      </div>

      <div className="container hero__strip">
        {stats.map((s) => (
          <div key={s.label} className="hero__strip-item">
            <span className="hero__strip-value">{s.value}</span>
            <span className="hero__strip-label">{s.label}</span>
          </div>
        ))}
      </div>
    </section>
  )
}
