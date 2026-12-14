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

const THEME_STORAGE_KEY = 'asc_theme_mode'

function readInitialTheme() {
  try {
    return localStorage.getItem(THEME_STORAGE_KEY) === 'light' ? 'light' : 'dark'
  } catch {
    return 'dark'
  }
}

export default function App() {
  const [theme, setTheme] = useState(readInitialTheme)
  const [toast, setToast] = useState('')
  const [bootKey, setBootKey] = useState(0)
  const [sweepKey, setSweepKey] = useState(0)
  const [loaderOpen, setLoaderOpen] = useState(() => {
    try {
      return !window.matchMedia('(prefers-reduced-motion: reduce)').matches
    } catch {
      return false
    }
  })
  const toastTimer = useRef(0)

  useEffect(() => {
    const root = document.documentElement
    if (theme === 'light') {
      root.setAttribute('data-theme', 'light')
    } else {
      root.setAttribute('data-theme', 'dark')
    }
    try {
      localStorage.setItem(THEME_STORAGE_KEY, theme)
    } catch {
      // Ignore storage failures in restricted contexts.
    }
  }, [theme])

  const notify = useCallback((message) => {
    setToast(message)
    window.clearTimeout(toastTimer.current)
    toastTimer.current = window.setTimeout(() => setToast(''), 2200)
  }, [])

  const toggleTheme = useCallback(() => {
    setTheme((prev) => {
      const next = prev === 'light' ? 'dark' : 'light'
      notify(next === 'light' ? 'Switched to Tyrian Light' : 'Switched to Midnight Tyrian')
      return next
    })
  }, [notify])

  const handleLoaderDone = useCallback(() => {
    setLoaderOpen(false)
  }, [])

  const replayLoader = useCallback(() => {
    setBootKey((k) => k + 1)
    setLoaderOpen(true)
  }, [])

  const triggerSweep = useCallback(() => {
    setSweepKey((k) => k + 1)
  }, [])

  return (
    <div className="app">
      <TalonLoader open={loaderOpen} bootKey={bootKey} onDone={handleLoaderDone} onReplay={replayLoader} />
      <ThreatIntercept ready={!loaderOpen} externalTriggerKey={sweepKey} />
      <ScrollManager />
      <Nav theme={theme} onToggleTheme={toggleTheme} />

      <Routes>
        <Route
          path="/"
          element={<Home onToast={notify} ready={!loaderOpen} />}
        />
        <Route path="/projects/:slug" element={<ProjectDetail onToast={notify} />} />
        <Route path="*" element={<NotFound />} />
      </Routes>

      <Footer onReplayLoader={replayLoader} onTriggerSweep={triggerSweep} />

      {toast && (
        <div className="toast" role="status" aria-live="polite">
          {toast}
        </div>
      )}
    </div>
  )
}
