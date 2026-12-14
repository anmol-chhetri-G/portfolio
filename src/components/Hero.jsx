import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { profile } from '../data/portfolio'
import { copyToClipboard } from '../utils/clipboard'
import HeroAvatar from './HeroAvatar'

const SCRAMBLE_CHARS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789#$%&'

function GitHubIcon() {
  return (
    <svg width="15" height="15" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <path d="M12 .5C5.65.5.5 5.65.5 12c0 5.08 3.29 9.39 7.86 10.91.58.11.79-.25.79-.55 0-.27-.01-1.17-.02-2.12-3.2.69-3.88-1.36-3.88-1.36-.52-1.33-1.28-1.69-1.28-1.69-1.05-.72.08-.7.08-.7 1.16.08 1.77 1.19 1.77 1.19 1.03 1.77 2.71 1.26 3.37.96.1-.75.4-1.26.73-1.55-2.55-.29-5.24-1.28-5.24-5.68 0-1.25.45-2.28 1.19-3.08-.12-.29-.52-1.46.11-3.05 0 0 .97-.31 3.17 1.18a11 11 0 0 1 5.78 0c2.2-1.49 3.17-1.18 3.17-1.18.63 1.59.23 2.76.11 3.05.74.8 1.19 1.83 1.19 3.08 0 4.41-2.69 5.39-5.26 5.67.42.36.79 1.06.79 2.14 0 1.55-.01 2.8-.01 3.18 0 .31.21.67.8.55A11.5 11.5 0 0 0 23.5 12C23.5 5.65 18.35.5 12 .5Z" />
    </svg>
  )
}

function LinkedInIcon() {
  return (
    <svg width="15" height="15" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <path d="M19 3a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h14m-.5 15.5v-5.3a3.26 3.26 0 0 0-3.26-3.26c-.85 0-1.84.52-2.28 1.3v-1.11h-2.79v8.37h2.79v-4.93c0-.77.62-1.4 1.39-1.4a1.4 1.4 0 0 1 1.4 1.4v4.93h2.75M6.88 8.56a1.68 1.68 0 0 0 1.68-1.68c0-.93-.75-1.69-1.68-1.69a1.69 1.69 0 0 0-1.69 1.69c0 .93.76 1.68 1.69 1.68m1.39 9.94v-8.37H5.5v8.37h2.77z" />
    </svg>
  )
}

export default function Hero({ onToast, ready = true }) {
  const [displayName, setDisplayName] = useState(profile.name)

  // One-shot text-scramble decode once boot overlay clears (disabled under reduced motion).
  useEffect(() => {
    if (!ready) return

    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    if (reducedMotion) return

    const target = profile.name
    let frame = 0
    const totalFrames = 16

    const timer = window.setInterval(() => {
      frame += 1
      const locked = Math.floor((frame / totalFrames) * target.length)
      const next = target
        .split('')
        .map((ch, idx) => {
          if (ch === ' ' || idx < locked) return ch
          return SCRAMBLE_CHARS[(frame + idx * 7) % SCRAMBLE_CHARS.length]
        })
        .join('')
      setDisplayName(next)

      if (frame >= totalFrames) {
        setDisplayName(target)
        window.clearInterval(timer)
      }
    }, 28)

    return () => window.clearInterval(timer)
  }, [ready])

  const splitIdx = profile.firstName.length
  const firstPart = displayName.slice(0, splitIdx)
  const lastPart = displayName.slice(splitIdx)

  return (
    <header className="hero" id="top">
      <div className="hero-grid-bg" aria-hidden="true" />

      <div className="shell hero-shell">
        <div className="hero-grid">
          <div>
            <div className="status-pill">
              <span className="status-dot" aria-hidden="true" />
              <span>{profile.badge}</span>
            </div>

            <h1>
              {firstPart}
              <span className="hero-name-accent">{lastPart}</span>
            </h1>

            <p className="hero-thesis">
              Hunting signal inside the noise — wire-speed packet inspection and SIEM threat defense.
            </p>
            <p className="hero-summary">{profile.summary}</p>

            <div className="telemetry-bar" aria-label="Key detection metrics">
              {profile.metrics.map((metric) => (
                <div className="telemetry-stat" key={metric.label}>
                  <strong>{metric.value}</strong>
                  <span>{metric.label}</span>
                </div>
              ))}
            </div>

            <div className="cta-row">
              <Link className="btn btn-primary" to="/#work">
                Inspect Detections →
              </Link>
              <button
                type="button"
                className="btn btn-ghost"
                onClick={() =>
                  copyToClipboard(profile.email, `Copied ${profile.email}`, onToast)
                }
              >
                Copy Email
              </button>

              <div className="hero-inline-links">
                <a href={profile.github} target="_blank" rel="noreferrer">
                  <GitHubIcon />
                  <span>GitHub</span>
                </a>
                <a href={profile.linkedin} target="_blank" rel="noreferrer">
                  <LinkedInIcon />
                  <span>LinkedIn</span>
                </a>
              </div>
            </div>
          </div>

          <div className="hero-right">
            <HeroAvatar />
          </div>
        </div>
      </div>
    </header>
  )
}
