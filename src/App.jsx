import { useCallback, useEffect, useRef, useState } from 'react'
import { Route, Routes } from 'react-router-dom'
import Footer from './components/Footer'
import Nav from './components/Nav'
import ScrollManager from './components/ScrollManager'
import TalonLoader from './components/TalonLoader'
import ThreatIntercept from './components/ThreatIntercept'
import Home from './pages/Home'
import NotFound from './pages/NotFound'
import ProjectDetail from './pages/ProjectDetail'
import { getSavedTheme, resolveInitialTheme, saveThemePreference } from './utils/theme'

const LOAD_DELAY_THRESHOLD_MS = 280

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
  const [toast, setToast] = useState('')
  const [bootKey, setBootKey] = useState(0)
  const [loaderStatus, setLoaderStatus] = useState(getInitialLoaderStatus)
  const [pageLoaded, setPageLoaded] = useState(() => loaderStatus === 'done')
  const [isReplay, setIsReplay] = useState(false)
  const toastTimer = useRef(0)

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
    document.documentElement.setAttribute('data-theme', theme)
  }, [theme])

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

  const toggleTheme = useCallback(() => {
    setTheme((prev) => {
      const next = prev === 'light' ? 'dark' : 'light'
      saveThemePreference(next)
      notify(next === 'light' ? 'Switched to Tyrian Light' : 'Switched to Midnight Tyrian')
      return next
    })
  }, [notify])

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
      <ThreatIntercept ready={appReady} />
      <ScrollManager />
      <Nav theme={theme} onToggleTheme={toggleTheme} />

      <Routes>
        <Route path="/" element={<Home onToast={notify} ready={appReady} />} />
        <Route path="/projects/:slug" element={<ProjectDetail onToast={notify} />} />
        <Route path="*" element={<NotFound />} />
      </Routes>

      <Footer />

      {toast && (
        <div className="toast" role="status" aria-live="polite">
          {toast}
        </div>
      )}
    </div>
  )
}
