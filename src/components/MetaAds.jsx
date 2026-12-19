import { useCallback, useEffect, useState } from 'react'
import { metaAdsCases } from '../data/metaAds.js'
import { Icon } from './Icons.jsx'
import { Reveal } from './Reveal.jsx'

const dashboardFirst = [
  'fashion-apparel',
  'heritage-gifts',
  'spine-wellness',
  'medical-aesthetics',
]

const orderedCases = [...metaAdsCases].sort((a, b) => {
  const ai = dashboardFirst.indexOf(a.id)
  const bi = dashboardFirst.indexOf(b.id)
  return (ai === -1 ? dashboardFirst.length : ai) - (bi === -1 ? dashboardFirst.length : bi)
})

const ROUTE_RE = /^\/meta-ads\/([^/]+)\/?$/

function metaCasePath(item) {
  return `/meta-ads/${encodeURIComponent(item.id)}`
}

function metaCaseUrl(item) {
  return new URL(metaCasePath(item), window.location.origin).href
}

function caseFromPath(pathname) {
  const m = pathname.match(ROUTE_RE)
  if (!m) return null
  let id = m[1]
  try {
    id = decodeURIComponent(id)
  } catch (e) {}
  return metaAdsCases.find((item) => item.id === id) || null
}

function copyLink(text) {
  if (navigator.clipboard && navigator.clipboard.writeText) {
    return navigator.clipboard.writeText(text).catch(() => fallbackCopy(text))
  }
  return Promise.resolve(fallbackCopy(text))
}

function fallbackCopy(text) {
  const ta = document.createElement('textarea')
  ta.value = text
  ta.style.position = 'fixed'
  ta.style.opacity = '0'
  document.body.appendChild(ta)
  ta.select()
  try {
    document.execCommand('copy')
  } catch (e) {}
  ta.remove()
}

function MetaCaseModal({ item, onClose }) {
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

  const onCopy = () => {
    copyLink(metaCaseUrl(item)).then(() => {
      setCopied(true)
      setTimeout(() => setCopied(false), 1500)
    })
  }

  return (
    <div className="modal meta-modal" role="dialog" aria-modal="true" aria-label={`${item.client} Meta ads case study`}>
      <button className="modal__backdrop" onClick={onClose} aria-label="Close" />
      <div className="modal__panel meta-modal__panel">
        <button className="modal__close" onClick={onClose} aria-label="Close">
          <Icon name="close" size={20} />
        </button>

        <div className="meta-modal__head">
          <span className="modal__cat">Meta Ads case study</span>
          <h3>{item.client}</h3>
          <p className="meta-modal__industry">
            {item.industry} · {item.markets}
          </p>
          <button type="button" className="meta-modal__copy" onClick={onCopy}>
            <Icon name={copied ? 'check' : 'link'} size={15} />
            {copied ? 'Link copied' : 'Copy link'}
          </button>
        </div>

        <h4 className="meta-modal__metrics-title">Results</h4>
        <div className="meta-modal__metrics">
          {item.results.map((r) => (
            <div key={r.label} className="meta-metric">
              <span className="meta-metric__value">{r.value}</span>
              <span className="meta-metric__label">{r.label}</span>
            </div>
          ))}
        </div>

        <div className="meta-modal__proof">
          {item.proof.map((p) => (
            <figure key={p.src} className="meta-proof">
              <img src={p.src} alt={`${item.client} — ${p.label}`} loading="lazy" />
              <figcaption>{p.label}</figcaption>
            </figure>
          ))}
        </div>

        <div className="meta-modal__body">
          <section>
            <h4>The challenge</h4>
            <p>{item.challenge}</p>
          </section>
          <section>
            <h4>The objective</h4>
            <p>{item.objective}</p>
          </section>
          <section>
            <h4>What we did</h4>
            <ul>
              {item.approach.map((step) => (
                <li key={step}>
                  <span className="meta-modal__bullet">
                    <Icon name="check" size={13} />
                  </span>
                  {step}
                </li>
              ))}
            </ul>
          </section>
        </div>
      </div>
    </div>
  )
}

export default function MetaAds() {
  const [active, setActive] = useState(() => caseFromPath(window.location.pathname))
  const [copiedId, setCopiedId] = useState(null)

  const closeCase = useCallback(() => {
    if (window.history.state && window.history.state.metaCase) {
      window.history.back()
      return
    }
    if (caseFromPath(window.location.pathname)) {
      window.history.replaceState(null, '', '/#meta-ads')
      const section = document.getElementById('meta-ads')
      if (section) section.scrollIntoView()
    }
    setActive(null)
  }, [])

  useEffect(() => {
    const sync = () => {
      setActive(caseFromPath(window.location.pathname))
    }
    window.addEventListener('popstate', sync)
    return () => window.removeEventListener('popstate', sync)
  }, [])

  const openCase = (item) => {
    setActive(item)
    if (window.location.pathname !== metaCasePath(item)) {
      window.history.pushState({ metaCase: item.id }, '', metaCasePath(item))
    }
  }

  const copyCardLink = (item) => {
    copyLink(metaCaseUrl(item)).then(() => {
      setCopiedId(item.id)
      setTimeout(() => setCopiedId((cur) => (cur === item.id ? null : cur)), 1500)
    })
  }

  return (
    <section className="section meta" id="meta-ads">
      <div className="container">
        <div className="section-head">
          <div>
            <span className="eyebrow">
              <span className="eyebrow__line" />
              Facebook &amp; Instagram ads
            </span>
            <h2 className="section-title">
              Meta Ads that turn spend into{' '}
              <span className="serif serif--gold">revenue.</span>
            </h2>
          </div>
          <p className="section-sub">
            Selected Facebook and Instagram ads case studies — full-funnel
            structure, creative testing and retargeting built around ROAS and
            cost per result.
          </p>
        </div>

        <div className="meta__grid">
          {orderedCases.map((item, i) => (
            <Reveal key={item.id} delay={i * 60} className="meta-card">
              <button
                type="button"
                className="meta-card__media"
                onClick={() => openCase(item)}
                aria-label={`Open ${item.client} case study`}
              >
                <img src={item.proof[0].src} alt="" loading="lazy" />
              </button>
              <div className="meta-card__body">
                <div className="meta-card__head">
                  <h3>{item.client}</h3>
                  <span>{item.industry}</span>
                </div>
                <p className="meta-card__tagline">{item.tagline}</p>
                <div className="meta-card__metrics">
                  {item.results.slice(0, 3).map((r) => (
                    <div key={r.label} className="meta-card__metric">
                      <strong>{r.value}</strong>
                      <small>{r.label}</small>
                    </div>
                  ))}
                </div>
                <div className="meta-card__actions">
                  <button
                    type="button"
                    className="meta-card__link"
                    onClick={() => openCase(item)}
                  >
                    View case study
                    <Icon name="arrow" size={16} />
                  </button>
                  <button
                    type="button"
                    className="meta-card__copy"
                    onClick={() => copyCardLink(item)}
                    title={`Copy ${item.client} link`}
                    aria-label={`Copy ${item.client} link`}
                  >
                    <Icon name={copiedId === item.id ? 'check' : 'link'} size={15} />
                    {copiedId === item.id ? 'Copied' : 'Copy link'}
                  </button>
                </div>
              </div>
            </Reveal>
          ))}
        </div>
      </div>

      {active && <MetaCaseModal item={active} onClose={closeCase} />}
    </section>
  )
}
