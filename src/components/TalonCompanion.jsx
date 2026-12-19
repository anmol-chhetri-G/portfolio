import { useCallback, useEffect, useId, useRef, useState } from 'react'
import '../styles/talon-companion.css'

const IDLE_BEHAVIORS = [
  { id: 'blink', duration: 600 },
  { id: 'head-tilt', duration: 1750 },
  { id: 'look-around', duration: 1850 },
  { id: 'wing-ruffle', duration: 1000 },
  { id: 'chirp', duration: 900 },
  { id: 'puff', duration: 1550 },
]

const VICTORY_TAGS = [
  'BUG TORCHED',
  'THREAT NEUTRALIZED',
  '0-DAY ROASTED',
  'MALWARE INCINERATED',
]

function isReducedMotion() {
  try {
    return window.matchMedia('(prefers-reduced-motion: reduce)').matches
  } catch {
    return false
  }
}

function ChibiTalonflameSvg({ uid }) {
  return (
    <svg
      viewBox="0 0 220 220"
      width="100%"
      height="100%"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
    >
      <defs>
        <radialGradient id={`ember_${uid}`} cx="50%" cy="54%" r="48%">
          <stop offset="0%" stopColor="#ff7b1c" stopOpacity="0.56" />
          <stop offset="65%" stopColor="#e84824" stopOpacity="0.16" />
          <stop offset="100%" stopColor="#e84824" stopOpacity="0" />
        </radialGradient>
        <linearGradient id={`hood_${uid}`} x1="50%" y1="10%" x2="50%" y2="100%">
          <stop offset="0%" stopColor="#ff6633" />
          <stop offset="52%" stopColor="#e84824" />
          <stop offset="100%" stopColor="#c43016" />
        </linearGradient>
        <linearGradient id={`belly_${uid}`} x1="50%" y1="0%" x2="50%" y2="100%">
          <stop offset="0%" stopColor="#d8dfe8" />
          <stop offset="65%" stopColor="#b8c3d0" />
          <stop offset="100%" stopColor="#9aa7b8" />
        </linearGradient>
        <linearGradient id={`wingDark_${uid}`} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#313f50" />
          <stop offset="100%" stopColor="#151d28" />
        </linearGradient>
        <clipPath id={`eyeClipL_${uid}`}>
          <path d="M71 91 L95.5 96.8 C93.5 105.5 83.5 108 75.5 104.5 C71 102 69.8 96.5 71 91 Z" />
        </clipPath>
        <clipPath id={`eyeClipR_${uid}`}>
          <path d="M149 91 L124.5 96.8 C126.5 105.5 136.5 108 144.5 104.5 C149 102 150.2 96.5 149 91 Z" />
        </clipPath>
      </defs>

      <circle cx="110" cy="112" r="98" fill="#0a1c2b" />
      <circle cx="110" cy="112" r="88" stroke="#163b57" strokeWidth="1.5" />
      <circle cx="110" cy="112" r="98" stroke="#f99d1b" strokeWidth="2.6" strokeOpacity="0.88" />
      <ellipse className="tc-glow" cx="110" cy="120" rx="64" ry="56" fill={`url(#ember_${uid})`} />

      <g className="tc-body-group">
        <g className="tc-tail">
          <path
            d="M122 155 L178 175 L160 180 L170 193 L134 176 L118 166 Z"
            fill="#171f2a"
            stroke="#080e16"
            strokeWidth="2"
            strokeLinejoin="round"
          />
          <path d="M134 161 L146 165 L142 172 L130 167 Z" fill="#f7c948" />
          <path d="M150 167 L163 172 L158 178 L146 173 Z" fill="#f99d1b" />
          <path d="M142 175 L155 181 L150 186 L138 179 Z" fill="#f7c948" />
        </g>

        <g className="tc-wing-l">
          <path
            d="M76 124 C53 122 36 135 28 156 C40 158 50 153 58 147 C49 158 44 166 43 172 C57 170 69 160 79 147 Z"
            fill={`url(#wingDark_${uid})`}
            stroke="#0a121c"
            strokeWidth="2"
            strokeLinejoin="round"
          />
          <path d="M74 132 C60 135 48 142 39 152 C51 153 63 148 74 142 Z" fill="#c2cbd6" />
          <ellipse cx="56" cy="145" rx="4.2" ry="2.4" transform="rotate(-24 56 145)" fill="#f05a28" />
          <ellipse cx="66" cy="152" rx="3.8" ry="2.2" transform="rotate(-28 66 152)" fill="#f99d1b" />
          <path
            d="M78 122 C63 121 51 128 45 139 C56 141 68 137 78 133 Z"
            fill={`url(#hood_${uid})`}
            stroke="#0a121c"
            strokeWidth="1.6"
            strokeLinejoin="round"
          />
        </g>

        <g className="tc-wing-r">
          <path
            d="M144 124 C167 122 184 135 192 156 C180 158 170 153 162 147 C171 158 176 166 177 172 C163 170 151 160 141 147 Z"
            fill={`url(#wingDark_${uid})`}
            stroke="#0a121c"
            strokeWidth="2"
            strokeLinejoin="round"
          />
          <path d="M146 132 C160 135 172 142 181 152 C169 153 157 148 146 142 Z" fill="#c2cbd6" />
          <ellipse cx="164" cy="145" rx="4.2" ry="2.4" transform="rotate(24 164 145)" fill="#f05a28" />
          <ellipse cx="154" cy="152" rx="3.8" ry="2.2" transform="rotate(28 154 152)" fill="#f99d1b" />
          <path
            d="M142 122 C157 121 169 128 175 139 C164 141 152 137 142 133 Z"
            fill={`url(#hood_${uid})`}
            stroke="#0a121c"
            strokeWidth="1.6"
            strokeLinejoin="round"
          />
        </g>

        <g>
          <path
            d="M72 122 C67 154 81 177 110 177 C139 177 153 154 148 122 Z"
            fill={`url(#belly_${uid})`}
            stroke="#0a121c"
            strokeWidth="2.2"
          />
          <ellipse cx="110" cy="152" rx="22" ry="18" fill="#e6ecf2" opacity="0.45" />
          <ellipse cx="91" cy="147" rx="4.2" ry="6.2" transform="rotate(-14 91 147)" fill="#f05a28" />
          <ellipse cx="110" cy="153" rx="4.6" ry="6.8" fill="#e84824" />
          <ellipse cx="129" cy="147" rx="4.2" ry="6.2" transform="rotate(14 129 147)" fill="#f05a28" />
          <ellipse cx="99" cy="164" rx="3.4" ry="4.8" transform="rotate(-8 99 164)" fill="#f99d1b" />
          <ellipse cx="121" cy="164" rx="3.4" ry="4.8" transform="rotate(8 121 164)" fill="#f99d1b" />
          <g strokeLinejoin="round" strokeLinecap="round">
            <path d="M93 173 L88 182 M96 174 L95 184 M99 173 L102 182" stroke="#f7c948" strokeWidth="4.2" />
            <path d="M121 173 L118 182 M124 174 L125 184 M127 173 L132 182" stroke="#f7c948" strokeWidth="4.2" />
            <circle cx="88" cy="183" r="1.5" fill="#18222e" />
            <circle cx="95" cy="185" r="1.5" fill="#18222e" />
            <circle cx="102" cy="183" r="1.5" fill="#18222e" />
            <circle cx="118" cy="183" r="1.5" fill="#18222e" />
            <circle cx="125" cy="185" r="1.5" fill="#18222e" />
            <circle cx="132" cy="183" r="1.5" fill="#18222e" />
          </g>
        </g>

        <g className="tc-head-group">
          <g className="tc-crest">
            <path
              d="M95 54 C101 28 124 14 150 17 C134 28 125 40 120 56 Z"
              fill={`url(#hood_${uid})`}
              stroke="#0a121c"
              strokeWidth="2.1"
              strokeLinejoin="round"
            />
            <path
              d="M104 47 C110 31 124 22 140 21 C128 29 120 38 115 48 Z"
              fill="#ff9e64"
              opacity="0.55"
            />
          </g>

          <g>
            <path
              d="M58 95 C58 61 79 45 110 45 C141 45 162 61 162 95 C162 113 153 125 142 131 L134 139 L126 131 L118 142 L110 132 L102 142 L94 131 L86 139 L78 131 C67 125 58 113 58 95 Z"
              fill={`url(#hood_${uid})`}
              stroke="#0a121c"
              strokeWidth="2.4"
              strokeLinejoin="round"
            />
            <ellipse cx="110" cy="59" rx="25" ry="8" fill="#ff9666" opacity="0.38" />
            <ellipse className="tc-blush" cx="73" cy="112" rx="9" ry="5.5" fill="#ffb86c" />
            <ellipse className="tc-blush" cx="147" cy="112" rx="9" ry="5.5" fill="#ffb86c" />
          </g>

          <g>
            <path
              d="M51 84 L99 95.5 L97 105 C88 112 73 111 64 103 C58 98 54 91 51 84 Z"
              fill="#181f29"
              stroke="#080d14"
              strokeWidth="1.8"
              strokeLinejoin="round"
            />
            <path
              d="M169 84 L121 95.5 L123 105 C132 112 147 111 156 103 C162 98 166 91 169 84 Z"
              fill="#181f29"
              stroke="#080d14"
              strokeWidth="1.8"
              strokeLinejoin="round"
            />

            <g className="tc-eyes-normal">
              <path
                d="M62 88 L97 96.5 C95.5 107.5 83.5 111 73.5 106.8 C67.5 104 65.5 97.5 66.5 92.5 Z"
                fill="#f7d136"
                stroke="#0d141d"
                strokeWidth="1.5"
                strokeLinejoin="round"
              />
              <path
                d="M71 91 L95.5 96.8 C93.5 105.5 83.5 108 75.5 104.5 C71 102 69.8 96.5 71 91 Z"
                fill="#f6f8fc"
                stroke="#121923"
                strokeWidth="1.4"
                strokeLinejoin="round"
              />
              <g clipPath={`url(#eyeClipL_${uid})`}>
                <g className="tc-pupil-g">
                  <ellipse cx="84.5" cy="98" rx="6.2" ry="7.4" fill="#2b3344" />
                  <ellipse cx="84.5" cy="98" rx="3.4" ry="4.5" fill="#0d121a" />
                  <circle cx="82.2" cy="95.4" r="2.1" fill="#ffffff" />
                  <circle cx="86.8" cy="100.4" r="1.1" fill="#4cc9f0" />
                </g>
              </g>
              <path d="M51 84 L99 95.5" stroke="#0a121c" strokeWidth="2.6" strokeLinecap="round" />

              <path
                d="M158 88 L123 96.5 C124.5 107.5 136.5 111 146.5 106.8 C152.5 104 154.5 97.5 153.5 92.5 Z"
                fill="#f7d136"
                stroke="#0d141d"
                strokeWidth="1.5"
                strokeLinejoin="round"
              />
              <path
                d="M149 91 L124.5 96.8 C126.5 105.5 136.5 108 144.5 104.5 C149 102 150.2 96.5 149 91 Z"
                fill="#f6f8fc"
                stroke="#121923"
                strokeWidth="1.4"
                strokeLinejoin="round"
              />
              <g clipPath={`url(#eyeClipR_${uid})`}>
                <g className="tc-pupil-g">
                  <ellipse cx="135.5" cy="98" rx="6.2" ry="7.4" fill="#2b3344" />
                  <ellipse cx="135.5" cy="98" rx="3.4" ry="4.5" fill="#0d121a" />
                  <circle cx="133.2" cy="95.4" r="2.1" fill="#ffffff" />
                  <circle cx="137.8" cy="100.4" r="1.1" fill="#4cc9f0" />
                </g>
              </g>
              <path d="M169 84 L121 95.5" stroke="#0a121c" strokeWidth="2.6" strokeLinecap="round" />

              <g clipPath={`url(#eyeClipL_${uid})`}>
                <rect className="tc-eyelids" x="68" y="89" width="30" height="22" fill="#181f29" />
              </g>
              <g clipPath={`url(#eyeClipR_${uid})`}>
                <rect className="tc-eyelids" x="122" y="89" width="30" height="22" fill="#181f29" />
              </g>
            </g>

            <g className="tc-eyes-happy">
              <path d="M71 101 Q83 90 95 101" stroke="#ffd166" strokeWidth="4.2" strokeLinecap="round" fill="none" />
              <path d="M125 101 Q137 90 149 101" stroke="#ffd166" strokeWidth="4.2" strokeLinecap="round" fill="none" />
            </g>
          </g>

          <g>
            <path
              className="tc-beak-lower"
              d="M104 109 L116 109 L110 119 Z"
              fill="#151d28"
              stroke="#0a121c"
              strokeWidth="1.4"
              strokeLinejoin="round"
            />
            <path
              d="M101 103 C104 99 116 99 119 103 C116 106 104 106 101 103 Z"
              fill="#f7c948"
              stroke="#0a121c"
              strokeWidth="1.5"
              strokeLinejoin="round"
            />
            <path
              d="M101 104 L119 104 C118 113 114 119 110 122 C106 119 102 113 101 104 Z"
              fill="#233040"
              stroke="#0a121c"
              strokeWidth="1.8"
              strokeLinejoin="round"
            />
            <path d="M105 106 L110 116 L108 106 Z" fill="#526880" opacity="0.7" />
            <circle className="tc-charge-orb" cx="110" cy="113" r="8.5" fill="#fff3b0" />
            <circle className="tc-charge-orb" cx="110" cy="113" r="14" fill="#ff6b2b" opacity="0.45" />
          </g>
        </g>
      </g>

      <g className="tc-sparks">
        <circle className="tc-spark" cx="44" cy="118" r="3.4" fill="#ffd166" />
        <circle className="tc-spark" cx="176" cy="115" r="3.2" fill="#f99d1b" style={{ animationDelay: '0.08s' }} />
        <circle className="tc-spark" cx="62" cy="84" r="2.6" fill="#ff6633" style={{ animationDelay: '0.16s' }} />
        <circle className="tc-spark" cx="164" cy="88" r="2.8" fill="#ffd166" style={{ animationDelay: '0.12s' }} />
      </g>

      <g className="tc-pet-hearts">
        <path
          className="tc-heart-float"
          d="M156 58 C156 54 161 52 164 55 C167 52 172 54 172 58 C172 63 164 68 164 68 C164 68 156 63 156 58 Z"
          fill="#ff7b54"
        />
        <circle className="tc-heart-float" cx="56" cy="64" r="3.2" fill="#ffd166" style={{ animationDelay: '0.35s' }} />
        <circle className="tc-heart-float" cx="174" cy="78" r="2.4" fill="#4cc9f0" style={{ animationDelay: '0.65s' }} />
      </g>
    </svg>
  )
}

/**
 * Persistent bottom-right chibi Talonflame companion.
 * Runs calm random idle behaviors, loves hover head-scritches, doubles as the
 * future AI-chat launcher, and synchronizes live eye tracking + Flamethrower FX
 * directly with ThreatIntercept's bug sweep phases.
 */
export default function TalonCompanion({ visible = false, sweepPhase = 'idle' }) {
  const uid = useId().replace(/:/g, '')
  const [bubbleOpen, setBubbleOpen] = useState(false)
  const [activeAnim, setActiveAnim] = useState('')
  const [victoryTag, setVictoryTag] = useState(null)

  const rootRef = useRef(null)
  const floatRef = useRef(null)
  const launcherRef = useRef(null)
  const canvasRef = useRef(null)

  const hoveredRef = useRef(false)
  const idleTimerRef = useRef(0)
  const clearAnimTimerRef = useRef(0)
  const bubbleTimerRef = useRef(0)
  const tagTimerRef = useRef(0)
  const lastIdleRef = useRef('')
  const lastTargetRef = useRef({ x: 0, y: 0, valid: false })
  const phaseRef = useRef(sweepPhase)
  const prevPhaseRef = useRef('idle')
  const particlesRef = useRef([])
  const fxRafRef = useRef(0)
  const blastStartRef = useRef(0)
  const chargeStartRef = useRef(0)
  const tagCounterRef = useRef(0)

  const isCombat =
    sweepPhase === 'spawn' || sweepPhase === 'alert' || sweepPhase === 'contain'

  useEffect(() => {
    phaseRef.current = sweepPhase
  }, [sweepPhase])

  const triggerAnim = useCallback((id, duration) => {
    window.clearTimeout(clearAnimTimerRef.current)
    setActiveAnim('')
    window.requestAnimationFrame(() => {
      setActiveAnim(id)
    })
    if (duration > 0) {
      clearAnimTimerRef.current = window.setTimeout(() => {
        setActiveAnim((prev) => (prev === id ? '' : prev))
      }, duration)
    }
  }, [])

  // Calm random idle engine (paused while hidden, hovering, in combat, or reduced motion).
  useEffect(() => {
    if (!visible || isCombat || isReducedMotion()) {
      window.clearTimeout(idleTimerRef.current)
      return undefined
    }

    let cancelled = false

    const scheduleNext = (delayMs) => {
      window.clearTimeout(idleTimerRef.current)
      idleTimerRef.current = window.setTimeout(() => {
        if (cancelled) return
        if (!document.hidden && !hoveredRef.current && phaseRef.current === 'idle') {
          const pool = IDLE_BEHAVIORS.filter((item) => item.id !== lastIdleRef.current)
          const pick = pool[Math.floor(Math.random() * pool.length)]
          lastIdleRef.current = pick.id
          triggerAnim(pick.id, pick.duration)
        }
        scheduleNext(3200 + Math.random() * 2800)
      }, delayMs)
    }

    scheduleNext(950)

    return () => {
      cancelled = true
      window.clearTimeout(idleTimerRef.current)
    }
  }, [visible, isCombat, triggerAnim])

  // Sync eye-tracking, Flamethrower beam, impact fireball, and pop burst with ThreatIntercept.
  useEffect(() => {
    const prevPhase = prevPhaseRef.current
    prevPhaseRef.current = sweepPhase

    const floatEl = floatRef.current
    const clearAimVars = () => {
      if (!floatEl) return
      floatEl.style.removeProperty('--look-x')
      floatEl.style.removeProperty('--look-y')
      floatEl.style.removeProperty('--aim-dir')
    }

    if (!visible || isReducedMotion()) {
      window.cancelAnimationFrame(fxRafRef.current)
      fxRafRef.current = 0
      particlesRef.current = []
      const ctx = canvasRef.current?.getContext('2d')
      if (ctx) ctx.clearRect(0, 0, window.innerWidth, window.innerHeight)
      clearAimVars()
      return undefined
    }

    let pendingSecureBurst = false
    if (sweepPhase === 'spawn') {
      window.clearTimeout(clearAnimTimerRef.current)
      chargeStartRef.current = 0
      blastStartRef.current = 0
      particlesRef.current = []
    } else if (sweepPhase === 'alert') {
      window.clearTimeout(clearAnimTimerRef.current)
      chargeStartRef.current = performance.now()
    } else if (sweepPhase === 'contain') {
      window.clearTimeout(clearAnimTimerRef.current)
      blastStartRef.current = performance.now()
    } else if (sweepPhase === 'secure' && prevPhase !== 'secure') {
      clearAimVars()
      pendingSecureBurst = true
    } else if (sweepPhase === 'idle' && particlesRef.current.length === 0) {
      clearAimVars()
      return undefined
    }

    const shouldCloseBubble =
      sweepPhase === 'spawn' || sweepPhase === 'alert' || sweepPhase === 'contain'

    const syncUiRaf =
      pendingSecureBurst || shouldCloseBubble
        ? window.requestAnimationFrame(() => {
            if (shouldCloseBubble) {
              setBubbleOpen(false)
              setActiveAnim('')
            }
            if (pendingSecureBurst) {
              triggerAnim('chirp', 900)
              if (lastTargetRef.current.valid) {
                const { x: tx, y: ty } = lastTargetRef.current
                const clampedX = Math.max(82, Math.min(window.innerWidth - 82, tx))
                const clampedY = Math.max(76, Math.min(window.innerHeight - 96, ty - 10))
                tagCounterRef.current += 1
                setVictoryTag({
                  id: tagCounterRef.current,
                  text: VICTORY_TAGS[(tagCounterRef.current - 1) % VICTORY_TAGS.length],
                  x: clampedX,
                  y: clampedY,
                })
                window.clearTimeout(tagTimerRef.current)
                tagTimerRef.current = window.setTimeout(() => setVictoryTag(null), 1300)
              }
            }
          })
        : 0

    if (pendingSecureBurst && lastTargetRef.current.valid) {
      const { x: tx, y: ty } = lastTargetRef.current
      const burst = particlesRef.current
      for (let i = 0; i < 28; i += 1) {
        const angle = Math.random() * Math.PI * 2
        const speed = 1.6 + Math.random() * 4.8
        burst.push({
          x: tx,
          y: ty,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed,
          r: 2.2 + Math.random() * 4.4,
          life: 0,
          maxLife: 0.45 + Math.random() * 0.4,
          type: i % 3 === 0 ? 'smoke' : 'spark',
          wobble: 0,
        })
      }
    }

    if (fxRafRef.current) {
      return () => {
        if (syncUiRaf) window.cancelAnimationFrame(syncUiRaf)
      }
    }

    let lastTs = performance.now()
    const renderLoop = (now) => {
      fxRafRef.current = 0
      const dtSec = Math.min(0.05, Math.max(0.008, (now - lastTs) / 1000))
      lastTs = now

      const canvas = canvasRef.current
      const launcher = launcherRef.current
      const currentPhase = phaseRef.current
      if (!canvas || !launcher) return

      const dpr = Math.min(window.devicePixelRatio || 1, 2)
      const viewW = window.innerWidth
      const viewH = window.innerHeight
      const desiredW = Math.max(1, Math.floor(viewW * dpr))
      const desiredH = Math.max(1, Math.floor(viewH * dpr))
      if (canvas.width !== desiredW || canvas.height !== desiredH) {
        canvas.width = desiredW
        canvas.height = desiredH
      }

      const ctx = canvas.getContext('2d')
      if (!ctx) return
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
      ctx.clearRect(0, 0, viewW, viewH)

      const hostRect = launcher.getBoundingClientRect()
      const originX = hostRect.left + hostRect.width * 0.5
      const originY = hostRect.top + hostRect.height * 0.514

      const actorEl = document.querySelector('.sweep-actor')
      if (actorEl && (currentPhase === 'spawn' || currentPhase === 'alert' || currentPhase === 'contain')) {
        const rect = actorEl.getBoundingClientRect()
        if (rect.width > 0 && rect.height > 0) {
          lastTargetRef.current = {
            x: rect.left + rect.width / 2,
            y: rect.top + rect.height / 2,
            valid: true,
          }
        }
      }

      const { x: targetX, y: targetY, valid: hasTarget } = lastTargetRef.current
      const dx = targetX - originX
      const dy = targetY - originY
      const dist = Math.hypot(dx, dy) || 1
      const ux = dx / dist
      const uy = dy / dist
      const px = -uy
      const py = ux

      if (
        hasTarget &&
        floatRef.current &&
        (currentPhase === 'spawn' || currentPhase === 'alert' || currentPhase === 'contain')
      ) {
        const lookX = Math.max(-3.2, Math.min(3.2, ux * 3.4))
        const lookY = Math.max(-2.1, Math.min(2.1, uy * 2.2))
        floatRef.current.style.setProperty('--look-x', `${lookX.toFixed(2)}px`)
        floatRef.current.style.setProperty('--look-y', `${lookY.toFixed(2)}px`)
        floatRef.current.style.setProperty('--aim-dir', dx >= 0 ? '1' : '-1')
      }

      // Phase: alert -> compact beak charge glow offset toward target so eyes stay readable
      const isMobile = viewW <= 768
      const nozzleX = originX + ux * (isMobile ? 9 : 11)
      const nozzleY = originY + uy * (isMobile ? 9 : 11)

      if (currentPhase === 'alert') {
        const elapsedCharge = chargeStartRef.current ? now - chargeStartRef.current : 0
        const chargePct = Math.min(1, elapsedCharge / 1150)
        const baseR = isMobile ? 5.5 : 7
        const maxGrow = isMobile ? 5.5 : 7
        const r = baseR + chargePct * maxGrow + Math.sin(now * 0.028) * 1.2
        const grad = ctx.createRadialGradient(nozzleX, nozzleY, 1, nozzleX, nozzleY, r)
        grad.addColorStop(0, 'rgba(255, 252, 224, 0.96)')
        grad.addColorStop(0.5, 'rgba(249, 157, 27, 0.78)')
        grad.addColorStop(1, 'rgba(232, 72, 36, 0)')
        ctx.fillStyle = grad
        ctx.beginPath()
        ctx.arc(nozzleX, nozzleY, r, 0, Math.PI * 2)
        ctx.fill()
      }

      // Phase: contain -> tapered undulating Flamethrower stream from beak nozzle -> bug
      const particles = particlesRef.current
      if (currentPhase === 'contain' && hasTarget) {
        const elapsedBlast = blastStartRef.current ? now - blastStartRef.current : 0
        const reach = Math.min(1, elapsedBlast / 240)
        const beamDx = targetX - nozzleX
        const beamDy = targetY - nozzleY

        for (let k = 0; k < 4; k += 1) {
          const speed = dist * (2.2 + Math.random() * 1.2)
          const spread = (Math.random() - 0.5) * 14
          particles.push({
            x: nozzleX + px * (Math.random() - 0.5) * 4,
            y: nozzleY + py * (Math.random() - 0.5) * 4,
            vx: (ux * speed + px * spread * 0.4) * 0.016,
            vy: (uy * speed + py * spread * 0.4) * 0.016,
            r: (isMobile ? 4 : 5.5) + Math.random() * (isMobile ? 4.5 : 6.5),
            life: 0,
            maxLife: 0.28 + Math.random() * 0.2,
            type: Math.random() < 0.3 ? 'spark' : 'flame',
            wobble: Math.random() * Math.PI * 2,
          })
        }

        const segs = 18
        const layers = [
          { minW: isMobile ? 6 : 8, maxW: isMobile ? 20 : 28, color: 'rgba(232, 72, 36, 0.54)', amp: 8.5 },
          { minW: isMobile ? 4 : 5, maxW: isMobile ? 12 : 17, color: 'rgba(249, 157, 27, 0.84)', amp: 5.5 },
          { minW: isMobile ? 2 : 2.5, maxW: isMobile ? 5.5 : 8, color: 'rgba(255, 248, 214, 0.96)', amp: 3 },
        ]

        layers.forEach((layer, li) => {
          for (let i = 0; i < segs; i += 1) {
            const f0 = (i / segs) * reach
            const f1 = ((i + 1) / segs) * reach
            const w0 =
              Math.sin(f0 * 12 - now * 0.028 + li * 1.4) *
              layer.amp *
              Math.sin(f0 * Math.PI)
            const w1 =
              Math.sin(f1 * 12 - now * 0.028 + li * 1.4) *
              layer.amp *
              Math.sin(f1 * Math.PI)
            ctx.beginPath()
            ctx.moveTo(nozzleX + beamDx * f0 + px * w0, nozzleY + beamDy * f0 + py * w0)
            ctx.lineTo(nozzleX + beamDx * f1 + px * w1, nozzleY + beamDy * f1 + py * w1)
            ctx.strokeStyle = layer.color
            ctx.lineWidth = layer.minW + (layer.maxW - layer.minW) * ((f0 + f1) * 0.5)
            ctx.lineCap = 'round'
            ctx.stroke()
          }
        })

        // Compact beak nozzle glow (keeps chibi eyes visible)
        const muzzleR = isMobile ? 7.5 : 9.5
        const mg = ctx.createRadialGradient(nozzleX, nozzleY, 1, nozzleX, nozzleY, muzzleR)
        mg.addColorStop(0, 'rgba(255, 252, 224, 0.96)')
        mg.addColorStop(0.55, 'rgba(249, 157, 27, 0.72)')
        mg.addColorStop(1, 'rgba(232, 72, 36, 0)')
        ctx.fillStyle = mg
        ctx.beginPath()
        ctx.arc(nozzleX, nozzleY, muzzleR, 0, Math.PI * 2)
        ctx.fill()

        // Roaring fireball engulfing the burning bug
        if (reach >= 0.86) {
          const impR = (isMobile ? 22 : 31) * (0.88 + Math.sin(now * 0.045) * 0.16)
          const ig = ctx.createRadialGradient(targetX, targetY, 2, targetX, targetY, impR)
          ig.addColorStop(0, 'rgba(255, 252, 224, 0.96)')
          ig.addColorStop(0.45, 'rgba(249, 157, 27, 0.84)')
          ig.addColorStop(1, 'rgba(232, 72, 36, 0)')
          ctx.fillStyle = ig
          ctx.beginPath()
          ctx.arc(targetX, targetY, impR, 0, Math.PI * 2)
          ctx.fill()
        }
      }

      // Update & draw flame, spark, and smoke particles
      const stepScale = dtSec / 0.016
      for (let i = particles.length - 1; i >= 0; i -= 1) {
        const pt = particles[i]
        pt.life += dtSec
        if (pt.life >= pt.maxLife) {
          particles.splice(i, 1)
          continue
        }
        const ratio = pt.life / pt.maxLife
        pt.x += pt.vx * stepScale
        pt.y += pt.vy * stepScale
        if (pt.type === 'flame') {
          pt.x += px * Math.sin(pt.wobble + ratio * 8) * 0.9 * stepScale
          pt.y += py * Math.sin(pt.wobble + ratio * 8) * 0.9 * stepScale
          const rad = pt.r * (1 - ratio * 0.55)
          const g = ctx.createRadialGradient(pt.x, pt.y, 0.5, pt.x, pt.y, rad)
          g.addColorStop(0, `rgba(255, 245, 195, ${(1 - ratio) * 0.9})`)
          g.addColorStop(0.5, `rgba(249, 157, 27, ${(1 - ratio) * 0.75})`)
          g.addColorStop(1, 'rgba(232, 72, 36, 0)')
          ctx.fillStyle = g
          ctx.beginPath()
          ctx.arc(pt.x, pt.y, rad, 0, Math.PI * 2)
          ctx.fill()
        } else if (pt.type === 'spark') {
          pt.vy += 0.04 * stepScale
          ctx.fillStyle = `rgba(255, 224, 102, ${1 - ratio})`
          ctx.beginPath()
          ctx.arc(pt.x, pt.y, pt.r * (1 - ratio * 0.6), 0, Math.PI * 2)
          ctx.fill()
        } else {
          pt.vy -= 0.03 * stepScale
          ctx.fillStyle = `rgba(147, 173, 194, ${(1 - ratio) * 0.45})`
          ctx.beginPath()
          ctx.arc(pt.x, pt.y, pt.r * (1 + ratio * 1.4), 0, Math.PI * 2)
          ctx.fill()
        }
      }

      const activeSweep =
        currentPhase === 'spawn' || currentPhase === 'alert' || currentPhase === 'contain'
      if (activeSweep || particles.length > 0) {
        fxRafRef.current = window.requestAnimationFrame(renderLoop)
      } else {
        ctx.clearRect(0, 0, viewW, viewH)
        lastTargetRef.current.valid = false
      }
    }

    fxRafRef.current = window.requestAnimationFrame(renderLoop)
    return () => {
      if (syncUiRaf) window.cancelAnimationFrame(syncUiRaf)
    }
  }, [sweepPhase, visible, triggerAnim])

  useEffect(() => {
    if (!bubbleOpen) return undefined
    const onKeyDown = (e) => {
      if (e.key === 'Escape') setBubbleOpen(false)
    }
    const onPointerDown = (e) => {
      if (rootRef.current && !rootRef.current.contains(e.target)) {
        setBubbleOpen(false)
      }
    }
    window.addEventListener('keydown', onKeyDown)
    window.addEventListener('pointerdown', onPointerDown)
    return () => {
      window.removeEventListener('keydown', onKeyDown)
      window.removeEventListener('pointerdown', onPointerDown)
    }
  }, [bubbleOpen])

  useEffect(() => {
    return () => {
      window.clearTimeout(idleTimerRef.current)
      window.clearTimeout(clearAnimTimerRef.current)
      window.clearTimeout(bubbleTimerRef.current)
      window.clearTimeout(tagTimerRef.current)
      window.cancelAnimationFrame(fxRafRef.current)
    }
  }, [])

  const handleLauncherClick = () => {
    if (!isCombat && !isReducedMotion()) {
      triggerAnim('chirp', 900)
    }
    setBubbleOpen((prev) => {
      const next = !prev
      window.clearTimeout(bubbleTimerRef.current)
      if (next) {
        bubbleTimerRef.current = window.setTimeout(() => setBubbleOpen(false), 4200)
      }
      return next
    })
  }

  const effectiveAnim = isCombat
    ? sweepPhase === 'spawn'
      ? 'watch'
      : sweepPhase === 'alert'
        ? 'flamethrower-charge'
        : 'flamethrower-blast'
    : activeAnim
  const effectiveBubbleOpen = bubbleOpen && !isCombat

  return (
    <>
      <canvas ref={canvasRef} className="tc-fx-canvas" aria-hidden="true" />

      {victoryTag && (
        <div
          key={victoryTag.id}
          className="tc-tag"
          style={{ left: `${victoryTag.x}px`, top: `${victoryTag.y}px` }}
          aria-hidden="true"
        >
          {victoryTag.text}
        </div>
      )}

      <div
        ref={rootRef}
        className={`tc-root${visible ? ' is-visible' : ''}`}
        data-combat={isCombat ? 'true' : undefined}
        data-phase={sweepPhase}
      >
        <div
          className={`tc-bubble${effectiveBubbleOpen ? ' open' : ''}`}
          role="status"
          aria-live="polite"
        >
          <strong>Chirp!</strong> I watch the perimeter for incoming bugs. Hover to pet me. AI
          assistant coming soon.
        </div>

        <button
          ref={launcherRef}
          type="button"
          className="tc-launcher"
          aria-label="Talonflame companion"
          aria-expanded={effectiveBubbleOpen}
          onClick={handleLauncherClick}
          onMouseEnter={() => {
            hoveredRef.current = true
          }}
          onMouseLeave={() => {
            hoveredRef.current = false
          }}
        >
          <div ref={floatRef} className="tc-float" data-anim={effectiveAnim || undefined}>
            <ChibiTalonflameSvg uid={uid} />
          </div>
        </button>
      </div>
    </>
  )
}
