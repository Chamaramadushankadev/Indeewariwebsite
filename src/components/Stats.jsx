import { stats } from '../data/site.js'
import { Icon } from './Icons.jsx'
import { Reveal } from './Reveal.jsx'

export default function Stats() {
  return (
    <section className="section stats">
      <div className="container">
        <Reveal className="stats__panel">
          <div className="stats__copy">
            <span className="eyebrow eyebrow--dark">
              <span className="eyebrow__line" />
              By the numbers
            </span>
            <h2 className="stats__title">
              Built on strategy, craft &amp;{' '}
              <span className="serif">iteration.</span>
            </h2>
            <p>
              Every project is a partnership built around clear goals, fast
              feedback and content that gets better with each batch.
            </p>
            <a href="#contact" className="btn btn--dark">
              Work with me
              <Icon name="arrow" size={18} />
            </a>
          </div>

          <div className="stats__grid">
            {stats.map((stat) => (
              <div key={stat.label} className="stats__item">
                <span className="stats__value">{stat.value}</span>
                <span className="stats__label">{stat.label}</span>
              </div>
            ))}
          </div>

          <span className="stats__flag" aria-hidden="true">
            <svg viewBox="0 0 24 24" width="22" height="22" fill="none">
              <path d="M5 3v18" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
              <path
                d="M5 4h12l-2.4 3.5L17 11H5V4Z"
                fill="currentColor"
              />
            </svg>
          </span>
        </Reveal>
      </div>
    </section>
  )
}
