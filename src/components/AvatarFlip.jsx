import { useEffect, useRef, useState } from 'react'
import avatarCharacter from '../assets/avatar-character.jpg'
import profilePhoto from '../assets/profile.jpg'
import { profile } from '../data/portfolio'

const HOLD_AFTER_LEAVE_MS = 3200

/**
 * Hacker-HUD rotating reticle + Snapchat-style 3D flip portrait medallion:
 * Shows zoomed real photo by default; flips on hover/tap to animated character
 * and holds for ~3.2s even after cursor leaves.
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
          {/* Outer rotating radar azimuth + segmented targeting arcs */}
          <svg
            className="hud-ring-outer"
            viewBox="0 0 260 260"
            fill="none"
            aria-hidden="true"
          >
            <circle
              cx="130"
              cy="130"
              r="124"
              stroke="var(--accent)"
              strokeOpacity="0.32"
              strokeWidth="1.5"
              strokeDasharray="2 9"
            />
            <circle
              cx="130"
              cy="130"
              r="118"
              stroke="var(--accent)"
              strokeWidth="2.5"
              strokeLinecap="butt"
              strokeDasharray="62 28 14 48 42 36"
            />
            <circle
              cx="130"
              cy="130"
              r="118"
              stroke="var(--accent-2)"
              strokeOpacity="0.65"
              strokeWidth="2"
              strokeDasharray="18 140 24 140"
              strokeDashoffset="44"
            />
            {/* Cardinal targeting notches */}
            <path
              d="M130 2 V12 M130 248 V258 M2 130 H12 M248 130 H258"
              stroke="var(--accent)"
              strokeWidth="2"
            />
          </svg>

          {/* Inner counter-rotating lock reticle */}
          <svg
            className="hud-ring-inner"
            viewBox="0 0 240 240"
            fill="none"
            aria-hidden="true"
          >
            <circle
              cx="120"
              cy="120"
              r="112"
              stroke="var(--accent-2)"
              strokeOpacity="0.45"
              strokeWidth="1"
              strokeDasharray="4 6"
            />
            <circle
              cx="120"
              cy="120"
              r="112"
              stroke="var(--accent)"
              strokeWidth="2.5"
              strokeDasharray="26 150 26 150"
            />
          </svg>

          <span className="hud-crosshair hud-crosshair--tl" aria-hidden="true" />
          <span className="hud-crosshair hud-crosshair--br" aria-hidden="true" />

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
