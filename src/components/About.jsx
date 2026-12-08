import { useState } from 'react'
import {
  capabilities,
  experience,
  profile,
  tools,
} from '../data/site.js'
import { Icon } from './Icons.jsx'
import { Reveal } from './Reveal.jsx'

export default function About() {
  const [imgOk, setImgOk] = useState(true)

  
  return (
    <section className="section about" id="about">
      <div className="container">
        <div className="section-head">
          <div>
            <span className="eyebrow">
              <span className="eyebrow__line" />
              About me
            </span>
            <h2 className="section-title">
              The strategist behind the <span className="serif serif--gold">cuts.</span>
            </h2>
          </div>
          <p className="section-sub">
            I&apos;m {profile.firstName}, a video editor and social media
            strategist based in {profile.location}. I help brands and creators
            turn social video into a repeatable growth channel — not a one-off
            content sprint.
          </p>
        </div>

        <div className="about__grid">
          <Reveal className="about__portrait">
            <div className="about__portrait-frame">
              {imgOk ? (
                <img
                  src="/profile.jpg"
                  alt={profile.name}
                  onError={() => setImgOk(false)}
                />
              ) : (
                <div className="about__monogram" aria-hidden="true">
                  <span className="about__monogram-cm">CM</span>
                  <span className="about__monogram-role">
                    Video Editor
                    <br />
                    &amp; Social Media Strategist
                  </span>
                </div>
              )}
            </div>
            <div className="about__portrait-foot">
              <span className="status-dot" />
              Based in {profile.location}
            </div>
          </Reveal>

          <div className="about__content">
            <Reveal className="about__lede">
              <p>
                Over the last five years I&apos;ve edited thousands of videos for
                e-commerce brands, coaches, YouTubers and real estate teams. My
                focus is pairing strong storytelling with the hooks, structure
                and testing that make social content perform.
              </p>
              <blockquote className="about__quote">
                “Great social video isn&apos;t luck. It&apos;s a clear hook, a
                reason to keep watching, and a strategy behind every cut.”
              </blockquote>
            </Reveal>

            <div className="about__cols">
              <Reveal className="about__block" delay={80}>
                <h4 className="about__block-title">Experience</h4>
                <ul className="timeline">
                  {experience.map((item) => (
                    <li key={item.role} className="timeline__item">
                      <span className="timeline__period">{item.period}</span>
                      <strong>{item.role}</strong>
                      <span className="timeline__company">{item.company}</span>
                    </li>
                  ))}
                </ul>
              </Reveal>

              <Reveal className="about__block" delay={140}>
                <h4 className="about__block-title">What I bring</h4>
                <ul className="checklist">
                  {capabilities.map((item) => (
                    <li key={item}>
                      <span className="checklist__mark">
                        <Icon name="check" size={14} />
                      </span>
                      {item}
                    </li>
                  ))}
                </ul>
              </Reveal>
            </div>
          </div>
        </div>

        <Reveal className="tools card" delay={60}>
          <div className="tools__head">
            <h4 className="about__block-title">Tools I use</h4>
            <span className="tools__note">Daily drivers</span>
          </div>
          <div className="tools__grid">
            {tools.map((tool) => (
              <div key={tool.name} className="tool">
                <span
                  className="tool__mark"
                  style={{ color: tool.color, borderColor: `${tool.color}44` }}
                >
                  {tool.short}
                </span>
                <span className="tool__name">{tool.name}</span>
              </div>
            ))}
          </div>
        </Reveal>
      </div>
    </section>
  )
}
