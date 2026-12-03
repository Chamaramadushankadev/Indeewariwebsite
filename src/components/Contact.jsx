import { useEffect } from 'react'
import { profile } from '../data/site.js'
import { Icon, socialIcon } from './Icons.jsx'
import { Reveal } from './Reveal.jsx'

const FORM_ID = 'nexapro-form-6b10442c01f243e0109df178'
const FORM_SCRIPT =
  'https://api.nexapro.space/api/crm/forms/6b10442c01f243e0109df178/embed.js?v=1796228202010'

export default function Contact() {
  useEffect(() => {
    if (document.getElementById('nexapro-form-script')) return
    const existing = document.getElementById(FORM_ID)
    if (!existing) return

    const script = document.createElement('script')
    script.id = 'nexapro-form-script'
    script.src = FORM_SCRIPT
    script.async = true
    document.body.appendChild(script)
  }, [])

  return (
    <>
      <div className="work-band" aria-hidden="true">
        <div className="work-band__track">
          {Array.from({ length: 8 }).map((_, i) => (
            <span key={i} className="work-band__item">
              Let&apos;s work together
              <span className="work-band__star">✦</span>
            </span>
          ))}
        </div>
      </div>

      <section className="section contact" id="contact">
        <div className="container contact__inner">
          <div className="contact__copy">
            <span className="eyebrow">
              <span className="eyebrow__line" />
              Get in touch
            </span>
            <h2 className="contact__title">
              It&apos;s time to talk about your{' '}
              <span className="serif serif--gold">project.</span>
            </h2>
            <p className="contact__lead">
              Tell me what you&apos;re building and the result you need. I&apos;ll
              reply within one business day with an honest take on the right
              content strategy — and whether I&apos;m the right fit.
            </p>

            <div className="contact__details">
              <a className="contact__detail" href={`mailto:${profile.email}`}>
                <span className="contact__detail-icon">
                  <Icon name="mail" size={18} />
                </span>
                <span>
                  <small>Email</small>
                  {profile.email}
                </span>
              </a>
              <a
                className="contact__detail"
                href={`tel:${profile.phone.replace(/\s/g, '')}`}
              >
                <span className="contact__detail-icon">
                  <Icon name="phone" size={18} />
                </span>
                <span>
                  <small>Phone</small>
                  {profile.phone}
                </span>
              </a>
              <span className="contact__detail">
                <span className="contact__detail-icon">
                  <Icon name="pin" size={18} />
                </span>
                <span>
                  <small>Location</small>
                  {profile.location}
                </span>
              </span>
            </div>

            <div className="contact__socials">
              {Object.entries(profile.socials).map(([key, href]) => (
                <a
                  key={key}
                  href={href}
                  target="_blank"
                  rel="noreferrer"
                  aria-label={key}
                  className="social-btn"
                >
                  <Icon name={socialIcon[key]} size={18} />
                </a>
              ))}
            </div>
          </div>

          <Reveal className="contact__form-embed">
            <div id={FORM_ID} />
          </Reveal>
        </div>
      </section>
    </>
  )
}
