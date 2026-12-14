import { useEffect, useRef, useState } from 'react'
import avatarCharacter from '../assets/avatar-character.jpg'
import profilePhoto from '../assets/profile.jpg'
import { profile } from '../data/portfolio'

const HOLD_AFTER_LEAVE_MS = 3200

/**
 * Snapchat-style 3D flip portrait medallion:
 * Shows real photo by default; flips smoothly on hover/tap to the animated
 * character and holds for ~3.2s even after the cursor leaves.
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

  const handleClick = (e) => {
    // Let hover drive mouse interactions; support tap & keyboard toggles cleanly.
    if (e.detail !== 0 && hoveredRef.current) return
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
      <button
        type="button"
        className={`avatar-flip-btn${flipped ? ' flipped' : ''}${holding ? ' holding' : ''}`}
        onMouseEnter={handleMouseEnter}
        onMouseLeave={handleMouseLeave}
        onClick={handleClick}
        aria-pressed={flipped}
        aria-label={`Portrait of ${profile.name} — hover or press to flip between photo and animated character`}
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

      <div className="dossier-info">
        <div className="dossier-kicker">{profile.currently.label}</div>
        <div className="dossier-role">{profile.currently.line1}</div>
        <div className="dossier-stack">{profile.currently.line2}</div>
        <div className="dossier-hint">
          <span className={`hint-pill${flipped ? ' active' : ''}`}>
            {flipped
              ? holding
                ? 'character mode · holding 3s'
                : 'character mode active'
              : 'hover portrait to flip'}
          </span>
        </div>
      </div>
    </div>
  )
}
