import { useEffect, useState } from 'react'
import avatarCharacter from '../assets/avatar-character.jpg'
import { profile } from '../data/portfolio'
import { copyToClipboard } from '../utils/clipboard'
import IdsConsole from './IdsConsole'
import NetworkCanvas from './NetworkCanvas'

const SCRAMBLE_CHARS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789#$%&'

export default function Hero({ onToast, onReplayLoader, ready = true }) {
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
      <NetworkCanvas />

      <div className="shell hero-grid">
        <div>
          <div className="status-pill">
            <span className="status-dot" aria-hidden="true" />
            <span>{profile.badge}</span>
          </div>

          <p className="hero-eyebrow">{profile.eyebrow}</p>
          <h1>
            {firstPart}
            <span className="hero-name-accent">{lastPart}</span>
          </h1>
          <p className="hero-role">{profile.role}</p>
          <p className="hero-summary">{profile.summary}</p>

          <div className="cta-row">
            <a className="btn btn-primary" href="#work">
              Inspect work →
            </a>
            <button
              type="button"
              className="btn btn-ghost"
              onClick={() =>
                copyToClipboard(profile.email, `Copied ${profile.email}`, onToast)
              }
            >
              Copy email
            </button>
          </div>

          <div className="hero-socials">
            <a href={profile.github} target="_blank" rel="noreferrer">
              GitHub ↗
            </a>
            <a href={profile.linkedin} target="_blank" rel="noreferrer">
              LinkedIn ↗
            </a>
          </div>

          <div className="metric-chips">
            {profile.metrics.map((metric) => (
              <div className="metric-chip" key={metric.label}>
                <strong>{metric.value}</strong>
                <span>{metric.label}</span>
              </div>
            ))}
          </div>
        </div>

        <div className="hero-right">
          <div className="analyst-identity">
            <div className="avatar-ring-wrap">
              <span className="avatar-ring-dashed" aria-hidden="true" />
              <span className="avatar-ring-outer" aria-hidden="true" />
              <div className="avatar-frame">
                <img src={avatarCharacter} alt={profile.name} />
              </div>
              <span className="avatar-status-badge" aria-hidden="true" />
            </div>
            <div className="hero-card">
              <strong>{profile.currently.label}</strong>
              <div className="hero-card-title">{profile.currently.line1}</div>
              <div>{profile.currently.line2}</div>
            </div>
          </div>

          <IdsConsole onReplayLoader={onReplayLoader} />
        </div>
      </div>
    </header>
  )
}
