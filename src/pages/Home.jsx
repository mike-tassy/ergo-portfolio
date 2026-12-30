import ButtonLink from '../components/ButtonLink.jsx'
import NameReveal from '../components/NameReveal.jsx'
import Reveal from '../components/Reveal.jsx'
import Slideshow from '../components/Slideshow.jsx'
import { profile } from '../data/profile.js'

export default function Home() {
  return (
    <>
      <section className="hero">
        <div className="container">
          <NameReveal />
          <p className="role">{profile.role}</p>
          <p className="intro">{profile.intro}</p>
          <div className="actions">
            <ButtonLink to="/projects">See projects</ButtonLink>
            <ButtonLink to="/contact" quiet>Get in touch</ButtonLink>
          </div>
        </div>
      </section>
      <Reveal className="container section">
        <Slideshow />
      </Reveal>
    </>
  )
}
