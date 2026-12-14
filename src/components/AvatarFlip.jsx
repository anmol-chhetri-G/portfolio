import { useEffect, useRef, useState } from 'react'
import avatarCharacter from '../assets/avatar-character.jpg'
import profilePhoto from '../assets/profile.jpg'
import { profile } from '../data/portfolio'

const HOLD_AFTER_LEAVE_MS = 3200

/**
 * Multi-ring Futuristic UI (FUI) rotating HUD + Snapchat-style 3D flip portrait:
 * 5 concentric counter-rotating SVG rings around the zoomed real photo;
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
          {/* Ring 1: Outermost micro-tick scale + outer orbital sweep arcs */}
          <svg
            className="fui-ring fui-ring--outermost"
            viewBox="0 0 320 320"
            fill="none"
            aria-hidden="true"
          >
            <circle
              cx="160"
              cy="160"
              r="155"
              stroke="var(--fui-ink)"
              strokeOpacity="0.45"
              strokeWidth="2.5"
              strokeDasharray="1.4 4.6"
            />
            <circle
              cx="160"
              cy="160"
              r="150"
              stroke="var(--fui-ink)"
              strokeOpacity="0.85"
              strokeWidth="2"
              strokeDasharray="82 154 58 175"
            />
          </svg>

          {/* Ring 2: Structural ring + heavy accent arcs + cardinal notches */}
          <svg
            className="hud-ring-outer fui-ring"
            viewBox="0 0 320 320"
            fill="none"
            aria-hidden="true"
          >
            <circle
              cx="160"
              cy="160"
              r="143"
              stroke="var(--fui-ink)"
              strokeOpacity="0.45"
              strokeWidth="1.2"
            />
            <circle
              cx="160"
              cy="160"
              r="143"
              stroke="var(--accent)"
              strokeWidth="3.2"
              strokeDasharray="96 130 62 160"
            />
            <path
              d="M160 11 V23 M160 297 V309 M11 160 H23 M297 160 H309"
              stroke="var(--fui-ink)"
              strokeWidth="2"
            />
          </svg>

          {/* Ring 3: Heavy FUI sector gauge + segmented telemetry blocks + micro ruler */}
          <svg
            className="hud-ring-inner fui-ring"
            viewBox="0 0 320 320"
            fill="none"
            aria-hidden="true"
          >
            {/* Thick solid curved sector bars */}
            <circle
              cx="160"
              cy="160"
              r="133"
              stroke="var(--fui-ink)"
              strokeWidth="8"
              strokeDasharray="128 290 128 290"
            />
            {/* Segmented equalizer blocks */}
            <circle
              cx="160"
              cy="160"
              r="133"
              stroke="var(--accent)"
              strokeOpacity="0.72"
              strokeWidth="8"
              strokeDasharray="6 6"
              strokeDashoffset="-142"
            />
            {/* Fine dense telemetry tick band */}
            <circle
              cx="160"
              cy="160"
              r="133"
              stroke="var(--accent-2)"
              strokeOpacity="0.75"
              strokeWidth="5"
              strokeDasharray="1.8 3.4"
              strokeDashoffset="148"
            />
          </svg>

          {/* Ring 4: Calibration scale + 4 orbital reticle target nodes */}
          <svg
            className="fui-ring fui-ring--cal"
            viewBox="0 0 320 320"
            fill="none"
            aria-hidden="true"
          >
            <circle
              cx="160"
              cy="160"
              r="122"
              stroke="var(--fui-ink)"
              strokeOpacity="0.38"
              strokeWidth="1"
            />
            <circle
              cx="160"
              cy="160"
              r="122"
              stroke="var(--fui-ink)"
              strokeOpacity="0.7"
              strokeWidth="4"
              strokeDasharray="1.3 8.2"
            />
            {/* 4 orbital target lock nodes at 45°, 135°, 225°, 315° */}
            <g stroke="var(--accent)" strokeWidth="1.4">
              <line x1="246" y1="74" x2="237" y2="83" />
              <circle cx="246" cy="74" r="4" fill="var(--bg)" />
              <circle cx="246" cy="74" r="1.4" fill="var(--accent)" stroke="none" />

              <line x1="246" y1="246" x2="237" y2="237" />
              <circle cx="246" cy="246" r="4" fill="var(--bg)" />
              <circle cx="246" cy="246" r="1.4" fill="var(--accent)" stroke="none" />

              <line x1="74" y1="246" x2="83" y2="237" />
              <circle cx="74" cy="246" r="4" fill="var(--bg)" />
              <circle cx="74" cy="246" r="1.4" fill="var(--accent)" stroke="none" />

              <line x1="74" y1="74" x2="83" y2="83" />
              <circle cx="74" cy="74" r="4" fill="var(--bg)" />
              <circle cx="74" cy="74" r="1.4" fill="var(--accent)" stroke="none" />
            </g>
          </svg>

          {/* Ring 5: Innermost portrait lock bezel + reticle notches */}
          <svg
            className="fui-ring fui-ring--bezel"
            viewBox="0 0 320 320"
            fill="none"
            aria-hidden="true"
          >
            <circle
              cx="160"
              cy="160"
              r="114"
              stroke="var(--accent-2)"
              strokeOpacity="0.6"
              strokeWidth="1.2"
              strokeDasharray="48 16 14 22"
            />
            <path
              d="M160 42 V50 M160 270 V278 M42 160 H50 M270 160 H278"
              stroke="var(--accent)"
              strokeWidth="2"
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
