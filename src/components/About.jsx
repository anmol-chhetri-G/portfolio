import { profile } from '../data/portfolio'

export default function About() {
  return (
    <section id="about" data-reveal>
      <div className="shell">
        <div className="kicker">01 · about</div>
        <h2>Blue team core, red team curiosity.</h2>

        <div className="about-grid">
          <div>
            <p>{profile.summary}</p>
            <p>{profile.aboutExtra}</p>
          </div>
          <div className="meta">
            {profile.education.map((entry) => (
              <div key={entry.title}>
                <span>Education</span>
                {entry.title}
                <br />
                {entry.place} · {entry.period}
              </div>
            ))}
            <div>
              <span>Location</span>
              {profile.location}
            </div>
          </div>
        </div>

        <div className="method-grid">
          {profile.methodology.map((item) => (
            <article className="card method-card" key={item.num}>
              <div className="method-top">
                <span className="method-badge">{item.badge}</span>
                <span className="method-num">{item.num}</span>
              </div>
              <h3>{item.title}</h3>
              <p>{item.body}</p>
              <div className="tags">
                {item.tags.map((tag) => (
                  <span className="tag" key={tag}>
                    {tag}
                  </span>
                ))}
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  )
}
