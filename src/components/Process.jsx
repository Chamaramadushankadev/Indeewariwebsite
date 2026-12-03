import { process } from '../data/site.js'
import { Icon } from './Icons.jsx'
import { Reveal } from './Reveal.jsx'

export default function Process() {
  return (
    <section className="section process">
      <div className="container">
        <div className="section-head section-head--center">
          <div>
            <span className="eyebrow eyebrow--center">
              <span className="eyebrow__line" />
              The process
              <span className="eyebrow__line" />
            </span>
            <h2 className="section-title">
              How we get you <span className="serif serif--gold">there.</span>
            </h2>
          </div>
          <p className="section-sub">
            A clear, collaborative workflow built around strategy, creative and
            iteration — so you always know what&apos;s next and why it matters.
          </p>
        </div>

        <div className="process__grid">
          {process.map((step, i) => (
            <Reveal
              key={step.step}
              delay={i * 80}
              className="process__step"
            >
              <span className="process__icon">
                <Icon name={step.icon} size={22} />
              </span>
              <span className="process__num">{step.step}</span>
              <h3>{step.title}</h3>
              <p>{step.description}</p>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  )
}
