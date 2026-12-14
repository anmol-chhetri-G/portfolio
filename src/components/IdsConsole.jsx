import { useEffect, useState } from 'react'
import { profile } from '../data/portfolio'

const IDS_SCENARIOS = {
  portscan: {
    label: 'SYN Scan',
    sub: 'Port probe',
    latency: '4.8ms',
    lines: [
      { tone: 'muted', text: '[PKT] 192.168.1.44 -> 10.0.0.12 TCP SYN sweep (22,80,443,8080)' },
      { tone: 'accent', text: '[ALERT] Signature match: PORT_SCAN_SYN_BURST (conf: 98%)' },
      { tone: 'ok', text: '[CORRELATOR] Grouped 14 probes into 1 incident · FP suppressed' },
      { tone: 'muted', text: '[ACTION] Dispatched to Splunk / Wazuh pipeline in 4.8ms' },
    ],
  },
  bruteforce: {
    label: 'SSH Brute',
    sub: 'Auth flood',
    latency: '7.1ms',
    lines: [
      { tone: 'muted', text: '[PKT] 45.33.12.9 -> 10.0.0.12:22 SSH failed auth x18 in 6s' },
      { tone: 'alert', text: '[CRITICAL] Signature match: SSH_BRUTE_FORCE_THRESHOLD' },
      { tone: 'ok', text: '[CORRELATOR] Pattern matched against auth logs · Escalated L1' },
      { tone: 'muted', text: '[ACTION] Mitigation rule queued · Detection latency 7.1ms' },
    ],
  },
  normal: {
    label: 'Benign',
    sub: 'FP filter',
    latency: '3.2ms',
    lines: [
      { tone: 'muted', text: '[PKT] 10.0.0.5 -> 10.0.0.12:443 TLS 1.3 keep-alive burst' },
      { tone: 'ok', text: '[CORRELATOR] Baseline filter matched (−40% false-positive engine)' },
      { tone: 'muted', text: '[STATUS] Suppressed benign spike · Zero analyst alert fatigue' },
      { tone: 'muted', text: '[TELEMETRY] Raw socket loop healthy · 3.2ms avg' },
    ],
  },
}

const CLI_OUTPUTS = {
  whoami: [
    '$ whoami',
    `name: ${profile.name}`,
    `role: ${profile.currently.line1}`,
    'siem: Splunk · Elastic · Wazuh',
    'code: Python · Rust · C · Bash',
    'degree: BSc (Hons) Ethical Hacking & Cybersecurity',
  ],
  siem: [
    '$ cat /etc/siem-stack.conf',
    'platforms: Splunk, Elastic, Wazuh, TheHive',
    'pipeline: Raw packet sniff -> alert correlation -> rule tuning',
    'labs: TryHackMe · Hack The Box',
  ],
  projects: [
    '$ ls -la ~/security-tools/',
    '01. network-ids (<10ms raw sockets, -40% false positives)',
    '02. steg-doc (Adaptive 1-4 bpp LSB, encryption, CRC32)',
    '03. input-event-logger (/dev/input select(), Wayland & X11, CI)',
    '04. password-manager (Salted KDF local vault hygiene)',
  ],
  certs: [
    '$ verify-certs --status',
    '[OK] MCBTA — CyberWarfare Labs',
    '[OK] SOC Analyst Level 1 — InfoSecLabs',
    '[OK] CORE — Hackviser',
  ],
  contact: [
    '$ echo $CONTACT',
    `email: ${profile.email}`,
    `domain: https://${profile.domain}`,
    `location: ${profile.location}`,
  ],
}

export default function IdsConsole({ onReplayLoader }) {
  const [mode, setMode] = useState('cli')
  const [scenarioKey, setScenarioKey] = useState('portscan')
  const [cliCmd, setCliCmd] = useState('whoami')
  const [typedCount, setTypedCount] = useState(0)

  const cliLines = CLI_OUTPUTS[cliCmd]
  const totalChars = cliLines.join('\n').length
  const reducedMotion =
    typeof window !== 'undefined' &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches

  useEffect(() => {
    if (mode !== 'cli' || reducedMotion) return

    const timer = window.setInterval(() => {
      setTypedCount((prev) => {
        if (prev >= totalChars) {
          window.clearInterval(timer)
          return totalChars
        }
        return prev + 4
      })
    }, 16)

    return () => window.clearInterval(timer)
  }, [cliCmd, mode, totalChars, reducedMotion])

  const effectiveCount = reducedMotion ? totalChars : typedCount
  const renderedCliLines = []
  let remaining = effectiveCount
  for (const line of cliLines) {
    if (remaining <= 0) break
    renderedCliLines.push(line.slice(0, remaining))
    remaining -= line.length + 1
  }

  const activeScenario = IDS_SCENARIOS[scenarioKey]

  return (
    <div className="console-shell">
      <div className="console-head">
        <div className="console-title">
          <span className="console-dot" />
          <span>anmol@soc-engine:~</span>
        </div>
        <div className="console-tabs" role="group" aria-label="Console mode">
          <button
            type="button"
            className="sim-tab"
            aria-pressed={mode === 'cli'}
            onClick={() => {
              setMode('cli')
              setTypedCount(0)
            }}
          >
            CLI Info
          </button>
          <button
            type="button"
            className="sim-tab"
            aria-pressed={mode === 'ids'}
            onClick={() => setMode('ids')}
          >
            IDS Sim
          </button>
        </div>
      </div>

      {mode === 'cli' ? (
        <>
          <div className="console-meta">
            <span>INTERACTIVE ANALYST SHELL</span>
            <span className="latency-badge">TTY // READY</span>
          </div>
          <div className="console-screen" aria-live="polite">
            {renderedCliLines.map((line, idx) => {
              const parts = line.split(': ')
              const isPrompt = idx === 0
              return (
                <div
                  key={`${cliCmd}-${idx}`}
                  className={`console-line ${isPrompt ? 'console-line--muted' : ''}`}
                >
                  {!isPrompt && parts.length > 1 ? (
                    <>
                      <span className="console-line--accent">{parts[0]}:</span>{' '}
                      {parts.slice(1).join(': ')}
                    </>
                  ) : (
                    line
                  )}
                  {idx === renderedCliLines.length - 1 && (
                    <span className="console-cursor" aria-hidden="true" />
                  )}
                </div>
              )
            })}
          </div>
          <div className="console-controls">
            {Object.keys(CLI_OUTPUTS).map((cmd) => (
              <button
                key={cmd}
                type="button"
                className={`console-btn${cliCmd === cmd ? ' active' : ''}`}
                onClick={() => {
                  setCliCmd(cmd)
                  setTypedCount(0)
                }}
              >
                {cmd}
              </button>
            ))}
            {onReplayLoader && (
              <button type="button" className="console-btn" onClick={onReplayLoader}>
                talon-boot
              </button>
            )}
          </div>
        </>
      ) : (
        <>
          <div className="console-meta">
            <span>LIVE PACKET CORRELATION DEMO</span>
            <span className="latency-badge">{activeScenario.latency}</span>
          </div>
          <div className="console-screen" aria-live="polite">
            {activeScenario.lines.map((line, i) => (
              <div key={`${scenarioKey}-${i}`} className={`console-line console-line--${line.tone}`}>
                {line.text}
              </div>
            ))}
          </div>
          <div className="console-sim-grid">
            {Object.entries(IDS_SCENARIOS).map(([key, sc]) => (
              <button
                key={key}
                type="button"
                className={`console-btn${scenarioKey === key ? ' active' : ''}`}
                onClick={() => setScenarioKey(key)}
              >
                <strong>{sc.label}</strong>
                <span>{sc.sub}</span>
              </button>
            ))}
          </div>
        </>
      )}
    </div>
  )
}
