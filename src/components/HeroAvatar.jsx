import avatarCharacter from '../assets/avatar-character.jpg'
import { profile } from '../data/portfolio'

/**
 * Illustrated avatar framed inside a clean Iron Man-inspired target-scope
 * reticle, paired with the Tyrian Blue Blue-Team status footer.
 */
export default function HeroAvatar() {
  return (
    <div className="dossier-card">
      <div className="dossier-stage">
        <div
          className="hero-avatar-stage"
          role="img"
          aria-label={`Illustrated avatar of ${profile.name}`}
        >
          {/* Outer scope: sparse precision ring + 4 cardinal brackets */}
          <svg
            className="hud-ring-outer fui-ring"
            viewBox="0 0 320 320"
            fill="none"
            aria-hidden="true"
          >
            <circle
              cx="160"
              cy="160"
              r="150"
              stroke="var(--fui-ink)"
              strokeOpacity="0.22"
              strokeWidth="1"
            />
            <circle
              cx="160"
              cy="160"
              r="150"
              stroke="var(--fui-ink)"
              strokeOpacity="0.6"
              strokeWidth="2"
              strokeDasharray="42 194"
              strokeDashoffset="21"
            />
            <circle
              cx="160"
              cy="160"
              r="142"
              stroke="var(--fui-ink)"
              strokeOpacity="0.32"
              strokeWidth="3"
              strokeDasharray="1.2 14.5"
            />
          </svg>

          {/* Mid target reticle: sweeping amber scope arcs + inward directional pointers */}
          <svg
            className="hud-ring-inner fui-ring"
            viewBox="0 0 320 320"
            fill="none"
            aria-hidden="true"
          >
            <circle
              cx="160"
              cy="160"
              r="131"
              stroke="var(--accent)"
              strokeWidth="2.5"
              strokeLinecap="round"
              strokeDasharray="86 120 44 162"
            />
            <circle
              cx="160"
              cy="160"
              r="131"
              stroke="var(--accent-2)"
              strokeOpacity="0.65"
              strokeWidth="1.2"
              strokeDasharray="28 178"
              strokeDashoffset="98"
            />
            {/* 4 inward target-scope chevrons */}
            <polygon points="160,26 155,18 165,18" fill="var(--accent)" />
            <polygon points="160,294 155,302 165,302" fill="var(--accent)" />
            <polygon points="26,160 18,155 18,165" fill="var(--accent-2)" />
            <polygon points="294,160 302,155 302,165" fill="var(--accent-2)" />
          </svg>

          {/* Inner calibration track: clean fine hairline + cardinal scope dashes */}
          <svg
            className="fui-ring fui-ring--bezel"
            viewBox="0 0 320 320"
            fill="none"
            aria-hidden="true"
          >
            <circle
              cx="160"
              cy="160"
              r="116"
              stroke="var(--fui-ink)"
              strokeOpacity="0.28"
              strokeWidth="1"
              strokeDasharray="24 14 8 14"
            />
            <path
              d="M160 36 V48 M160 272 V284 M36 160 H48 M272 160 H284"
              stroke="var(--accent)"
              strokeWidth="1.8"
            />
          </svg>

          <div className="hero-avatar-frame">
            <img src={avatarCharacter} alt={`${profile.name} illustrated character`} />
          </div>

          <span className="avatar-status-badge" aria-hidden="true" />
        </div>
      </div>

      <div className="dossier-footer">
        <div className="dossier-kicker">{profile.currently.label}</div>
        <div className="dossier-role">{profile.currently.line1}</div>
        {profile.currently.subline && (
          <div className="dossier-subline">{profile.currently.subline}</div>
        )}

        <div className="dossier-pills">
          {profile.currently.tools.map((tool) => (
            <span className="dossier-pill" key={tool}>
              {tool}
            </span>
          ))}
        </div>
      </div>
    </div>
  )
}
