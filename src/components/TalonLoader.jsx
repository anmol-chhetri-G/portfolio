import { useCallback, useEffect, useRef, useState } from 'react'
import '../styles/talon-loader.css'
import {
  ACCEL_END,
  BOOT_DURATION,
  CHARGE_END,
  CRUISE_END,
  initTalonThreeScene,
} from '../utils/talonScene'

const INITIAL_READOUT = 'PEREGRINE FLIGHT RIG · FLAME CHARGE SYSTEMS'

/**
 * Interactive Three.js 51-bone Talonflame Flame Charge intro sequence
 * (with automatic CSS fallback when WebGL is unavailable).
 */
function TalonStage({ appReady = true, onDone, onReplay }) {
  const [progress, setProgress] = useState(0)
  const [phase, setPhase] = useState('cruise')
  const [status, setStatus] = useState('BOOT // CRUISING FLIGHT')
  const [readout, setReadout] = useState(INITIAL_READOUT)
  const [fallback, setFallback] = useState(false)
  const [fading, setFading] = useState(false)

  const mountRef = useRef(null)
  const radarRef = useRef(null)
  const heatRef = useRef(null)
  const flashRef = useRef(null)

  const onDoneRef = useRef(onDone)
  const onReplayRef = useRef(onReplay)
  const appReadyRef = useRef(appReady)

  useEffect(() => {
    onDoneRef.current = onDone
    onReplayRef.current = onReplay
  }, [onDone, onReplay])

  useEffect(() => {
    appReadyRef.current = appReady
  }, [appReady])

  const lastPctRef = useRef(-1)
  const lastPhaseRef = useRef('cruise')
  const lastStatusRef = useRef('')
  const lastReadoutRef = useRef('')
  const finishingRef = useRef(false)
  const finishTimerRef = useRef(0)
  const skipRef = useRef(null)

  const finishBoot = useCallback((fast = false) => {
    if (finishingRef.current) return
    finishingRef.current = true
    setProgress(100)
    setStatus('FLAME CHARGE // COMPLETE')
    setFading(true)
    finishTimerRef.current = window.setTimeout(
      () => onDoneRef.current?.(),
      fast ? 180 : 520,
    )
  }, [])

  useEffect(() => {
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    if (reducedMotion) {
      onDoneRef.current?.()
      return undefined
    }

    let disposed = false
    let rafId = 0
    let fallbackRafId = 0
    let fallbackElapsed = 0
    let fallbackStartedAt = 0
    let sceneController = null
    let lastTs = performance.now()
    let usingFallback = false

    const setProgressSafe = (value, message) => {
      const pct = Math.max(0, Math.min(100, Math.round(value)))
      if (pct !== lastPctRef.current) {
        lastPctRef.current = pct
        setProgress(pct)
      }
      if (message && message !== lastStatusRef.current) {
        lastStatusRef.current = message
        setStatus(message)
      }
    }

    const setPhaseSafe = (nextPhase) => {
      if (nextPhase !== lastPhaseRef.current) {
        lastPhaseRef.current = nextPhase
        setPhase(nextPhase)
      }
    }

    const setReadoutSafe = (text) => {
      if (text !== lastReadoutRef.current) {
        lastReadoutRef.current = text
        setReadout(text)
      }
    }

    const stopLoops = () => {
      if (rafId) {
        window.cancelAnimationFrame(rafId)
        rafId = 0
      }
      if (fallbackRafId) {
        window.cancelAnimationFrame(fallbackRafId)
        fallbackRafId = 0
      }
    }

    const completeSequence = (fast = false) => {
      stopLoops()
      finishBoot(fast)
    }
    skipRef.current = () => completeSequence(true)

    const startFallbackLoop = (reason) => {
      if (disposed || finishingRef.current) return
      usingFallback = true
      setFallback(true)
      setReadoutSafe(reason || '3D UNAVAILABLE · CSS FLAME CHARGE FALLBACK')
      fallbackStartedAt = performance.now() - fallbackElapsed * 1000

      const stepFallback = (now) => {
        fallbackRafId = 0
        if (disposed || document.hidden || finishingRef.current) return
        fallbackElapsed = Math.min(BOOT_DURATION, (now - fallbackStartedAt) / 1000)

        const waitingForPage = !appReadyRef.current && fallbackElapsed >= CHARGE_END
        if (waitingForPage) {
          fallbackElapsed = CHARGE_END
          fallbackStartedAt = now - CHARGE_END * 1000
          setPhaseSafe('ignite')
          setProgressSafe(78, 'SYSTEM SYNC // LOADING PORTFOLIO')
          setReadoutSafe('FLIGHT SYSTEMS READY · WAITING FOR BROWSER LOAD')
        } else if (fallbackElapsed < CRUISE_END) {
          setPhaseSafe('cruise')
          setProgressSafe(8 + (fallbackElapsed / CRUISE_END) * 20, 'BOOT // CRUISING FLIGHT')
        } else if (fallbackElapsed < ACCEL_END) {
          setPhaseSafe('accelerate')
          setProgressSafe(
            28 + ((fallbackElapsed - CRUISE_END) / (ACCEL_END - CRUISE_END)) * 24,
            'ACCELERATION // GATHERING HEAT',
          )
        } else if (fallbackElapsed < CHARGE_END) {
          setPhaseSafe('ignite')
          setProgressSafe(
            52 + ((fallbackElapsed - ACCEL_END) / (CHARGE_END - ACCEL_END)) * 25,
            'FLAME CHARGE // IGNITION',
          )
        } else {
          setPhaseSafe('dash')
          setProgressSafe(
            77 + ((fallbackElapsed - CHARGE_END) / (BOOT_DURATION - CHARGE_END)) * 17,
            'FLAME CHARGE // FULL VELOCITY',
          )
        }

        if (appReadyRef.current && fallbackElapsed >= BOOT_DURATION) {
          completeSequence(false)
          return
        }
        fallbackRafId = window.requestAnimationFrame(stepFallback)
      }

      fallbackRafId = window.requestAnimationFrame(stepFallback)
    }

    const startRenderLoop = () => {
      if (disposed || !sceneController || rafId || document.hidden || finishingRef.current) return
      lastTs = performance.now()
      const tick = (now) => {
        rafId = 0
        if (disposed || document.hidden || finishingRef.current) return
        const rawSec = Math.max(0, (now - lastTs) / 1000)
        lastTs = now
        sceneController.renderFrame(rawSec)
        if (!disposed && !finishingRef.current && !rafId) {
          rafId = window.requestAnimationFrame(tick)
        }
      }
      rafId = window.requestAnimationFrame(tick)
    }

    const handleVisibility = () => {
      if (document.hidden) {
        if (usingFallback && fallbackStartedAt) {
          fallbackElapsed = Math.min(BOOT_DURATION, (performance.now() - fallbackStartedAt) / 1000)
          fallbackStartedAt = 0
        }
        stopLoops()
      } else if (!disposed && !finishingRef.current) {
        if (usingFallback) startFallbackLoop()
        else startRenderLoop()
      }
    }

    const handleKeyDown = (e) => {
      if (e.key === 'Escape') completeSequence(true)
    }

    document.addEventListener('visibilitychange', handleVisibility)
    window.addEventListener('keydown', handleKeyDown)
    window.TalonflameLoader = Object.freeze({
      ready: () => completeSequence(true),
      replay: () => onReplayRef.current?.(),
      skip: () => completeSequence(true),
    })

    Promise.all([import('three'), import('../data/talonRig.json')])
      .then(async ([threeMod, rigMod]) => {
        if (disposed || !mountRef.current || finishingRef.current) return
        const THREE = threeMod
        const talonData = rigMod.default ?? rigMod

        sceneController = await initTalonThreeScene({
          THREE,
          talonData,
          mountEl: mountRef.current,
          isDisposed: () => disposed || finishingRef.current,
          isAppReady: () => appReadyRef.current,
          onProgress: setProgressSafe,
          onPhaseChange: setPhaseSafe,
          onReadout: setReadoutSafe,
          onHeatFx: ({ auraAlpha, lightBloom }) => {
            if (heatRef.current) heatRef.current.style.opacity = String(auraAlpha * 0.78)
            if (flashRef.current) flashRef.current.style.opacity = String(lightBloom * 0.82)
            if (radarRef.current) {
              radarRef.current.style.borderColor = `rgba(249, 157, 27, ${(0.06 + auraAlpha * 0.3).toFixed(2)})`
              radarRef.current.style.transform = `translate(-50%, -50%) scale(${(1 + auraAlpha * 0.12).toFixed(3)})`
            }
          },
          onContextLost: () => {
            setFallback(true)
            setStatus('RENDERER PAUSED // RECOVERING GRAPHICS')
            setReadoutSafe('CSS BACKDROP ACTIVE · WAITING FOR GPU')
          },
          onContextRestored: () => {
            setFallback(false)
            setStatus('FLAME CHARGE // RESUMING FLIGHT')
            startRenderLoop()
          },
          onComplete: () => completeSequence(false),
        })

        if (disposed) {
          sceneController?.dispose()
          return
        }
        if (sceneController) {
          startRenderLoop()
        }
      })
      .catch(() => {
        if (!disposed && !finishingRef.current) {
          startFallbackLoop('3D ENGINE UNAVAILABLE · CSS FALLBACK ACTIVE')
        }
      })

    return () => {
      disposed = true
      skipRef.current = null
      stopLoops()
      window.clearTimeout(finishTimerRef.current)
      document.removeEventListener('visibilitychange', handleVisibility)
      window.removeEventListener('keydown', handleKeyDown)
      sceneController?.dispose()
      if (window.TalonflameLoader) {
        delete window.TalonflameLoader
      }
    }
  }, [finishBoot])

  return (
    <div
      className={`talon-loader${fading ? ' fade-out' : ''}`}
      data-phase={phase}
      data-fallback={fallback ? 'true' : undefined}
      role="presentation"
      aria-label="Initializing portfolio"
    >
      <div ref={radarRef} className="talon-radar" aria-hidden="true" />
      <div ref={heatRef} className="talon-bg-heat" aria-hidden="true" />
      <div ref={mountRef} className="talon-webgl" aria-hidden="true" />
      <div ref={flashRef} className="talon-flash" aria-hidden="true" />

      <div className="talon-hud">
        <div className="talon-status-row">
          <span role="status" aria-live="polite">
            {status}
          </span>
          <strong>{progress}%</strong>
        </div>

        <div
          className="talon-progress-track"
          role="progressbar"
          aria-label="Loading sequence"
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={progress}
        >
          <div className="talon-progress-fill" style={{ width: `${progress}%` }} />
        </div>

        <div className="talon-hud-footer">
          <span className="talon-rig-readout">{readout}</span>
          <button
            type="button"
            className="talon-skip"
            disabled={fading}
            onClick={() => (skipRef.current ? skipRef.current() : finishBoot(true))}
          >
            skip intro [esc]
          </button>
        </div>
      </div>
    </div>
  )
}

export default function TalonLoader({ open, bootKey, appReady = true, onDone, onReplay }) {
  if (!open) return null
  return <TalonStage key={bootKey} appReady={appReady} onDone={onDone} onReplay={onReplay} />
}
