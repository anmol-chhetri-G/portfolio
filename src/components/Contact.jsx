import { useState } from 'react'
import { profile } from '../data/portfolio'
import { copyToClipboard } from '../utils/clipboard'

function MailComposeIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" aria-hidden="true">
      <rect x="3" y="5" width="18" height="14" rx="2.5" />
      <path strokeLinecap="round" strokeLinejoin="round" d="m4 7 8 6 8-6" />
    </svg>
  )
}

function CopyIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" aria-hidden="true">
      <rect x="9" y="9" width="11" height="11" rx="2" />
      <path strokeLinecap="round" strokeLinejoin="round" d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1" />
    </svg>
  )
}

function GitHubIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <path d="M12 .5C5.65.5.5 5.65.5 12c0 5.08 3.29 9.39 7.86 10.91.58.11.79-.25.79-.55 0-.27-.01-1.17-.02-2.12-3.2.69-3.88-1.36-3.88-1.36-.52-1.33-1.28-1.69-1.28-1.69-1.05-.72.08-.7.08-.7 1.16.08 1.77 1.19 1.77 1.19 1.03 1.77 2.71 1.26 3.37.96.1-.75.4-1.26.73-1.55-2.55-.29-5.24-1.28-5.24-5.68 0-1.25.45-2.28 1.19-3.08-.12-.29-.52-1.46.11-3.05 0 0 .97-.31 3.17 1.18a11 11 0 0 1 5.78 0c2.2-1.49 3.17-1.18 3.17-1.18.63 1.59.23 2.76.11 3.05.74.8 1.19 1.83 1.19 3.08 0 4.41-2.69 5.39-5.26 5.67.42.36.79 1.06.79 2.14 0 1.55-.01 2.8-.01 3.18 0 .31.21.67.8.55A11.5 11.5 0 0 0 23.5 12C23.5 5.65 18.35.5 12 .5Z" />
    </svg>
  )
}

function LinkedInIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <path d="M19 3a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h14m-.5 15.5v-5.3a3.26 3.26 0 0 0-3.26-3.26c-.85 0-1.84.52-2.28 1.3v-1.11h-2.79v8.37h2.79v-4.93c0-.77.62-1.4 1.39-1.4a1.4 1.4 0 0 1 1.4 1.4v4.93h2.75M6.88 8.56a1.68 1.68 0 0 0 1.68-1.68c0-.93-.75-1.69-1.68-1.69a1.69 1.69 0 0 0-1.69 1.69c0 .93.76 1.68 1.69 1.68m1.39 9.94v-8.37H5.5v8.37h2.77z" />
    </svg>
  )
}

const INITIAL_FORM = {
  name: '',
  email: '',
  message: '',
  website: '',
}

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/

export default function Contact({ onToast }) {
  const [form, setForm] = useState(INITIAL_FORM)
  const [status, setStatus] = useState('idle')
  const [feedback, setFeedback] = useState('')
  const [needsFallback, setNeedsFallback] = useState(false)

  const gmailHref = `https://mail.google.com/mail/?view=cm&fs=1&to=${encodeURIComponent(profile.email)}`
  const gmailWithBodyHref = `${gmailHref}&su=${encodeURIComponent(
    form.name.trim() ? `Portfolio inquiry from ${form.name.trim()}` : 'Portfolio inquiry',
  )}&body=${encodeURIComponent(
    [form.message.trim(), form.email.trim() ? `\nReply to: ${form.email.trim()}` : '']
      .filter(Boolean)
      .join('\n'),
  )}`

  const onFieldChange = (e) => {
    const { name, value } = e.target
    setForm((prev) => ({ ...prev, [name]: value }))
    if (status === 'error' || status === 'success') {
      setStatus('idle')
      setFeedback('')
      setNeedsFallback(false)
    }
  }

  const handleSubmit = async (e) => {
    e.preventDefault()

    const name = form.name.trim()
    const email = form.email.trim()
    const message = form.message.trim()

    if (name.length < 2 || name.length > 80) {
      setStatus('error')
      setFeedback('Please enter your name (2–80 characters).')
      return
    }
    if (!EMAIL_RE.test(email) || email.length > 160) {
      setStatus('error')
      setFeedback('Please enter a valid email address.')
      return
    }
    if (message.length < 10 || message.length > 3000) {
      setStatus('error')
      setFeedback('Please enter a message (10–3000 characters).')
      return
    }

    setStatus('sending')
    setFeedback('')
    setNeedsFallback(false)

    try {
      const response = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name,
          email,
          message,
          website: form.website,
        }),
      })

      const data = await response.json().catch(() => ({}))
      if (!response.ok || !data.ok) {
        setStatus('error')
        setFeedback(data.error || 'Could not send message right now.')
        setNeedsFallback(data.code === 'MAILER_UNCONFIGURED' || response.status >= 500)
        return
      }

      setStatus('success')
      setFeedback(`Message delivered. Replies will go to ${email}.`)
      setForm(INITIAL_FORM)
      onToast?.('Message sent')
    } catch {
      setStatus('error')
      setFeedback('Network error while sending. Try Gmail or Copy email.')
      setNeedsFallback(true)
    }
  }

  return (
    <section id="contact" className="contact" data-reveal>
      <div className="shell">
        <div className="contact-banner">
          <div className="contact-intro">
            <div className="kicker">05 · contact</div>
            <h2>Built for threat detection and SOC operations.</h2>
            <p>
              Looking to collaborate or hire for SOC and defensive security roles? Send a message
              directly or connect via the icons below.
            </p>

            <div className="contact-icons" role="group" aria-label="Direct contact links">
              <button
                type="button"
                className="contact-icon-btn"
                aria-label={`Copy ${profile.email}`}
                title={`Copy ${profile.email}`}
                onClick={() =>
                  copyToClipboard(profile.email, `Copied ${profile.email}`, onToast)
                }
              >
                <CopyIcon />
              </button>
              <a
                className="contact-icon-btn"
                href={gmailHref}
                target="_blank"
                rel="noreferrer"
                aria-label="Open Gmail compose"
                title="Compose in Gmail"
              >
                <MailComposeIcon />
              </a>
              <a
                className="contact-icon-btn"
                href={profile.github}
                target="_blank"
                rel="noreferrer"
                aria-label="GitHub profile"
                title="GitHub"
              >
                <GitHubIcon />
              </a>
              <a
                className="contact-icon-btn"
                href={profile.linkedin}
                target="_blank"
                rel="noreferrer"
                aria-label="LinkedIn profile"
                title="LinkedIn"
              >
                <LinkedInIcon />
              </a>
            </div>
          </div>

          <div className="contact-panel">
            <form className="contact-form" onSubmit={handleSubmit} noValidate>
              <div className="contact-form-row">
                <label className="contact-field">
                  <span>Name</span>
                  <input
                    id="contact-name"
                    name="name"
                    type="text"
                    autoComplete="name"
                    maxLength={80}
                    placeholder="Your name"
                    value={form.name}
                    onChange={onFieldChange}
                    required
                  />
                </label>

                <label className="contact-field">
                  <span>Email</span>
                  <input
                    id="contact-email"
                    name="email"
                    type="email"
                    autoComplete="email"
                    maxLength={160}
                    placeholder="you@domain.com"
                    value={form.email}
                    onChange={onFieldChange}
                    required
                  />
                </label>
              </div>

              <label className="contact-field">
                <span>Message</span>
                <textarea
                  id="contact-message"
                  name="message"
                  rows={4}
                  maxLength={3000}
                  placeholder="Role, project details, or a direct note..."
                  value={form.message}
                  onChange={onFieldChange}
                  required
                />
              </label>

              <input
                className="contact-hp"
                name="website"
                type="text"
                tabIndex={-1}
                autoComplete="off"
                value={form.website}
                onChange={onFieldChange}
                aria-hidden="true"
              />

              <div className="contact-form-foot">
                <button
                  type="submit"
                  className="btn btn-primary contact-submit"
                  disabled={status === 'sending'}
                >
                  {status === 'sending' ? 'Sending…' : 'Send message →'}
                </button>

                {feedback && (
                  <p
                    className={`contact-status contact-status--${status}`}
                    role="status"
                    aria-live="polite"
                  >
                    {feedback}{' '}
                    {needsFallback && (
                      <a href={gmailWithBodyHref} target="_blank" rel="noreferrer">
                        Open in Gmail ↗
                      </a>
                    )}
                  </p>
                )}
              </div>
            </form>
          </div>
        </div>
      </div>
    </section>
  )
}
