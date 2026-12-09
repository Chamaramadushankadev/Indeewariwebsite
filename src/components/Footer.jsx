import { navLinks, profile } from '../data/site.js'
import { Icon } from './Icons.jsx'

export default function Footer() {
  const year = new Date().getFullYear()

  return (
    <footer className="footer">
      <div className="container">
        <div className="footer__top">
          <a href="#top" className="footer__wordmark" aria-label="Back to top">
            Chamara<span>.</span>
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
            Social media marketer, Meta ads specialist and video editor crafting
            content that stops the scroll and drives growth.
          </p>

          <nav className="footer__nav" aria-label="Footer">
            {navLinks.map((link) => (
              <a key={link.href} href={link.href}>
                {link.label}
              </a>
            ))}
          </nav>

          <span className="footer__availability">
            <span className="status-dot" />
            {profile.availability}
          </span>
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
