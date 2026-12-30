import { motion } from 'motion/react'
import { profile } from '../data/profile.js'

export default function Footer() {
  return (
    <footer className="footer">
      <div className="container footer-inner">
        <p>© {new Date().getFullYear()} {profile.name}</p>
        <ul className="socials">
          {profile.socials.map(({ label, url, Icon }) => (
            <li key={label}>
              <motion.a href={url} target="_blank" rel="noreferrer" whileHover={{ y: -3 }}>
                <Icon aria-hidden="true" />
                {label}
              </motion.a>
            </li>
          ))}
        </ul>
      </div>
    </footer>
  )
}
