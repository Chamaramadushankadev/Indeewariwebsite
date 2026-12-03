import { useMemo, useState } from 'react'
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

export default function Portfolio() {
  const [category, setCategory] = useState('All')
  const [orientation, setOrientation] = useState('all')
  const [activeClient, setActiveClient] = useState(null)
  const [activeVideo, setActiveVideo] = useState(null)

  const clients = useMemo(() => {
    const map = new Map()
    for (const video of videos) {
      if (!map.has(video.client)) {
        map.set(video.client, {
          name: video.client,
          category: video.category,
          categories: video.categories || [video.category],
          videos: [],
        })
      }
      map.get(video.client).videos.push(video)
    }

    return [...map.values()]
      .map((client) => ({
        ...client,
        cover: clientCovers[client.name],
        videos: client.videos.filter(
          (v) => orientation === 'all' || v.orientation === orientation,
        ),
      }))
      .filter((client) => client.videos.length > 0)
      .filter((client) => category === 'All' || client.categories.includes(category))
  }, [category, orientation])

  const projectCount = clients.reduce((sum, c) => sum + c.videos.length, 0)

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
            A mix of vertical and horizontal edits across ads, YouTube, social,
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
            Showing <strong>{clients.length}</strong> client
            {clients.length === 1 ? '' : 's'} ·{' '}
            <strong>{projectCount}</strong> project
            {projectCount === 1 ? '' : 's'}
          </span>
          <span className="portfolio__meta-hint">
            <Icon name="play" size={12} /> Click a client to open their videos
          </span>
        </div>

        {clients.length === 0 ? (
          <div className="portfolio__empty">
            No projects in this filter yet — check back soon.
          </div>
        ) : (
          <div className="portfolio__grid" key={`${category}-${orientation}`}>
            {clients.map((client, i) => {
              const coverVideo = client.videos[0]
              const coverImage = client.cover || coverVideo.poster
              const count = client.videos.length
              return (
                <Reveal
                  key={client.name}
                  delay={Math.min(i * 55, 300)}
                  className="portfolio__item"
                >
                  <button
                    className={`video-card is-${coverVideo.orientation}`}
                    onClick={() => setActiveClient(client)}
                    aria-label={`Open ${client.name} videos`}
                  >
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
                      <span className="video-card__body">
                        <span className="video-card__title">{client.name}</span>
                        <span className="video-card__client">
                          {count} project{count === 1 ? '' : 's'}
                        </span>
                      </span>
                    </span>
                  </button>
                </Reveal>
              )
            })}
          </div>
        )}
      </div>

      {activeClient && (
        <ClientModal
          name={activeClient.name}
          videos={activeClient.videos.map((video, i) =>
            i === 0 && activeClient.cover
              ? { ...video, poster: activeClient.cover }
              : video,
          )}
          onClose={() => setActiveClient(null)}
          onPlay={(video) => setActiveVideo(video)}
        />
      )}

      {activeVideo && (
        <VideoModal video={activeVideo} onClose={() => setActiveVideo(null)} />
      )}
    </section>
  )
}
