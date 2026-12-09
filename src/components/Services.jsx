import { services } from '../data/site.js'
import { Icon } from './Icons.jsx'
import { Reveal } from './Reveal.jsx'

export default function Services() {
  return (
    <section className="section services" id="services">
      <div className="container">
        <div className="section-head">
          <div>
            <span className="eyebrow">
              <span className="eyebrow__line" />
              What I do
            </span>
            <h2 className="section-title">
              Content built to <span className="serif serif--gold">perform.</span>
            </h2>
          </div>
          <p className="section-sub">
            From social media marketing and Meta ads to scroll-stopping video
            editing — every asset is planned around attention, trust and the
            action you want people to take.
          </p>
        </div>

        <div className="services__grid">
          {services.map((service, i) => (
            <Reveal
              key={service.id}
              delay={i * 70}
              className={`service-card ${service.featured ? 'is-featured' : ''}`}
            >
              <div className="service-card__top">
                <span className="service-card__icon">
                  <Icon name={service.icon} size={24} />
                </span>
                <span className="service-card__number">{service.number}</span>
              </div>
              <h3 className="service-card__title">{service.title}</h3>
              <p className="service-card__desc">{service.description}</p>
              <div className="service-card__tags">
                {service.tags.map((tag) => (
                  <span key={tag} className="tag">
                    {tag}
                  </span>
                ))}
              </div>
              <a href="#work" className="service-card__link">
                See related work
                <Icon name="arrow" size={16} />
              </a>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  )
}
