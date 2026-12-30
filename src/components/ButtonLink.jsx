import { Link } from 'react-router'
import { motion } from 'motion/react'

const MotionLink = motion.create(Link)

export default function ButtonLink({ to, quiet = false, children }) {
  return (
    <MotionLink
      to={to}
      className={quiet ? 'button button-quiet' : 'button'}
      whileHover={{ y: -3 }}
      whileTap={{ scale: 0.97 }}
    >
      {children}
    </MotionLink>
  )
}
