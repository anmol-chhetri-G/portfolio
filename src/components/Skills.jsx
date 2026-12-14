import { useState } from 'react'
import { profile } from '../data/portfolio'

const SKILL_FILTERS = [
  { key: 'all', label: 'All' },
  { key: 'defensive', label: 'SIEM & Blue Team' },
  { key: 'systems', label: 'Telemetry & Code' },
  { key: 'network', label: 'Network Defense' },
]

function CertPlaque({ cert }) {
  return (
    <div className={`cert-plaque cert-plaque--${cert.theme || 'navy-gold'}`} aria-hidden="true">
      <div className="cert-plaque-ribbon">
        <span className="cert-plaque-issuer-tag">{cert.issuer}</span>
        <span className="cert-plaque-code">{cert.code}</span>
      </div>
      <div className="cert-plaque-main">
        <span className="cert-plaque-kicker">CERTIFICATE OF ACHIEVEMENT</span>
        <span className="cert-plaque-holder">{profile.name}</span>
        <strong className="cert-plaque-title">{cert.name}</strong>
        <span className="cert-plaque-id">ID: {cert.credentialId}</span>
      </div>
    </div>
  )
}

function CertCardInner({ cert }) {
  return (
    <>
      <div className="cert-preview-box">
        {cert.image ? (
          <div className="cert-real-frame">
            <img
              className="cert-real-img"
              src={cert.image}
              alt={`${cert.name} certificate issued by ${cert.issuer}`}
              loading="lazy"
            />
          </div>
        ) : (
          <CertPlaque cert={cert} />
        )}
        <span className="cert-corner-btn" aria-hidden="true">
          {cert.url ? '↗' : '✓'}
        </span>
      </div>

      <div className="cert-body">
        <span className="cert-issuer">{cert.issuer}</span>
        <div className="cert-title">{cert.name}</div>
        <div className="cert-meta-foot">
          <span>{cert.date}</span>
          <span className="cert-foot-arrow" aria-hidden="true">
            {cert.url ? '↗' : '•'}
          </span>
        </div>
      </div>
    </>
  )
}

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
              {cert.url ? (
                <a
                  className="cert-card-link"
                  href={cert.url}
                  target="_blank"
                  rel="noreferrer"
                  aria-label={`Verify ${cert.name} from ${cert.issuer}`}
                >
                  <CertCardInner cert={cert} />
                </a>
              ) : (
                <div className="cert-card-link cert-card-link--static">
                  <CertCardInner cert={cert} />
                </div>
              )}
            </li>
          ))}
        </ul>
      </div>
    </section>
  )
}
