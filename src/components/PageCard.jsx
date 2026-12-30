import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { motion, useIsPresent } from 'motion/react'

// Wraps a page so it is dealt like a flashcard: the new one swings in from the
// right and lands on top, while the old one sinks back underneath it.
// Only transform and opacity are animated, because the browser can move those
// without redrawing the page. The glow and round corners come from index.css.
export default function PageCard({ children, dealt }) {
  const isPresent = useIsPresent() // false once another page has replaced this one
  const [landed, setLanded] = useState(!dealt)
  const cardRef = useRef(null)
  const contentRef = useRef(null)
  const scrollRef = useRef(0)

  // Remember how far down this page is while it is the open one.
  useEffect(() => {
    if (!isPresent) return
    const saveScroll = () => { scrollRef.current = window.scrollY }
    window.addEventListener('scroll', saveScroll, { passive: true })
    return () => window.removeEventListener('scroll', saveScroll)
  }, [isPresent])

  // The window jumps to the top for the new page, so scroll the old page inside
  // its card by the same amount. Without this it would visibly jump before sinking away.
  useLayoutEffect(() => {
    if (isPresent) return
    cardRef.current.scrollTop = scrollRef.current
    // The footer is not part of the card, so near the bottom scrolling falls short.
    const missing = scrollRef.current - cardRef.current.scrollTop
    contentRef.current.style.transform = `translateY(${-missing}px)`
  }, [isPresent])

  const state = !isPresent ? 'page-card-leaving' : landed ? '' : 'page-card-arriving'

  return (
    <motion.div
      ref={cardRef}
      className={`page-card ${state}`}
      inert={!isPresent}
      initial={dealt && { x: '105%', y: 80, rotate: 12 }}
      animate={{ x: 0, y: 0, rotate: 0, scale: 1, opacity: 1 }}
      exit={{ scale: 0.88, rotate: -4, opacity: 0 }}
      transition={{ duration: 0.45, ease: [0.22, 0.9, 0.3, 1] }}
      onAnimationComplete={() => setLanded(true)}
    >
      <div ref={contentRef}>{children}</div>
    </motion.div>
  )
}
