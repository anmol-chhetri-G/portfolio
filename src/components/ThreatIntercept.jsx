import { useCallback, useEffect, useRef, useState } from 'react'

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

function measureHeroCornerAnchor() {
  const stageEl = document.querySelector('.dossier-stage')
  const appEl = document.querySelector('.app')
  if (!stageEl || !appEl) return null

  const rect = stageEl.getBoundingClientRect()
  if (rect.width < 120 || rect.bottom < 180 || rect.top > window.innerHeight - 80) {
    return null
  }

  const appRect = appEl.getBoundingClientRect()
  return {
    mode: 'hero',
    left: Math.round(rect.right - 84 - appRect.left),
    top: Math.round(rect.top - appRect.top + 10),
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
 * 6-second automated/on-demand Blue Team IP anomaly spawn & catch HUD.
 * Anchors the bug in the right corner of the Hero card (static on scroll)
 * when visible, or top-right viewport fallback when scrolled elsewhere.
 */
export default function ThreatIntercept({ ready, externalTriggerKey = 0 }) {
  const [phase, setPhase] = useState('idle')
  const [scenarioIdx, setScenarioIdx] = useState(0)
  const [anchor, setAnchor] = useState(null)
  const [nearFooter, setNearFooter] = useState(false)
  const timersRef = useRef([])
  const autoRanRef = useRef(false)
  const runCountRef = useRef(0)

  const clearTimers = useCallback(() => {
    for (const id of timersRef.current) {
      window.clearTimeout(id)
    }
    timersRef.current = []
  }, [])

  const launchSweep = useCallback(() => {
    clearTimers()
    setScenarioIdx(runCountRef.current % SCENARIOS.length)
    runCountRef.current += 1
    setAnchor(measureHeroCornerAnchor())
    setPhase('spawn')

    timersRef.current = [
      window.setTimeout(() => setPhase('alert'), TIMINGS.alertMs),
      window.setTimeout(() => setPhase('contain'), TIMINGS.containMs),
      window.setTimeout(() => setPhase('secure'), TIMINGS.secureMs),
      window.setTimeout(() => setPhase('exiting'), TIMINGS.exitMs),
      window.setTimeout(() => setPhase('idle'), TIMINGS.doneMs),
    ]
  }, [clearTimers])

  // Auto-run once shortly after initial boot settles (skipped under reduced motion).
  useEffect(() => {
    if (!ready || autoRanRef.current) return
    autoRanRef.current = true

    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    if (reducedMotion) return

    const bootTimer = window.setTimeout(() => {
      launchSweep()
    }, 1050)
    return () => window.clearTimeout(bootTimer)
  }, [ready, launchSweep])

  // Support external triggers (e.g., Footer button).
  useEffect(() => {
    if (externalTriggerKey > 0) {
      launchSweep()
    }
  }, [externalTriggerKey, launchSweep])

  // Expose a global helper so the activity can also be spawned programmatically.
  useEffect(() => {
    window.spawnSecurityActivity = launchSweep
    return () => {
      clearTimers()
      if (window.spawnSecurityActivity === launchSweep) {
        delete window.spawnSecurityActivity
      }
    }
  }, [launchSweep, clearTimers])

  // Hide the bottom-left pill while the footer (which has its own button) is visible.
  useEffect(() => {
    const footer = document.querySelector('footer')
    if (!footer) return
    const observer = new IntersectionObserver(
      ([entry]) => setNearFooter(entry.isIntersecting),
      { threshold: 0.05 },
    )
    observer.observe(footer)
    return () => observer.disconnect()
  }, [])

  const active = phase !== 'idle'
  const meta = PHASE_META[phase]
  const scenario = SCENARIOS[scenarioIdx]
  const isHeroPinned = anchor?.mode === 'hero'

  return (
    <>
      <button
        type="button"
        className={`sweep-trigger${active ? ' is-active' : ''}${nearFooter ? ' is-hidden' : ''}`}
        data-phase={phase}
        onClick={launchSweep}
        aria-label={active ? `Threat sweep active: ${phase}` : 'Spawn anomaly and run 6s SOC security sweep'}
      >
        <span className="sweep-trigger-dot" aria-hidden="true" />
        <span>{active ? `SOC: ${phase.toUpperCase()}` : 'Run SOC Sweep'}</span>
      </button>

      {active && (
        <>
          <div
            className={`sweep-stage${isHeroPinned ? ' is-hero-pinned' : ''}`}
            data-phase={phase}
            aria-hidden="true"
          >
            <div
              className="sweep-actor"
              style={
                isHeroPinned
                  ? { left: `${anchor.left}px`, top: `${anchor.top}px`, right: 'auto' }
                  : undefined
              }
            >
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
                {phase === 'contain' || phase === 'secure' || phase === 'exiting'
                  ? 'CONTAINED · SAFE'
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
      )}
    </>
  )
}
