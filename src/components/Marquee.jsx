import { platforms } from '../data/site.js'

export default function Marquee() {
  const items = [...platforms, ...platforms]
  return (
    <div className="marquee" aria-label="Platforms and tools I work with">
      <div className="marquee__track">
        {items.map((item, i) => (
          <span key={`${item}-${i}`} className="marquee__item">
            {item}
            <span className="marquee__star" aria-hidden="true">
              ✦
            </span>
          </span>
        ))}
      </div>
    </div>
  )
}
