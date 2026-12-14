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
                {job.points.map((point) => (
                  <li key={point}>{point}</li>
                ))}
              </ul>
            </article>
          ))}
        </div>
      </div>
    </section>
  )
}
