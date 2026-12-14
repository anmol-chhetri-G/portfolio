import { useEffect, useState } from 'react'
import '../styles/talon-loader.css'

/**
 * Pure CSS Talonflame boot screen:
 * 1. Cruising flight (0% -> 84%) with steady wingbeats & rising embers.
 * 2. Flame ignition & high-speed dash (84% -> 100%) as loading finishes.
 */
function TalonStage({ onDone }) {
  const [progress, setProgress] = useState(0)
  const [phase, setPhase] = useState('fly')
  const [fading, setFading] = useState(false)

  useEffect(() => {
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    const start = performance.now()
    let rafId = 0
    let igniteTimer = 0
    let finishTimer = 0

    const tick = (now) => {
      if (reducedMotion) {
        onDone()
        return
      }
      const elapsed = now - start
      if (elapsed < 820) {
        setProgress(Math.min(84, Math.round((elapsed / 820) * 84)))
        rafId = requestAnimationFrame(tick)
      } else {
        setProgress(100)
        setPhase('ignite')
        igniteTimer = window.setTimeout(() => setFading(true), 460)
        finishTimer = window.setTimeout(() => onDone(), 880)
      }
    }

    rafId = requestAnimationFrame(tick)

    const onKey = (e) => {
      if (e.key === 'Escape') onDone()
    }
    window.addEventListener('keydown', onKey)

    return () => {
      cancelAnimationFrame(rafId)
      window.clearTimeout(igniteTimer)
      window.clearTimeout(finishTimer)
      window.removeEventListener('keydown', onKey)
    }
  }, [onDone])

  return (
    <div
      className={`talon-loader${fading ? ' fade-out' : ''}`}
      data-phase={phase}
      role="status"
      aria-live="polite"
      aria-label="Initializing SOC portfolio interface"
    >
      <div className="talon-speed-lines" aria-hidden="true">
        <span className="talon-speed-line" />
        <span className="talon-speed-line" />
        <span className="talon-speed-line" />
      </div>

      <div className="talon-stage">
        <div className="talon-flight">
          <div className="talon" role="img" aria-label="Talonflame flying animation">
            <span className="talon-ember" />
            <span className="talon-ember" />
            <span className="talon-ember" />
            <span className="talon-ember" />
            <div className="talon-flame-aura" />
            <div className="talon-flame-cone" />
            <div className="talon-head">
              <div className="talon-nape talon-nape-left" />
              <div className="talon-nape talon-nape-right" />
              <div className="talon-face">
                <div className="talon-mask" />
                <div className="talon-eye talon-eye-left" />
                <div className="talon-eye talon-eye-right" />
                <div className="talon-beak">
                  <div className="talon-beak-lower" />
                  <div className="talon-beak-upper" />
                </div>
              </div>
            </div>
            <div className="talon-body">
              <div className="talon-tail">
                <div className="talon-tail-f" />
                <div className="talon-tail-f" />
                <div className="talon-tail-f" />
              </div>
              <div className="talon-torso" />
              <div className="talon-wing talon-wing-left" />
              <div className="talon-wing talon-wing-right" />
              <div className="talon-foot talon-foot-left" />
              <div className="talon-foot talon-foot-right" />
            </div>
          </div>
        </div>

        <div className="talon-hud">
          <div className="talon-status-row">
            <span>
              {phase === 'ignite' ? 'IGNITION // FLAME CHARGE READY' : 'BOOT // SOC CONSOLE'}
            </span>
            <strong>{progress}%</strong>
          </div>
          <div className="talon-progress-track">
            <div className="talon-progress-fill" style={{ width: `${progress}%` }} />
          </div>
          <button type="button" className="talon-skip" onClick={onDone}>
            skip intro [esc]
          </button>
        </div>
      </div>
    </div>
  )
}

export default function TalonLoader({ open, bootKey, onDone }) {
  if (!open) return null
  return <TalonStage key={bootKey} onDone={onDone} />
}
