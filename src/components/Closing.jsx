import { profile } from '../data/site.js'
import { Icon } from './Icons.jsx'
import { Reveal } from './Reveal.jsx'

export default function Closing() {
  return (
    <>
      <div className="work-band" aria-hidden="true">
        <div className="work-band__track">
          {Array.from({ length: 8 }).map((_, i) => (
            <span key={i} className="work-band__item">
              Portfolio
              <span className="work-band__star">✦</span>
            </span>
          ))}
        </div>
      </div>

      <section className="section closing" id="closing">
        <div className="container closing__inner">
          <Reveal className="closing__panel">
            <span className="eyebrow eyebrow--center">
              <span className="eyebrow__line" />
              Thanks for watching
              <span className="eyebrow__line" />
            </span>
            <h2 className="closing__title">
              A curated collection of the <span className="serif serif--gold">work.</span>
            </h2>
            <p className="closing__lead">
              Every reel, ad and film in this portfolio was crafted to turn
              attention into measurable growth. Explore the projects, or dive
              into the showreel for the full picture.
            </p>

            <div className="closing__actions">
              <a href="#work" className="btn">
                Explore the work
                <Icon name="arrow" size={18} />
              </a>
              <a href="#reel" className="btn btn--ghost">
                Watch the showreel
              </a>
            </div>

            <div className="closing__meta">
              <span className="closing__meta-item">
                <Icon name="pin" size={17} />
                {profile.location}
              </span>
              <span className="closing__meta-item">
                <span className="status-dot" />
                {profile.availability}
              </span>
            </div>
          </Reveal>
        </div>
      </section>
    </>
  )
}
