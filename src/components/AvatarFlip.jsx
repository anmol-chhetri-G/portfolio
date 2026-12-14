import { useEffect, useRef, useState } from 'react'
import avatarCharacter from '../assets/avatar-character.jpg'
import profilePhoto from '../assets/profile.jpg'
import { profile } from '../data/portfolio'

const HOLD_AFTER_LEAVE_MS = 3200

/**
 * Clean Iron Man-inspired target-scope reticle + Snapchat-style 3D flip portrait:
 * 3 spaced concentric scope rings with cardinal target ticks around the portrait;
 * hovering/tapping flips to the animated character and holds ~3.2s on leave.
 */
export default function AvatarFlip() {
  const [flipped, setFlipped] = useState(false)
  const [holding, setHolding] = useState(false)
  const holdTimer = useRef(0)
  const hoveredRef = useRef(false)

  useEffect(() => {
    return () => window.clearTimeout(holdTimer.current)
  }, [])

  const scheduleFlipBack = () => {
    window.clearTimeout(holdTimer.current)
    setHolding(true)
    holdTimer.current = window.setTimeout(() => {
      setFlipped(false)
      setHolding(false)
    }, HOLD_AFTER_LEAVE_MS)
  }

  const handleMouseEnter = () => {
    hoveredRef.current = true
    window.clearTimeout(holdTimer.current)
    setHolding(false)
    setFlipped(true)
  }

  const handleMouseLeave = () => {
    hoveredRef.current = false
    if (flipped) {
      scheduleFlipBack()
    }
  }

  const handleFlipToggle = (e) => {
    if (e.currentTarget.classList.contains('avatar-flip-btn') && e.detail !== 0 && hoveredRef.current) {
      return
    }
    window.clearTimeout(holdTimer.current)
    setFlipped((prev) => {
      const next = !prev
      if (next) {
        scheduleFlipBack()
      } else {
        setHolding(false)
      }
      return next
    })
  }

  return (
    <div className="dossier-card">
      <div className="dossier-stage">
        <button
          type="button"
          className={`avatar-flip-btn${flipped ? ' flipped' : ''}${holding ? ' holding' : ''}`}
          onMouseEnter={handleMouseEnter}
          onMouseLeave={handleMouseLeave}
          onClick={handleFlipToggle}
          aria-pressed={flipped}
          aria-label={`Portrait of ${profile.name} — hover or tap to flip between photo and animated character`}
        >
          {/* Outer scope: sparse precision ring + 4 cardinal brackets */}
          <svg
            className="hud-ring-outer fui-ring"
            viewBox="0 0 320 320"
            fill="none"
            aria-hidden="true"
          >
            <circle
              cx="160"
              cy="160"
              r="150"
              stroke="var(--fui-ink)"
              strokeOpacity="0.22"
              strokeWidth="1"
            />
            <circle
              cx="160"
              cy="160"
              r="150"
              stroke="var(--fui-ink)"
              strokeOpacity="0.6"
              strokeWidth="2"
              strokeDasharray="42 194"
              strokeDashoffset="21"
            />
            <circle
              cx="160"
              cy="160"
              r="142"
              stroke="var(--fui-ink)"
              strokeOpacity="0.32"
              strokeWidth="3"
              strokeDasharray="1.2 14.5"
            />
          </svg>

          {/* Mid target reticle: sweeping amber scope arcs + inward directional pointers */}
          <svg
            className="hud-ring-inner fui-ring"
            viewBox="0 0 320 320"
            fill="none"
            aria-hidden="true"
          >
            <circle
              cx="160"
              cy="160"
              r="131"
              stroke="var(--accent)"
              strokeWidth="2.5"
              strokeLinecap="round"
              strokeDasharray="86 120 44 162"
            />
            <circle
              cx="160"
              cy="160"
              r="131"
              stroke="var(--accent-2)"
              strokeOpacity="0.65"
              strokeWidth="1.2"
              strokeDasharray="28 178"
              strokeDashoffset="98"
            />
            {/* 4 inward target-scope chevrons */}
            <polygon points="160,26 155,18 165,18" fill="var(--accent)" />
            <polygon points="160,294 155,302 165,302" fill="var(--accent)" />
            <polygon points="26,160 18,155 18,165" fill="var(--accent-2)" />
            <polygon points="294,160 302,155 302,165" fill="var(--accent-2)" />
          </svg>

          {/* Inner calibration track: clean fine hairline + cardinal scope dashes */}
          <svg
            className="fui-ring fui-ring--bezel"
            viewBox="0 0 320 320"
            fill="none"
            aria-hidden="true"
          >
            <circle
              cx="160"
              cy="160"
              r="116"
              stroke="var(--fui-ink)"
              strokeOpacity="0.28"
              strokeWidth="1"
              strokeDasharray="24 14 8 14"
            />
            <path
              d="M160 36 V48 M160 272 V284 M36 160 H48 M272 160 H284"
              stroke="var(--accent)"
              strokeWidth="1.8"
            />
          </svg>

          <span className="avatar-flip-scene">
            <span className="avatar-flip-inner">
              <span className="avatar-face avatar-face--front">
                <img src={profilePhoto} alt={profile.name} />
              </span>
              <span className="avatar-face avatar-face--back">
                <img src={avatarCharacter} alt={`${profile.name} animated character`} />
              </span>
            </span>
          </span>

          <span className="avatar-status-badge" aria-hidden="true" />
        </button>
      </div>

      <div className="dossier-footer">
        <div className="dossier-kicker">{profile.currently.label}</div>
        <div className="dossier-role">{profile.currently.line1}</div>
        <div className="dossier-subline">{profile.currently.subline}</div>

        <div className="dossier-pills">
          {profile.currently.tools.map((tool) => (
            <span className="dossier-pill" key={tool}>
              {tool}
            </span>
          ))}
        </div>

        <button
          type="button"
          className={`hint-flip-btn${flipped ? ' active' : ''}`}
          onClick={handleFlipToggle}
          aria-pressed={flipped}
        >
          {flipped
            ? holding
              ? '↻ Character · holding 3s'
              : '↻ Back to Photo'
            : '↻ Flip to Character'}
        </button>
      </div>
    </div>
  )
}
