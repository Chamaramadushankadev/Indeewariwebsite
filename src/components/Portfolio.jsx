import { useEffect, useMemo, useState } from 'react'
import { categories, clientCovers, videos } from '../data/videos.js'
import { Icon } from './Icons.jsx'
import { Reveal } from './Reveal.jsx'
import ClientModal from './ClientModal.jsx'
import VideoModal from './VideoModal.jsx'

const orientations = [
  { id: 'all', label: 'All' },
  { id: 'vertical', label: 'Vertical', icon: 'vertical' },
  { id: 'horizontal', label: 'Horizontal', icon: 'horizontal' },
]

const slugify = (value) =>
  value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '')

const readClientSlug = () => {
  if (typeof window === 'undefined') return null
  return new URLSearchParams(window.location.search).get('client')
}

const buildClientUrl = (slug) => {
  const url = new URL(window.location.href)
  url.searchParams.set('client', slug)
  return url
}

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

export default function Portfolio() {
  const [category, setCategory] = useState('All')
  const [orientation, setOrientation] = useState('all')
  const [activeClient, setActiveClient] = useState(null)
  const [activeVideo, setActiveVideo] = useState(null)
  const [copied, setCopied] = useState(null)

  const clients = useMemo(() => {
    const map = new Map()
    for (const video of videos) {
      if (!map.has(video.client)) {
        map.set(video.client, {
          name: video.client,
          slug: slugify(video.client),
          category: video.category,
          categories: video.categories || [video.category],
          videos: [],
        })
      }
      map.get(video.client).videos.push(video)
    }

    return [...map.values()].map((client) => ({
      ...client,
      cover: clientCovers[client.name],
    }))
  }, [])

  const visibleClients = useMemo(
    () =>
      clients
        .map((client) => ({
          ...client,
          videos: client.videos.filter(
            (v) => orientation === 'all' || v.orientation === orientation,
          ),
        }))
        .filter((client) => client.videos.length > 0)
        .filter(
          (client) =>
            category === 'All' || client.categories.includes(category),
        ),
    [clients, category, orientation],
  )

  const projectCount = visibleClients.reduce(
    (sum, c) => sum + c.videos.length,
    0,
  )

  const openClient = (client) => {
    setActiveClient(client)
    if (typeof window !== 'undefined') {
      window.history.pushState({ client: client.slug }, '', buildClientUrl(client.slug))
    }
  }

  const closeClient = () => {
    setActiveClient(null)
    if (typeof window !== 'undefined') {
      const url = new URL(window.location.href)
      url.searchParams.delete('client')
      window.history.pushState({}, '', url)
    }
  }

  const copyClientLink = async (client) => {
    try {
      await copyText(buildClientUrl(client.slug).toString())
      setCopied(client.slug)
      window.setTimeout(() => setCopied(null), 1800)
    } catch {
      setCopied(null)
    }
  }

  useEffect(() => {
    const slug = readClientSlug()
    if (!slug) return
    const client = clients.find((c) => c.slug === slug)
    if (client) setActiveClient(client)
  }, [clients])

  useEffect(() => {
    const onPop = () => {
      const slug = readClientSlug()
      if (!slug) {
        setActiveClient(null)
        return
      }
      const client = clients.find((c) => c.slug === slug)
      setActiveClient(client || null)
    }
    window.addEventListener('popstate', onPop)
    return () => window.removeEventListener('popstate', onPop)
  }, [clients])

  return (
    <section className="section portfolio" id="work">
      <div className="container">
        <div className="section-head">
          <div>
            <span className="eyebrow">
              <span className="eyebrow__line" />
              Selected work
            </span>
            <h2 className="section-title">
              Projects built for <span className="serif serif--gold">impact.</span>
            </h2>
          </div>
          <p className="section-sub">
            A mix of vertical and horizontal work across paid social, YouTube,
            AI and real estate. Pick a client to see the full collection.
          </p>
        </div>

        <div className="portfolio__controls">
          <div className="filter-row" role="tablist" aria-label="Filter by category">
            {categories.map((cat) => (
              <button
                key={cat}
                role="tab"
                aria-selected={category === cat}
                className={`pill ${category === cat ? 'is-active' : ''}`}
                onClick={() => setCategory(cat)}
              >
                {cat}
              </button>
            ))}
          </div>

          <div className="ratio-toggle" role="group" aria-label="Filter by format">
            {orientations.map((o) => (
              <button
                key={o.id}
                className={`ratio-toggle__btn ${
                  orientation === o.id ? 'is-active' : ''
                }`}
                onClick={() => setOrientation(o.id)}
                aria-pressed={orientation === o.id}
              >
                {o.icon && <Icon name={o.icon} size={16} />}
                {o.label}
              </button>
            ))}
          </div>
        </div>

        <div className="portfolio__meta">
          <span>
            Showing <strong>{visibleClients.length}</strong> client
            {visibleClients.length === 1 ? '' : 's'} ·{' '}
            <strong>{projectCount}</strong> project
            {projectCount === 1 ? '' : 's'}
          </span>
          <span className="portfolio__meta-hint">
            <Icon name="play" size={12} /> Click a client to open their videos
          </span>
        </div>

        {visibleClients.length === 0 ? (
          <div className="portfolio__empty">
            No projects in this filter yet — check back soon.
          </div>
        ) : (
          <div className="portfolio__grid" key={`${category}-${orientation}`}>
            {visibleClients.map((client, i) => {
              const coverVideo = client.videos[0]
              const coverImage = client.cover || coverVideo.poster
              const count = client.videos.length
              const isCopied = copied === client.slug
              return (
                <Reveal
                  key={client.name}
                  delay={Math.min(i * 55, 300)}
                  className="portfolio__item"
                >
                  <div className={`video-card is-${coverVideo.orientation}`}>
                    <span className="video-card__media">
                      <img
                        src={coverImage}
                        alt=""
                        loading="lazy"
                        className="video-card__img"
                      />
                      <span className="video-card__vignette" aria-hidden="true" />
                      <span className="video-card__badges">
                        <span className="video-card__cat">{client.category}</span>
                        <span className="video-card__ratio">
                          {count} video{count === 1 ? '' : 's'}
                        </span>
                      </span>
                      <span className="video-card__play" aria-hidden="true">
                        <Icon name="play" size={18} />
                      </span>
                      <button
                        className="video-card__open"
                        onClick={() => openClient(client)}
                        aria-label={`Open ${client.name} videos`}
                      />
                      <span className="video-card__body">
                        <span className="video-card__title">{client.name}</span>
                        <span className="video-card__client">
                          {count} project{count === 1 ? '' : 's'}
                        </span>
                      </span>
                      <button
                        className={`video-card__copy ${isCopied ? 'is-copied' : ''}`}
                        onClick={() => copyClientLink(client)}
                        aria-label={`Copy link to ${client.name}`}
                        title="Copy client link"
                      >
                        <Icon name={isCopied ? 'check' : 'link'} size={14} />
                        <span>{isCopied ? 'Copied' : 'Copy link'}</span>
                      </button>
                    </span>
                  </div>
                </Reveal>
              )
            })}
          </div>
        )}
      </div>

      {activeClient && (
        <ClientModal
          name={activeClient.name}
          videos={activeClient.videos}
          onClose={closeClient}
          onPlay={(video) => setActiveVideo(video)}
        />
      )}

      {activeVideo && (
        <VideoModal video={activeVideo} onClose={() => setActiveVideo(null)} />
      )}
    </section>
  )
}
