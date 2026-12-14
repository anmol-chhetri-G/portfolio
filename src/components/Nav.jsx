import { useEffect, useState } from 'react'
import { Link, useLocation } from 'react-router-dom'

const LINKS = [
  { id: 'about', num: '01', to: '/#about', label: 'about' },
  { id: 'experience', num: '02', to: '/#experience', label: 'experience' },
  { id: 'work', num: '03', to: '/#work', label: 'work' },
  { id: 'skills', num: '04', to: '/#skills', label: 'skills' },
  { id: 'contact', num: '05', to: '/#contact', label: 'contact' },
]

export default function Nav({ theme, onToggleTheme }) {
  const { pathname } = useLocation()
  const [observedId, setObservedId] = useState('')
  const [drawerPath, setDrawerPath] = useState(null)

  const drawerOpen = drawerPath === pathname
  const activeId =
    pathname === '/' ? observedId : pathname.startsWith('/projects/') ? 'work' : ''

  useEffect(() => {
    if (pathname !== '/') return

    const sections = LINKS.map((l) => document.getElementById(l.id)).filter(Boolean)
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
    <header className="nav">
      <nav className="nav-inner" aria-label="Primary">
        <Link to="/#top" className="nav-logo" onClick={() => setDrawerPath(null)}>
          <span className="nav-mark" aria-hidden="true">
            ASC
          </span>
          <span>
            ~/anmol<span className="prompt-sig">$</span>
          </span>
        </Link>

        <div className="nav-links">
          {LINKS.map((link) => (
            <Link
              key={link.to}
              to={link.to}
              className={`nav-link${activeId === link.id ? ' active' : ''}`}
            >
              <span className="nav-link-num">{link.num}</span>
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
          >
            <span className="theme-toggle-dot" aria-hidden="true" />
            <span>{isLight ? 'Light' : 'Night'}</span>
          </button>

          <button
            type="button"
            className="nav-burger"
            aria-label="Toggle navigation menu"
            aria-expanded={drawerOpen}
            aria-controls="mobile-nav-drawer"
            onClick={() => setDrawerPath((prev) => (prev === pathname ? null : pathname))}
          >
            {drawerOpen ? 'close' : 'menu'}
          </button>
        </div>
      </nav>

      <div id="mobile-nav-drawer" className={`nav-drawer${drawerOpen ? ' open' : ''}`}>
        {LINKS.map((link) => (
          <Link key={link.to} to={link.to} onClick={() => setDrawerPath(null)}>
            <span className="nav-link-num">{link.num} · </span>
            {link.label}
          </Link>
        ))}
      </div>
    </header>
  )
}
