import { useState } from 'react'
import { profile } from '../data/portfolio'

const SKILL_FILTERS = [
  { key: 'all', label: 'All' },
  { key: 'defensive', label: 'SIEM & Blue Team' },
  { key: 'systems', label: 'Telemetry & Code' },
  { key: 'network', label: 'Network Defense' },
]

export default function Skills() {
  const [filter, setFilter] = useState('all')

  const groups =
    filter === 'all'
      ? profile.skills
      : profile.skills.filter((group) => group.category === filter)

  return (
    <section id="skills" className="tint" data-reveal>
      <div className="shell">
        <div className="kicker">04 · skills &amp; certs</div>
        <div className="section-head-row">
          <h2>Tools of the trade.</h2>
          <div className="filter-row" role="group" aria-label="Filter skills">
            {SKILL_FILTERS.map((item) => (
              <button
                key={item.key}
                type="button"
                className="filter-btn"
                aria-pressed={filter === item.key}
                onClick={() => setFilter(item.key)}
              >
                {item.label}
              </button>
            ))}
          </div>
        </div>

        <div className="skills-grid">
          {groups.map((group) => (
            <div className="card skill-card" key={group.label}>
              <h3>{group.label}</h3>
              <div className="tags">
                {group.items.map((item) => (
                  <span className="tag" key={item}>
                    {item}
                  </span>
                ))}
              </div>
            </div>
          ))}
        </div>

        <h3 className="subhead">Certifications &amp; Achievements</h3>
        <ul className="cert-list">
          {profile.certs.map((cert) => (
            <li className="cert-card" key={cert.name}>
              <div>
                <div className="cert-top">
                  <span className="cert-code">{cert.code}</span>
                  {cert.url && (
                    <a
                      className="cert-verify"
                      href={cert.url}
                      target="_blank"
                      rel="noreferrer"
                    >
                      verify ↗
                    </a>
                  )}
                </div>
                <div className="cert-title">{cert.name}</div>
                {cert.tags?.length > 0 && (
                  <div className="tags cert-tags">
                    {cert.tags.map((tag) => (
                      <span className="tag" key={tag}>
                        {tag}
                      </span>
                    ))}
                  </div>
                )}
              </div>
              {cert.issuer && <span className="cert-issuer">{cert.issuer}</span>}
            </li>
          ))}
        </ul>
      </div>
    </section>
  )
}
