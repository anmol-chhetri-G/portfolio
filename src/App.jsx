import { useCallback, useEffect, useRef, useState } from 'react'
import { flushSync } from 'react-dom'
import { Route, Routes } from 'react-router-dom'
import Footer from './components/Footer'
import Nav from './components/Nav'
import ScrollManager from './components/ScrollManager'
import TalonCompanion from './components/TalonCompanion'
import TalonLoader from './components/TalonLoader'
import ThreatIntercept from './components/ThreatIntercept'
import Home from './pages/Home'
import NotFound from './pages/NotFound'
import ProjectDetail from './pages/ProjectDetail'
import { getSavedTheme, resolveInitialTheme, saveThemePreference } from './utils/theme'

const LOAD_DELAY_THRESHOLD_MS = 280
const DROPLET_DURATION_MS = 720
const DROPLET_EASING = 'cubic-bezier(0.4, 0, 0.2, 1)'

function getToggleOrigin(event) {
  const target = event?.currentTarget
  if (target && typeof target.getBoundingClientRect === 'function') {
    const rect = target.getBoundingClientRect()
    if (rect.width > 0 && rect.height > 0) {
      return {
        x: rect.left + rect.width / 2,
        y: rect.top + rect.height / 2,
      }
    }
  }
  if (
    typeof event?.clientX === 'number' &&
    typeof event?.clientY === 'number' &&
    (event.clientX !== 0 || event.clientY !== 0)
  ) {
    return { x: event.clientX, y: event.clientY }
  }
  return {
    x: window.innerWidth / 2,
    y: window.innerHeight / 2,
  }
}

function getInitialLoaderStatus() {
  try {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      return 'done'
    }
  } catch {
    return 'done'
  }
  return 'checking'
}

/** Resolves once window 'load', web fonts, and all eager (non-lazy) images finish loading. */
function whenBrowserLoaded(signal) {
  const docPromise =
    document.readyState === 'complete'
      ? Promise.resolve()
      : new Promise((resolve) => {
          window.addEventListener('load', resolve, { once: true, signal })
        })

  const fontsPromise = document.fonts?.ready ?? Promise.resolve()

  const imagesPromise = new Promise((resolve) => {
    const raf = window.requestAnimationFrame(() => {
      if (signal.aborted) return
      const pending = [...document.querySelectorAll('img:not([loading="lazy"])')].filter(
        (img) => !img.complete,
      )
      if (!pending.length) {
        resolve()
        return
      }
      let remaining = pending.length
      const onSettled = () => {
        remaining -= 1
        if (remaining <= 0) resolve()
      }
      for (const img of pending) {
        img.addEventListener('load', onSettled, { once: true, signal })
        img.addEventListener('error', onSettled, { once: true, signal })
      }
    })
    signal.addEventListener('abort', () => window.cancelAnimationFrame(raf), { once: true })
  })

  return Promise.all([docPromise, fontsPromise, imagesPromise])
}

export default function App() {
  const [theme, setTheme] = useState(resolveInitialTheme)
  const [dropletWave, setDropletWave] = useState(null)
  const [toast, setToast] = useState('')
  const [bootKey, setBootKey] = useState(0)
  const [loaderStatus, setLoaderStatus] = useState(getInitialLoaderStatus)
  const [pageLoaded, setPageLoaded] = useState(() => loaderStatus === 'done')
  const [isReplay, setIsReplay] = useState(false)
  const [sweepPhase, setSweepPhase] = useState('idle')
  const toastTimer = useRef(0)
  const themeRef = useRef(theme)
  const transitionRef = useRef(null)
  const fallbackTimerRef = useRef(0)
  const dropletSeqRef = useRef(0)

  // Only show the 3D Flame Charge loader when browser page/asset loading exceeds 280ms.
  useEffect(() => {
    if (loaderStatus === 'done' || pageLoaded) return undefined

    const controller = new AbortController()
    const { signal } = controller

    whenBrowserLoaded(signal).then(() => {
      if (signal.aborted) return
      setPageLoaded(true)
      setLoaderStatus((prev) => (prev === 'checking' ? 'done' : prev))
    })

    let delayTimer = 0
    if (loaderStatus === 'checking') {
      const remaining = Math.max(0, LOAD_DELAY_THRESHOLD_MS - performance.now())
      delayTimer = window.setTimeout(() => {
        if (!signal.aborted) {
          setLoaderStatus((prev) => (prev === 'checking' ? 'open' : prev))
        }
      }, remaining)
    }

    return () => {
      controller.abort()
      if (delayTimer) window.clearTimeout(delayTimer)
    }
  }, [loaderStatus, pageLoaded])

  // Apply current theme attribute and follow OS theme changes until user toggles manually.
  useEffect(() => {
    themeRef.current = theme
    document.documentElement.setAttribute('data-theme', theme)
  }, [theme])

  useEffect(() => {
    return () => {
      window.clearTimeout(fallbackTimerRef.current)
      document.documentElement.classList.remove('theme-transitioning')
    }
  }, [])

  useEffect(() => {
    const schemeQuery = window.matchMedia('(prefers-color-scheme: light)')
    const onSystemChange = (e) => {
      if (!getSavedTheme()) {
        setTheme(e.matches ? 'light' : 'dark')
      }
    }
    schemeQuery.addEventListener('change', onSystemChange)
    return () => schemeQuery.removeEventListener('change', onSystemChange)
  }, [])

  const notify = useCallback((message) => {
    setToast(message)
    window.clearTimeout(toastTimer.current)
    toastTimer.current = window.setTimeout(() => setToast(''), 2200)
  }, [])

  const toggleTheme = useCallback(
    (event) => {
      const next = themeRef.current === 'light' ? 'dark' : 'light'
      themeRef.current = next
      saveThemePreference(next)
      notify(next === 'light' ? 'Switched to Tyrian Light' : 'Switched to Midnight Tyrian')

      const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches
      if (reducedMotion) {
        transitionRef.current?.skipTransition?.()
        transitionRef.current = null
        document.documentElement.classList.remove('theme-transitioning')
        setDropletWave(null)
        setTheme(next)
        return
      }

      const { x, y } = getToggleOrigin(event)
      const endRadius = Math.hypot(
        Math.max(x, window.innerWidth - x),
        Math.max(y, window.innerHeight - y),
      )
      const baseSize = Math.max(
        200,
        Math.floor(Math.min(window.innerWidth, window.innerHeight) * 0.9),
      )
      const baseRadius = baseSize / 2
      dropletSeqRef.current += 1
      const seq = dropletSeqRef.current

      if (typeof document.startViewTransition !== 'function') {
        window.clearTimeout(fallbackTimerRef.current)
        setTheme(next)
        setDropletWave({ x, y, endRadius, baseSize, baseRadius, to: next, mode: 'fallback', seq })
        fallbackTimerRef.current = window.setTimeout(() => {
          if (dropletSeqRef.current === seq) {
            setDropletWave(null)
          }
        }, DROPLET_DURATION_MS + 40)
        return
      }

      transitionRef.current?.skipTransition?.()
      const root = document.documentElement
      root.classList.add('theme-transitioning')

      let transition
      try {
        transition = document.startViewTransition(() => {
          flushSync(() => {
            setTheme(next)
            setDropletWave({ x, y, endRadius, baseSize, baseRadius, to: next, mode: 'vt', seq })
          })
          root.setAttribute('data-theme', next)
        })
      } catch {
        root.classList.remove('theme-transitioning')
        setDropletWave(null)
        setTheme(next)
        return
      }

      transitionRef.current = transition

      transition.ready
        .then(() => {
          if (dropletSeqRef.current !== seq) return

          root.animate(
            {
              clipPath: [
                `circle(0px at ${x}px ${y}px)`,
                `circle(${endRadius}px at ${x}px ${y}px)`,
              ],
            },
            {
              duration: DROPLET_DURATION_MS,
              easing: DROPLET_EASING,
              fill: 'forwards',
              pseudoElement: '::view-transition-new(root)',
            },
          )

          const endScale = endRadius / baseRadius
          const dx = x - baseRadius
          const dy = y - baseRadius

          root.animate(
            [
              {
                transform: `translate(${dx}px, ${dy}px) scale(0.03)`,
                opacity: 1,
              },
              {
                transform: `translate(${dx}px, ${dy}px) scale(${endScale * 0.55})`,
                opacity: 0.86,
                offset: 0.5,
              },
              {
                transform: `translate(${dx}px, ${dy}px) scale(${endScale})`,
                opacity: 0,
              },
            ],
            {
              duration: DROPLET_DURATION_MS,
              easing: DROPLET_EASING,
              fill: 'forwards',
              pseudoElement: '::view-transition-new(theme-droplet)',
            },
          )
        })
        .catch(() => {})

      transition.finished
        .catch(() => {})
        .finally(() => {
          if (transitionRef.current === transition) {
            transitionRef.current = null
          }
          if (dropletSeqRef.current === seq) {
            root.classList.remove('theme-transitioning')
            setDropletWave(null)
          }
        })
    },
    [notify],
  )

  const handleLoaderDone = useCallback(() => {
    setLoaderStatus('done')
    setIsReplay(false)
  }, [])

  const replayLoader = useCallback(() => {
    setIsReplay(true)
    setPageLoaded(true)
    setBootKey((k) => k + 1)
    setLoaderStatus('open')
  }, [])

  useEffect(() => {
    window.replayTalonLoader = replayLoader
    return () => {
      if (window.replayTalonLoader === replayLoader) {
        delete window.replayTalonLoader
      }
    }
  }, [replayLoader])

  const loaderOpen = loaderStatus === 'open'
  const appReady = loaderStatus === 'done'

  return (
    <div className="app">
      <TalonLoader
        open={loaderOpen}
        bootKey={bootKey}
        appReady={isReplay || pageLoaded}
        onDone={handleLoaderDone}
        onReplay={replayLoader}
      />
      <ThreatIntercept ready={appReady} onPhaseChange={setSweepPhase} />
      <TalonCompanion visible={appReady} sweepPhase={sweepPhase} />
      <ScrollManager />
      <Nav theme={theme} onToggleTheme={toggleTheme} />

      <Routes>
        <Route path="/" element={<Home onToast={notify} ready={appReady} />} />
        <Route path="/projects/:slug" element={<ProjectDetail onToast={notify} />} />
        <Route path="*" element={<NotFound />} />
      </Routes>

      <Footer />

      {dropletWave && (
        <div
          key={dropletWave.seq}
          className={`theme-droplet-wave theme-droplet-wave--${dropletWave.mode}`}
          data-to={dropletWave.to}
          style={
            dropletWave.mode === 'fallback'
              ? {
                  width: `${dropletWave.baseSize}px`,
                  height: `${dropletWave.baseSize}px`,
                  '--drop-x': `${dropletWave.x - dropletWave.baseRadius}px`,
                  '--drop-y': `${dropletWave.y - dropletWave.baseRadius}px`,
                  '--drop-scale': String(dropletWave.endRadius / dropletWave.baseRadius),
                }
              : {
                  width: `${dropletWave.baseSize}px`,
                  height: `${dropletWave.baseSize}px`,
                }
          }
          aria-hidden="true"
        >
          <svg viewBox="0 0 240 240" fill="none">
            <circle cx="120" cy="120" r="118.4" stroke="currentColor" strokeWidth="1.05" strokeOpacity="0.95" />
            <circle cx="120" cy="120" r="103" stroke="currentColor" strokeWidth="0.65" strokeOpacity="0.55" />
            <circle cx="120" cy="120" r="85" stroke="currentColor" strokeWidth="0.45" strokeOpacity="0.28" />
          </svg>
        </div>
      )}

      {toast && (
        <div className="toast" role="status" aria-live="polite">
          {toast}
        </div>
      )}
    </div>
  )
}
