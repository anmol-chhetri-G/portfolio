import { profile } from '../data/portfolio'

export default function Footer({ onReplayLoader, onTriggerSweep }) {
  return (
    <footer>
      <div className="shell footer-inner">
        <span className="footer-exit">
          <span>$</span> exit — session closed · © {new Date().getFullYear()} {profile.name}
        </span>
        <div className="footer-meta">
          {onTriggerSweep && (
            <button type="button" className="footer-replay" onClick={onTriggerSweep}>
              run threat sweep
            </button>
          )}
          {onReplayLoader && (
            <button type="button" className="footer-replay" onClick={onReplayLoader}>
              replay talonflame
            </button>
          )}
          <span>tyrian &amp; amber · react + vite</span>
        </div>
      </div>
    </footer>
  )
}
