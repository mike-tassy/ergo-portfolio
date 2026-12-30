import { Link } from 'react-router'
import { motion, useScroll, useTransform } from 'motion/react'
import Menu from './Menu.jsx'
import { profile } from '../data/profile.js'

export default function Navbar() {
  const { scrollY, scrollYProgress } = useScroll()
  // Pages too short to scroll report 100% progress, so stay empty until there is real scrolling.
  const progress = useTransform(() => (scrollY.get() > 0 ? scrollYProgress.get() : 0))

  return (
    <header className="navbar">
      <div className="container navbar-inner">
        <Link className="brand" to="/">{profile.name}</Link>
        <Menu />
      </div>
      <motion.div className="scroll-progress" style={{ scaleX: progress }} aria-hidden="true" />
    </header>
  )
}
