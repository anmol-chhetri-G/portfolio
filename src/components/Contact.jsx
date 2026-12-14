import { profile } from '../data/portfolio'
import { copyToClipboard } from '../utils/clipboard'

export default function Contact({ onToast }) {
  return (
    <section id="contact" className="contact" data-reveal>
      <div className="shell">
        <div className="contact-banner">
          <div>
            <div className="kicker">05 · contact</div>
            <h2>Built for threat detection and SOC operations.</h2>
            <p>
              Hands-on with Splunk, Elastic, and Wazuh triage, incident investigation, and
              custom detection tooling in Python, C, and Rust. Connect directly below.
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
              <span>GitHub</span>
              <a href={profile.github} target="_blank" rel="noreferrer">
                anmol-chhetri-G ↗
              </a>
            </div>
            <div className="contact-row">
              <span>LinkedIn</span>
              <a href={profile.linkedin} target="_blank" rel="noreferrer">
                Anmol Chhetri ↗
              </a>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
