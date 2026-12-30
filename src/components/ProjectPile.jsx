import { useRef } from 'react'
import { AnimatePresence, motion } from 'motion/react'
import ProjectCard from './ProjectCard.jsx'

const THROW_DISTANCE = 90 // how far a drag must go to count as a throw, in px
const THROW_SPEED = 600 // or how fast it is moving when let go, in px per second

// The same moves as the slideshow. `side` is where a thrown card goes: -1 left, 1 right.
const card = {
  waiting: { x: 0, y: 18, scale: 0.95, rotate: 0, opacity: 1, zIndex: 1 },
  top: { x: 0, y: 0, scale: 1, rotate: 0, opacity: 1, zIndex: 1 },
  thrown: (side) => ({ x: side * 1100, y: -60, rotate: side * 22, opacity: 0, zIndex: 2 }),
}

// A pile of title cards. Grab the top one and fling it either way for the next.
// `onThrow` gets the side it went to and where on the screen it was let go.
export default function ProjectPile({ ref, step, side, project, next, onThrow }) {
  const wasDragged = useRef(false)

  function handleDragEnd(event, { offset, velocity }) {
    const isThrow = Math.abs(offset.x) > THROW_DISTANCE || Math.abs(velocity.x) > THROW_SPEED
    if (isThrow) onThrow(Math.sign(offset.x), { x: event.clientX, y: event.clientY })
  }

  return (
    <div ref={ref} className="card-pile">
      <div className="card-next" inert>
        <ProjectCard project={next} />
      </div>

      <AnimatePresence initial={false} custom={side} mode="popLayout">
        <motion.div
          key={step}
          className="card-top"
          custom={side}
          variants={card}
          initial="waiting"
          animate="top"
          exit="thrown"
          transition={{ duration: 0.5, ease: 'easeOut' }}
          whileDrag={{ scale: 0.98, rotate: -2 }}
          drag="x"
          dragSnapToOrigin
          onPointerDown={() => { wasDragged.current = false }}
          onDragStart={() => { wasDragged.current = true }}
          onDragEnd={handleDragEnd}
          // Letting go over a link should not open it.
          onClickCapture={(event) => { if (wasDragged.current) event.preventDefault() }}
        >
          <ProjectCard project={project} />
        </motion.div>
      </AnimatePresence>
    </div>
  )
}
