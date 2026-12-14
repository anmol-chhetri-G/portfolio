import { useEffect } from 'react'
import { Link, useParams } from 'react-router-dom'
import { profile } from '../data/portfolio'
import { copyToClipboard } from '../utils/clipboard'

const DEFAULT_TITLE = 'Anmol Singh Chhetri — Blue Team Security Analyst'

export default function ProjectDetail({ onToast }) {
  const { slug } = useParams()
  const project = profile.projects.find((item) => item.slug === slug)

  useEffect(() => {
    document.title = project
      ? `${project.title} | Anmol Singh Chhetri`
      : 'Project not found | Anmol Singh Chhetri'
    return () => {
      document.title = DEFAULT_TITLE
    }
  }, [project])

  if (!project) {
    return (
      <main className="shell detail">
        <div className="kicker">project</div>
        <h1>Project not found</h1>
        <p className="detail-body">
          No project matches <code>{slug}</code>.
        </p>
        <div className="cta-row">
          <Link className="btn btn-primary" to="/">
            Back home
          </Link>
        </div>
      </main>
    )
  }

  return (
    <main className="shell detail">
      <Link className="more" to="/#work">
        ← all work
      </Link>

      <div className="kicker">case study</div>
      <h1>{project.title}</h1>

      <div className="detail-meta-row">
        {project.metric && <span className="project-metric">{project.metric}</span>}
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

      <p className="detail-body">{project.description}</p>

      <div className="case-grid">
        {project.architecture?.length > 0 && (
          <section className="card case-panel" aria-label="System architecture">
            <h2>Architecture Pipeline</h2>
            <div className="arch-flow">
              {project.architecture.map((node) => (
                <div className="arch-step" key={node.step}>
                  <strong>{node.step}</strong>
                  <span>{node.detail}</span>
                </div>
              ))}
            </div>
          </section>
        )}

        {project.results?.length > 0 && (
          <section className="card case-panel" aria-label="Measured results">
            <h2>Measured Results</h2>
            <ul className="results-list">
              {project.results.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
          </section>
        )}
      </div>

      {project.snippet && (
        <div className="code-panel">
          <div className="code-head">
            <span>{project.snippetTitle}</span>
            <button
              type="button"
              className="console-btn"
              onClick={() =>
                copyToClipboard(project.snippet, 'Snippet copied to clipboard', onToast)
              }
            >
              copy snippet
            </button>
          </div>
          <pre>
            <code>{project.snippet}</code>
          </pre>
        </div>
      )}

      {project.repo && (
        <div className="cta-row">
          <a
            className="btn btn-primary"
            href={project.repo}
            target="_blank"
            rel="noreferrer"
          >
            Source code ↗
          </a>
          <Link className="btn btn-ghost" to="/#work">
            All projects
          </Link>
        </div>
      )}
    </main>
  )
}
