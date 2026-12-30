import { profile } from '../data/profile.js'

export default function About() {
  return (
    <div className="container section split">
      <h1>About</h1>
      <div>
        <div className="about-text">
          {profile.about.map((paragraph) => (
            <p key={paragraph}>{paragraph}</p>
          ))}
        </div>
        <h2 className="skills-title">What I use</h2>
        <ul className="tags">
          {profile.skills.map((skill) => (
            <li key={skill}>{skill}</li>
          ))}
        </ul>
      </div>
    </div>
  )
}
