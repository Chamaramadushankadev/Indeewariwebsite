import { testimonials } from '../data/site.js'
import { Icon } from './Icons.jsx'
import { Reveal } from './Reveal.jsx'

export default function Testimonials() {
  return (
    <section className="section testimonials">
      <div className="container">
        <div className="section-head">
          <div>
            <span className="eyebrow">
              <span className="eyebrow__line" />
              Kind words
            </span>
            <h2 className="section-title">
              Clients who came back for <span className="serif serif--gold">more.</span>
            </h2>
          </div>
          <p className="section-sub">
            Long-term partnerships, not one-off edits. Here&apos;s what a few
            collaborators had to say about the strategy and the craft.
          </p>
        </div>

        <div className="testimonials__grid">
          {testimonials.map((t, i) => (
            <Reveal
              key={t.name}
              delay={i * 80}
              className="testimonial"
            >
              <span className="testimonial__quote-mark" aria-hidden="true">
                <Icon name="quote" size={30} />
              </span>
              <div className="testimonial__stars" aria-label="5 out of 5 stars">
                {Array.from({ length: 5 }).map((_, s) => (
                  <Icon key={s} name="star" size={14} />
                ))}
              </div>
              <p className="testimonial__text">{t.quote}</p>
              <div className="testimonial__person">
                <span className="testimonial__avatar">{t.initials}</span>
                <span>
                  <strong>{t.name}</strong>
                  <small>{t.role}</small>
                </span>
              </div>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  )
}
