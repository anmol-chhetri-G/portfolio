import { useEffect, useState } from 'react'
import { Link, useLocation } from 'react-router-dom'

const NAV_LINKS = [
  { id: 'about', to: '/#about', label: 'About' },
  { id: 'experience', to: '/#experience', label: 'Experience' },
  { id: 'work', to: '/#work', label: 'Work' },
  { id: 'skills', to: '/#skills', label: 'Skills' },
]

const CONTACT_LINK = { id: 'contact', to: '/#contact', label: 'Contact' }
const DRAWER_LINKS = [...NAV_LINKS, CONTACT_LINK]

function SunIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
      <circle cx="12" cy="12" r="4" />
      <path strokeLinecap="round" d="M12 2v2m0 16v2M4.93 4.93l1.41 1.41m11.32 11.32l1.41 1.41M2 12h2m16 0h2M4.93 19.07l1.41-1.41m11.32-11.32l1.41-1.41" />
    </svg>
  )
}

function MoonIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
      <path strokeLinecap="round" strokeLinejoin="round" d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z" />
    </svg>
  )
}

export default function Nav({ theme, onToggleTheme }) {
  const { pathname } = useLocation()
  const [observedId, setObservedId] = useState('')
  const [drawerPath, setDrawerPath] = useState(null)

  const drawerOpen = drawerPath === pathname
  const activeId =
    pathname === '/' ? observedId : pathname.startsWith('/projects/') ? 'work' : ''

  useEffect(() => {
    if (pathname !== '/') return

    const sections = DRAWER_LINKS.map((l) => document.getElementById(l.id)).filter(Boolean)
    if (!sections.length) return

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            setObservedId(entry.target.id)
          }
        }
      },
      { rootMargin: '-35% 0px -50% 0px', threshold: 0.01 },
    )

    sections.forEach((sec) => observer.observe(sec))
    return () => observer.disconnect()
  }, [pathname])

  useEffect(() => {
    if (!drawerOpen) return
    const onKey = (e) => {
      if (e.key === 'Escape') setDrawerPath(null)
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [drawerOpen])

  const isLight = theme === 'light'

  return (
    <header className="nav-wrap">
      <nav className="nav" aria-label="Primary">
        <div className="nav-inner">
          <Link to="/#top" className="nav-logo" onClick={() => setDrawerPath(null)}>
            <span className="nav-mark" aria-hidden="true">
              ASC
            </span>
            <span className="nav-brand-text">Anmol</span>
          </Link>

          <div className="nav-links">
            {NAV_LINKS.map((link) => (
              <Link
                key={link.to}
                to={link.to}
                className={`nav-link${activeId === link.id ? ' active' : ''}`}
              >
                {link.label}
              </Link>
            ))}
          </div>

          <div className="nav-actions">
            <button
              type="button"
              className="theme-toggle"
              onClick={onToggleTheme}
              aria-label={isLight ? 'Switch to dark theme' : 'Switch to light theme'}
              aria-pressed={!isLight}
              title={isLight ? 'Switch to Midnight Tyrian (Dark)' : 'Switch to Tyrian Light'}
            >
              {isLight ? <MoonIcon /> : <SunIcon />}
            </button>

            <Link
              to={CONTACT_LINK.to}
              className={`nav-cta${activeId === 'contact' ? ' active' : ''}`}
            >
              {CONTACT_LINK.label}
            </Link>

            <button
              type="button"
              className="nav-burger"
              aria-label="Toggle navigation menu"
              aria-expanded={drawerOpen}
              aria-controls="mobile-nav-drawer"
              onClick={() => setDrawerPath((prev) => (prev === pathname ? null : pathname))}
            >
              {drawerOpen ? 'Close' : 'Menu'}
            </button>
          </div>
        </div>
      </nav>

      <div id="mobile-nav-drawer" className={`nav-drawer${drawerOpen ? ' open' : ''}`}>
        {DRAWER_LINKS.map((link) => (
          <Link key={link.to} to={link.to} onClick={() => setDrawerPath(null)}>
            {link.label}
          </Link>
        ))}
      </div>
    </header>
  )
}
