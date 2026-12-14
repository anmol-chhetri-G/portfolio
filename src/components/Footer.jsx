import { profile } from '../data/portfolio'

export default function Footer() {
  return (
    <footer>
      <div className="shell footer-inner">
        <span className="footer-exit">
          <span>$</span> exit — session closed · © {new Date().getFullYear()} {profile.name}
        </span>
      </div>
    </footer>
  )
}
