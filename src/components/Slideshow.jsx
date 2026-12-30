import { useEffect, useRef, useState } from 'react'
import { AnimatePresence, motion, useReducedMotion } from 'motion/react'
import { FaChevronLeft, FaChevronRight, FaPause, FaPlay } from 'react-icons/fa6'
import { projects } from '../data/projects.js'

const SLIDE_MS = 5000
const EDGE = 0.18 // how close to a side, as a share of the width, shows its arrow
const THROW_DISTANCE = 90 // how far a drag must go to count as a throw, in px

// `side` is where a thrown card goes: -1 left, 1 right.
const card = {
  waiting: { x: 0, y: '6%', scale: 0.94, rotate: 0, opacity: 1, zIndex: 1 },
  top: { x: 0, y: '0%', scale: 1, rotate: 0, opacity: 1, zIndex: 1 },
  thrown: (side) => ({ x: side * 1100, y: '-10%', rotate: side * 22, opacity: 0, zIndex: 2 }),
}

export default function Slideshow() {
  const [{ index, side }, setSlide] = useState({ index: 0, side: 1 })
  const reducedMotion = useReducedMotion()
  const [playing, setPlaying] = useState(!reducedMotion)
  const [hovered, setHovered] = useState(false)
  const [nearEdge, setNearEdge] = useState(null)
  const wasDragged = useRef(false)
  const project = projects[index]
  const next = projects[(index + 1) % projects.length]

  function move(step, throwSide) {
    setSlide((slide) => ({
      index: (slide.index + step + projects.length) % projects.length,
      side: throwSide,
    }))
  }

  function handlePointerMove(event) {
    // Mouse only: touch screens have no "near the edge", they swipe instead.
    if (event.pointerType !== 'mouse') return
    const box = event.currentTarget.getBoundingClientRect()
    const position = (event.clientX - box.left) / box.width
    setHovered(true)
    setNearEdge(position < EDGE ? 'left' : position > 1 - EDGE ? 'right' : null)
  }

  function handlePointerLeave() {
    setHovered(false)
    setNearEdge(null)
  }

  // Load every screenshot early so no slide arrives blank.
  useEffect(() => {
    projects.forEach(({ image }) => { new Image().src = image })
  }, [])

  // `index` is listed so the timer restarts after every slide, manual ones included.
  useEffect(() => {
    if (!playing || hovered) return
    const timer = setTimeout(() => move(1, 1), SLIDE_MS)
    return () => clearTimeout(timer)
  }, [playing, hovered, index])

  return (
    <section className="slideshow" aria-roledescription="carousel" aria-label="Past projects">
      <div className="slide-head">
        <div aria-live={playing ? 'off' : 'polite'}>
          <h2 className="slide-title">{project.title}</h2>
          <p className="slide-count">{index + 1} of {projects.length}</p>
        </div>
        <button
          type="button"
          className="slide-toggle"
          aria-label={playing ? 'Pause slideshow' : 'Play slideshow'}
          onClick={() => setPlaying((value) => !value)}
        >
          {playing ? <FaPause aria-hidden="true" /> : <FaPlay aria-hidden="true" />}
        </button>
      </div>

      <div className="deck" onPointerMove={handlePointerMove} onPointerLeave={handlePointerLeave}>
        <div className="deck-card deck-next" aria-hidden="true">
          <img src={next.image} alt="" />
        </div>

        <AnimatePresence initial={false} custom={side}>
          <motion.div
            key={project.id}
            className="deck-card deck-top"
            custom={side}
            variants={card}
            initial="waiting"
            animate="top"
            exit="thrown"
            transition={{ duration: 0.5, ease: 'easeOut' }}
            whileTap={{ scale: 0.96, rotate: -2 }}
            tabIndex={-1}
            // Letting go of a drag also counts as a tap, so note which one it was.
            onPointerDown={() => { wasDragged.current = false }}
            onDragStart={() => { wasDragged.current = true }}
            onTap={() => { if (!wasDragged.current) move(1, 1) }}
            drag="x"
            dragSnapToOrigin
            onDragEnd={(event, { offset }) => {
              if (Math.abs(offset.x) > THROW_DISTANCE) move(1, Math.sign(offset.x))
            }}
          >
            <img src={project.image} alt={`Home page of ${project.title}`} draggable={false} />
          </motion.div>
        </AnimatePresence>

        <button
          type="button"
          className={`deck-arrow deck-arrow-left ${nearEdge === 'left' ? 'is-near' : ''}`}
          aria-label="Previous project"
          onClick={() => move(-1, -1)}
        >
          <FaChevronLeft aria-hidden="true" />
        </button>
        <button
          type="button"
          className={`deck-arrow deck-arrow-right ${nearEdge === 'right' ? 'is-near' : ''}`}
          aria-label="Next project"
          onClick={() => move(1, 1)}
        >
          <FaChevronRight aria-hidden="true" />
        </button>
      </div>
    </section>
  )
}
