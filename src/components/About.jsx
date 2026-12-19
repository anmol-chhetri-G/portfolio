import profilePhoto from '../assets/profile.jpg'
import { profile } from '../data/portfolio'

export default function About() {
  return (
    <section id="about" className="about-section" data-reveal>
      <div className="shell about-split">
        <div className="about-photo-box">
          <img src={profilePhoto} alt={profile.name} />
        </div>

        <div className="about-copy">
          <div className="kicker">01 · about</div>
          <h2>Building defenses from the ground up.</h2>
          <p className="about-lede">{profile.aboutSimple}</p>
          <div className="about-chips">
            {profile.aboutChips.map((chip) => (
              <span className="about-chip" key={chip}>
                {chip}
              </span>
            ))}
          </div>
        </div>
      </div>
    </section>
  )
}
