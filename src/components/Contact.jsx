import { profile } from '../data/portfolio'
import { copyToClipboard } from '../utils/clipboard'

export default function Contact({ onToast }) {
  return (
    <section id="contact" className="contact" data-reveal>
      <div className="shell">
        <div className="contact-banner">
          <div>
            <div className="kicker">05 · contact</div>
            <h2>Need a sharp defender on your security team?</h2>
            <p>
              Available for SOC Analyst, Blue Team Engineering, and security tooling roles.
              Fast response via email or LinkedIn.
            </p>
            <a className="contact-email-cta" href={`mailto:${profile.email}`}>
              {profile.email} →
            </a>
            <div className="contact-actions">
              <button
                type="button"
                className="btn btn-ghost"
                onClick={() =>
                  copyToClipboard(profile.email, `Copied ${profile.email}`, onToast)
                }
              >
                Copy email address
              </button>
              <a
                className="btn btn-ghost"
                href={profile.github}
                target="_blank"
                rel="noreferrer"
              >
                GitHub ↗
              </a>
              <a
                className="btn btn-ghost"
                href={profile.linkedin}
                target="_blank"
                rel="noreferrer"
              >
                LinkedIn ↗
              </a>
            </div>
          </div>

          <div className="contact-panel">
            <div className="contact-row">
              <span>Email</span>
              <a href={`mailto:${profile.email}`}>{profile.email}</a>
            </div>
            <div className="contact-row">
              <span>Domain</span>
              <a href={`https://${profile.domain}`} target="_blank" rel="noreferrer">
                {profile.domain} ↗
              </a>
            </div>
            <div className="contact-row">
              <span>Location</span>
              <span>{profile.location}</span>
            </div>
            <div className="contact-row">
              <span>GitHub</span>
              <a href={profile.github} target="_blank" rel="noreferrer">
                anmol-chhetri-G ↗
              </a>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
