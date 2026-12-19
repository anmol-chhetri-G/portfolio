import { useCallback, useEffect, useRef, useState } from 'react'

const SWEEP_SEEN_KEY = 'asc_soc_sweep_seen'

const SCENARIOS = [
  {
    id: 'SOC-104',
    tag: 'IP 198.51.100.42:4444',
    report: 'Suspicious beacon from IP 198.51.100.42 port 4444 detected.',
    action: 'IP 198.51.100.42 blocked on egress perimeter.',
  },
  {
    id: 'SOC-209',
    tag: 'IP 203.0.113.19:22',
    report: 'Inbound SSH probe from IP 203.0.113.19 detected.',
    action: 'Source IP 203.0.113.19 dropped (<10ms).',
  },
  {
    id: 'SOC-318',
    tag: 'IP 192.0.2.88:8443',
    report: 'Anomalous payload from IP 192.0.2.88 port 8443 detected.',
    action: 'Host 192.0.2.88 isolated and session cleared.',
  },
]

const STEPS = ['DETECT', 'TRACE', 'ISOLATE', 'CONTAIN']

const PHASE_META = {
  spawn: {
    doneCount: 0,
    activeStep: 0,
    headline: 'ANOMALY DETECTED',
    getDetail: (s) => `${s.report} Inspecting origin packet.`,
    progress: 18,
  },
  alert: {
    doneCount: 1,
    activeStep: 1,
    headline: 'SOC ALERT: INTRUSION ACTIVE',
    getDetail: (s) => `Target lock on ${s.tag}. Tracing route and isolating host.`,
    progress: 48,
  },
  contain: {
    doneCount: 3,
    activeStep: 3,
    headline: 'ISOLATING: QUARANTINE ACTIVE',
    getDetail: (s) => `Dropping frames from ${s.tag} and locking perimeter.`,
    progress: 86,
  },
  secure: {
    doneCount: 4,
    activeStep: -1,
    headline: 'SYSTEM SECURE',
    getDetail: (s) => `${s.action} Zero active threats.`,
    progress: 100,
  },
  exiting: {
    doneCount: 4,
    activeStep: -1,
    headline: 'SYSTEM SECURE',
    getDetail: (s) => `${s.action} Zero active threats.`,
    progress: 100,
  },
}

const TIMINGS = {
  alertMs: 1050,
  containMs: 2350,
  secureMs: 4150,
  exitMs: 5600,
  doneMs: 6000,
}

const FIRST_VISIT_DELAY_MS = 1050
const ACTIVE_TICK_MS = 1000

const FIRST_VISIT_INTERVALS = [
  [40_000, 65_000],
  [90_000, 140_000],
]

const RETURN_VISIT_INTERVALS = [
  [30_000, 50_000],
  [85_000, 130_000],
]

function randomInRange(min, max) {
  return min + Math.floor(Math.random() * (max - min + 1))
}

function hasSeenInitialSweep() {
  try {
    return localStorage.getItem(SWEEP_SEEN_KEY) === '1'
  } catch {
    return false
  }
}

function markSweepSeen() {
  try {
    localStorage.setItem(SWEEP_SEEN_KEY, '1')
  } catch {
    // Ignore storage failures in restricted contexts.
  }
}

function BugGlyph() {
  return (
    <svg className="sweep-bug-svg" viewBox="0 0 48 48" fill="none" aria-hidden="true">
      <path
        d="M19 13 14 7 M29 13 34 7 M15 21 7 18 M15 26 6 26 M16 32 9 37 M33 21 41 18 M33 26 42 26 M32 32 39 37"
        stroke="#f99d1b"
        strokeWidth="2.2"
        strokeLinecap="round"
      />
      <ellipse cx="24" cy="26.5" rx="9" ry="11.5" fill="#12354e" stroke="#f87171" strokeWidth="2" />
      <circle cx="24" cy="14" r="5" fill="#081622" stroke="#f87171" strokeWidth="2" />
      <path d="M24 19 V37" stroke="#f87171" strokeWidth="1.5" strokeDasharray="2 2" />
      <circle cx="24" cy="26" r="3" fill="#f87171" />
    </svg>
  )
}

function ShieldIcon({ phase }) {
  if (phase === 'secure' || phase === 'exiting') {
    return (
      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" aria-hidden="true">
        <path strokeLinecap="round" strokeLinejoin="round" d="M12 2 4 5.5v6.2c0 5.1 3.4 9.7 8 10.8 4.6-1.1 8-5.7 8-10.8V5.5L12 2Z" />
        <path strokeLinecap="round" strokeLinejoin="round" d="m8.8 12.2 2.2 2.2 4.3-4.6" />
      </svg>
    )
  }
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" aria-hidden="true">
      <circle cx="12" cy="12" r="9" />
      <path strokeLinecap="round" d="M12 7.5v5.5M12 16.5h.01" />
    </svg>
  )
}

/**
 * 6-second Blue Team bug spawn & systematic catch HUD synchronized with TalonCompanion.
 * - First-ever visit: spawns shortly after load (1050ms), then occasionally based on active reading time.
 * - Returning visits (localStorage flag set): stays quiet on load/refresh, spawning rarely only after
 *   sustained active time on the site. Still manually callable via `window.spawnSecurityActivity()`.
 */
export default function ThreatIntercept({ ready, onPhaseChange }) {
  const [phase, setPhase] = useState('idle')
  const [scenarioIdx, setScenarioIdx] = useState(0)
  const timersRef = useRef([])
  const phaseRef = useRef('idle')
  const activeElapsedRef = useRef(0)
  const runCountRef = useRef(0)

  useEffect(() => {
    phaseRef.current = phase
    onPhaseChange?.(phase)
  }, [phase, onPhaseChange])

  useEffect(() => {
    return () => {
      onPhaseChange?.('idle')
    }
  }, [onPhaseChange])

  const clearTimers = useCallback(() => {
    for (const id of timersRef.current) {
      window.clearTimeout(id)
    }
    timersRef.current = []
  }, [])

  const launchSweep = useCallback(() => {
    clearTimers()
    activeElapsedRef.current = 0
    setScenarioIdx(runCountRef.current % SCENARIOS.length)
    runCountRef.current += 1
    setPhase('spawn')

    timersRef.current = [
      window.setTimeout(() => setPhase('alert'), TIMINGS.alertMs),
      window.setTimeout(() => setPhase('contain'), TIMINGS.containMs),
      window.setTimeout(() => setPhase('secure'), TIMINGS.secureMs),
      window.setTimeout(() => setPhase('exiting'), TIMINGS.exitMs),
      window.setTimeout(() => setPhase('idle'), TIMINGS.doneMs),
    ]
  }, [clearTimers])

  // Time-spent & visit-aware scheduler (skipped under reduced motion, pauses on hidden tabs).
  useEffect(() => {
    if (!ready) return undefined

    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    if (reducedMotion) return undefined

    const isFirstVisit = !hasSeenInitialSweep()
    const intervals = isFirstVisit ? FIRST_VISIT_INTERVALS : RETURN_VISIT_INTERVALS
    let nextIntervalIdx = 0
    let targetWaitMs = randomInRange(intervals[0][0], intervals[0][1])
    let bootTimer = 0
    let tickTimer = 0
    let cancelled = false
    activeElapsedRef.current = 0

    const startActiveTimeLoop = () => {
      if (cancelled || tickTimer) return
      tickTimer = window.setInterval(() => {
        if (document.hidden || phaseRef.current !== 'idle') return
        if (nextIntervalIdx >= intervals.length) {
          window.clearInterval(tickTimer)
          tickTimer = 0
          return
        }

        activeElapsedRef.current += ACTIVE_TICK_MS
        if (activeElapsedRef.current >= targetWaitMs) {
          nextIntervalIdx += 1
          if (nextIntervalIdx < intervals.length) {
            const [minMs, maxMs] = intervals[nextIntervalIdx]
            targetWaitMs = randomInRange(minMs, maxMs)
          }
          launchSweep()
        }
      }, ACTIVE_TICK_MS)
    }

    if (isFirstVisit) {
      bootTimer = window.setTimeout(() => {
        if (cancelled) return
        markSweepSeen()
        launchSweep()
        startActiveTimeLoop()
      }, FIRST_VISIT_DELAY_MS)
    } else {
      startActiveTimeLoop()
    }

    return () => {
      cancelled = true
      if (bootTimer) window.clearTimeout(bootTimer)
      if (tickTimer) window.clearInterval(tickTimer)
    }
  }, [ready, launchSweep])

  // Expose manual helpers for console testing/reset without showing UI buttons.
  useEffect(() => {
    window.spawnSecurityActivity = launchSweep
    window.resetSecuritySweep = () => {
      try {
        localStorage.removeItem(SWEEP_SEEN_KEY)
      } catch {
        // Ignore storage errors.
      }
    }
    return () => {
      clearTimers()
      if (window.spawnSecurityActivity === launchSweep) {
        delete window.spawnSecurityActivity
      }
      delete window.resetSecuritySweep
    }
  }, [launchSweep, clearTimers])

  if (phase === 'idle') return null

  const meta = PHASE_META[phase]
  const scenario = SCENARIOS[scenarioIdx]

  return (
    <>
      <div className="sweep-stage" data-phase={phase} aria-hidden="true">
        <div className="sweep-actor">
          <div className="sweep-ping" />
          <div className="sweep-crosshair" />
          <div className="sweep-brackets">
            <span />
            <span />
            <span />
            <span />
          </div>
          <div className="sweep-bug">
            <BugGlyph />
          </div>
          <span className="sweep-actor-tag">
            {phase === 'contain'
              ? 'BURNING · ISOLATING'
              : phase === 'secure' || phase === 'exiting'
                ? 'CAUGHT · NEUTRALIZED'
                : scenario.tag}
          </span>
        </div>
      </div>

      <aside
        className="sweep-hud"
        data-phase={phase}
        role="status"
        aria-live="polite"
        aria-label="SOC live threat intercept status"
      >
        <div className="sweep-hud-top">
          <span className="sweep-hud-badge">
            <ShieldIcon phase={phase} />
            <span>{meta.headline}</span>
          </span>
          <span className="sweep-hud-sig">{scenario.id}</span>
        </div>

        <div className="sweep-hud-detail">{meta.getDetail(scenario)}</div>

        <div className="sweep-steps" aria-hidden="true">
          {STEPS.map((label, idx) => {
            const state =
              idx < meta.doneCount ? 'done' : idx === meta.activeStep ? 'active' : 'wait'
            return (
              <span key={label} className={`sweep-step is-${state}`}>
                <span>{idx < meta.doneCount ? '✓' : `0${idx + 1}`}</span>
                <span>{label}</span>
              </span>
            )
          })}
        </div>

        <div className="sweep-bar">
          <div className="sweep-bar-fill" style={{ width: `${meta.progress}%` }} />
        </div>
      </aside>
    </>
  )
}
