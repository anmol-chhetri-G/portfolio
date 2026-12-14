import { profile } from '../data/portfolio'

export default function Experience() {
  return (
    <section id="experience" className="tint" data-reveal>
      <div className="shell">
        <div className="kicker">02 · experience</div>
        <h2>Doing the work, not just studying it.</h2>

        <div className="timeline">
          {profile.experience.map((job) => (
            <article className="card job" key={job.role + job.org}>
              <span
                className={`timeline-node${job.current ? ' current' : ''}`}
                aria-hidden="true"
              />
              <div className="job-head">
                <h3>{job.role}</h3>
                <span className="job-period">{job.period}</span>
              </div>
              <p className="job-org">
                {job.org} · {job.type} · {job.location}
              </p>
              <ul>
                {job.points.map((point) =>
                  typeof point === 'string' ? (
                    <li key={point}>{point}</li>
                  ) : (
                    <li key={point.lead}>
                      <strong>{point.lead}:</strong> {point.text}
                    </li>
                  ),
                )}
              </ul>
              {job.tags?.length > 0 && (
                <div className="tags job-tags">
                  {job.tags.map((tag) => (
                    <span className="tag" key={tag}>
                      {tag}
                    </span>
                  ))}
                </div>
              )}
            </article>
          ))}
        </div>
      </div>
    </section>
  )
}
