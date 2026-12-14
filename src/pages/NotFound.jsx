import { useEffect } from 'react'
import { Link, useLocation } from 'react-router-dom'
import '../styles/not-found.css'

const STAMP_COUNT = 20

export default function NotFound() {
  const { pathname } = useLocation()

  useEffect(() => {
    document.title = 'Page not found | Anmol Singh Chhetri'
    return () => {
      document.title = 'Anmol Singh Chhetri — Blue Team Security Analyst'
    }
  }, [])

  return (
    <main className="not-found-stage">
      <div className="not-found-3d" aria-hidden="true">
        <div className="nf-rail">
          {Array.from({ length: STAMP_COUNT }, (_, i) => (
            <div
              className="nf-stamp"
              key={i}
              style={{ animationDelay: `${-(i + 1) * 2000 - 300}ms` }}
            >
              {i % 2 === 0 ? '4' : '0'}
            </div>
          ))}
        </div>

        <div className="nf-world">
          <div className="nf-forward">
            <div className="nf-box">
              <div className="nf-wall" />
              <div className="nf-wall" />
              <div className="nf-wall" />
              <div className="nf-wall" />
              <div className="nf-wall" />
              <div className="nf-wall" />
            </div>
          </div>
        </div>
      </div>

      <div className="not-found-overlay">
        <div className="kicker">404 · route not found</div>
        <h1>Page not found</h1>
        <p>
          No endpoint exists at <code>{pathname}</code>.
        </p>
        <Link className="btn btn-primary" to="/">
          cd ~ / Back home
        </Link>
      </div>
    </main>
  )
}
