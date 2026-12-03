import { navLinks, profile } from '../data/site.js'
import { Icon, socialIcon } from './Icons.jsx'

export default function Footer() {
  const year = new Date().getFullYear()

  return (
    <footer className="footer">
      <div className="container">
        <div className="footer__top">
          <a href="#top" className="footer__wordmark" aria-label="Back to top">
            Indeewari<span>.</span>
          </a>
          <a href="#top" className="footer__top-btn">
            Back to top
            <span className="footer__top-icon">
              <Icon name="arrowDown" size={16} />
            </span>
          </a>
        </div>

        <div className="footer__mid">
          <p className="footer__tagline">
            Video editor &amp; social media strategist crafting content that stops
            the scroll and drives growth.
          </p>

          <nav className="footer__nav" aria-label="Footer">
            {navLinks.map((link) => (
              <a key={link.href} href={link.href}>
                {link.label}
              </a>
            ))}
            <a href={`mailto:${profile.email}`}>Email</a>
          </nav>

          <div className="footer__socials">
            {Object.entries(profile.socials).map(([key, href]) => (
              <a
                key={key}
                href={href}
                target="_blank"
                rel="noreferrer"
                aria-label={key}
                className="social-btn social-btn--sm"
              >
                <Icon name={socialIcon[key]} size={16} />
              </a>
            ))}
          </div>
        </div>

        <div className="footer__bottom">
          <span>
            © {year} {profile.name}. All rights reserved.
          </span>
          <span>
            Designed &amp; built with care · {profile.location}
          </span>
        </div>
      </div>
    </footer>
  )
}
