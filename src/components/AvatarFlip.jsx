import { useEffect, useRef, useState } from 'react'
import avatarCharacter from '../assets/avatar-character.jpg'
import profilePhoto from '../assets/profile.jpg'
import { profile } from '../data/portfolio'

const HOLD_AFTER_LEAVE_MS = 3200

/**
 * Snapchat-style 3D flip portrait medallion:
 * Shows zoomed real photo by default; flips smoothly on hover or tap to the
 * animated character and holds for ~3.2s even after the cursor leaves.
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
    // Allow explicit button click or touch/keyboard toggle; avoid undoing initial hover on mouse click.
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
          <span className="avatar-ring-dashed" aria-hidden="true" />
          <span className="avatar-ring-outer" aria-hidden="true" />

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
