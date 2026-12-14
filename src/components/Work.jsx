import { useState } from 'react'
import { Link } from 'react-router-dom'
import { profile } from '../data/portfolio'

const FILTERS = [
  { key: 'all', label: 'All' },
  { key: 'network', label: 'Network IDS' },
  { key: 'systems', label: 'Host Telemetry' },
  { key: 'crypto', label: 'Crypto & Hygiene' },
]

export default function Work() {
  const [filter, setFilter] = useState('all')

  const projects =
    filter === 'all'
      ? profile.projects
      : profile.projects.filter((project) => project.category === filter)

  return (
    <section id="work" data-reveal>
      <div className="shell">
        <div className="kicker">03 · work</div>
        <div className="section-head-row">
          <h2>Defensive tooling &amp; telemetry built from scratch.</h2>
          <div className="filter-row" role="group" aria-label="Filter projects">
            {FILTERS.map((item) => (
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

        <div className="projects-grid">
          {projects.map((project) => {
            const index = profile.projects.findIndex((p) => p.slug === project.slug)
            return (
              <article className="card project" key={project.slug}>
                <div>
                  <div className="project-top">
                    <div className="num">{String(index + 1).padStart(2, '0')}</div>
                    {project.metric && (
                      <span className="project-metric">{project.metric}</span>
                    )}
                  </div>
                  <h3>
                    <Link to={`/projects/${project.slug}`}>{project.title}</Link>
                  </h3>
                  <p>{project.blurb}</p>
                  <div className="tags">
                    {project.tags.map((tag) => (
                      <span
                        className={`tag${tag.toLowerCase().includes('offensive') ? ' tag--alert' : ''}`}
                        key={tag}
                      >
                        {tag}
                      </span>
                    ))}
                  </div>
                </div>

                <div className="project-foot">
                  <Link className="more" to={`/projects/${project.slug}`}>
                    case study →
                  </Link>
                  {project.repo && (
                    <a
                      className="ext-link"
                      href={project.repo}
                      target="_blank"
                      rel="noreferrer"
                    >
                      GitHub ↗
                    </a>
                  )}
                </div>
              </article>
            )
          })}
        </div>

        <h3 className="subhead">Tinkering</h3>
        <ul className="tinker-list">
          {profile.tinkering.map((item) => (
            <li className="card" key={item.title}>
              <a href={item.repo} target="_blank" rel="noreferrer">
                {item.title} ↗
              </a>
              <span>{item.note}</span>
            </li>
          ))}
        </ul>
      </div>
    </section>
  )
}
