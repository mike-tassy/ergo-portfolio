import { useEffect, useReducer, useRef, useState } from 'react'
import { motion, useAnimationFrame, useMotionValue, useReducedMotion, useTransform } from 'motion/react'
import { FaRotateLeft } from 'react-icons/fa6'
import Particles from './Particles.jsx'
import SliceEffect from './SliceEffect.jsx'
import { useSettings } from '../context/SettingsContext.jsx'
import { profile } from '../data/profile.js'
import { moveKnife, startKnife } from '../utils/knife.js'
import { cutPieces, isOnPlate, lineAcross, PLATE, toClipPath, wholePlate } from '../utils/slice.js'

const CUTS_NEEDED = 4
const SLOW_DOWN_SECONDS = 2.4 // hovering this long slows time fully
const SPEED_UP_SECONDS = 0.6
const FALL_APART_MS = 550 // pause after the last cut before the pieces fly off

const clamp = (value) => Math.min(1, Math.max(0, value))

const uncut = { pieces: [wholePlate], cuts: 0 }

// A reducer, because a fast zigzag can make two cuts before React draws the first.
function sliceReducer(state, action) {
  if (action.type === 'reset') return uncut
  if (state.cuts >= CUTS_NEEDED) return state
  return { pieces: cutPieces(state.pieces, action.start, action.end), cuts: state.cuts + 1 }
}

// The name on the home page. Hovering slows time and brings a prompt into focus,
// and slicing the name enough times reveals the photo underneath.
export default function NameReveal() {
  const { effect } = useSettings()
  const reducedMotion = useReducedMotion()
  const [hovered, setHovered] = useState(false)
  const [{ pieces, cuts }, dispatch] = useReducer(sliceReducer, uncut)
  const [revealed, setRevealed] = useState(false)
  const plateRef = useRef(null)
  const closeness = useRef(1) // 1 with the cursor in the middle of the plate, 0 at a corner
  const knife = useRef(null) // see knife.js, null while the button is up
  const effectRef = useRef(null)
  const cutsLeft = CUTS_NEEDED - cuts
  const progress = cutsLeft > 0 ? `${cutsLeft} more to go` : ''
  const active = hovered && !revealed

  // 0 is normal time, 1 is almost frozen. It builds up for as long as you hover.
  const dilation = useMotionValue(0)
  // How sharp and large the prompt is, from 0 to 1.
  const focus = useMotionValue(0)
  const promptScale = useTransform(focus, [0, 1], [0.5, 1.5])
  const promptBlur = useTransform(focus, (value) => `blur(${(1 - value) * 8}px)`)
  const promptOpacity = useTransform(focus, [0, 0.4], [0, 1])

  useAnimationFrame((time, delta) => {
    if (reducedMotion) {
      focus.set(active ? 0.6 : 0)
      return
    }
    const seconds = Math.min(delta, 50) / 1000
    const change = active ? seconds / SLOW_DOWN_SECONDS : -seconds / SPEED_UP_SECONDS
    dilation.set(clamp(dilation.get() + change))
    // The prompt waits until time is visibly slowing, then follows the cursor.
    const target = clamp((dilation.get() - 0.2) / 0.8) * (0.35 + 0.65 * closeness.current)
    focus.set(focus.get() + (target - focus.get()) * Math.min(1, seconds * 8))
  })

  // Once the last cut is made, let the pieces hang for a moment and then go.
  useEffect(() => {
    if (cutsLeft > 0) return
    const timer = setTimeout(() => setRevealed(true), FALL_APART_MS)
    return () => clearTimeout(timer)
  }, [cutsLeft])

  function toPlate(event) {
    const box = plateRef.current.getBoundingClientRect()
    return {
      x: ((event.clientX - box.left) / box.width) * PLATE.width,
      y: ((event.clientY - box.top) / box.height) * PLATE.height,
    }
  }

  function toScreen(point) {
    const box = plateRef.current.getBoundingClientRect()
    return {
      x: box.left + (point.x / PLATE.width) * box.width,
      y: box.top + (point.y / PLATE.height) * box.height,
    }
  }

  function cut(start, end) {
    if (cutsLeft <= 0) return
    dispatch({ type: 'cut', start, end })
    // The slash runs the full width of the plate, like the cut itself.
    const line = lineAcross(start, end)
    effectRef.current?.slash(toScreen(line.enter), toScreen(line.leave))
  }

  function handlePointerDown(event) {
    if (event.button !== 0) return
    // Keeps the moves coming here even when the cursor leaves the button.
    event.currentTarget.setPointerCapture(event.pointerId)
    knife.current = startKnife(toPlate(event))
  }

  function handlePointerMove(event) {
    const point = toPlate(event)
    const fromMiddle = Math.hypot(point.x / PLATE.width - 0.5, point.y / PLATE.height - 0.5)
    closeness.current = clamp(1 - fromMiddle / 0.7)
    setHovered(true)
    if (!knife.current) return
    const moved = moveKnife(knife.current, point)
    knife.current = moved.knife
    if (moved.cut) cut(moved.cut.start, moved.cut.end)
    else if (cutsLeft > 0 && isOnPlate(point)) effectRef.current?.chip(toScreen(point))
  }

  // Enter and Space make a cut at a random angle. Mouse clicks do nothing here.
  function handleClick(event) {
    if (event.detail !== 0) return
    const middle = { x: PLATE.width * (0.3 + Math.random() * 0.4), y: PLATE.height / 2 }
    const angle = Math.random() * Math.PI
    cut(middle, { x: middle.x + Math.cos(angle), y: middle.y + Math.sin(angle) })
  }

  function reset() {
    dispatch({ type: 'reset' })
    setRevealed(false)
    setHovered(false)
  }

  return (
    <div className="name-reveal">
      <h1 className="sr-only">{profile.name}</h1>
      <motion.div
        className="name-veil"
        initial={false}
        animate={{ opacity: active ? 0.8 : 0 }}
        transition={{ duration: 0.5 }}
      />
      <Particles effect={effect} active={active && !reducedMotion} dilation={dilation} />
      {!reducedMotion && <SliceEffect ref={effectRef} />}

      <motion.div
        ref={plateRef}
        className="plate"
        initial={false}
        animate={{ scale: active ? 1.12 : 1 }}
        transition={{ duration: 0.5, ease: 'easeOut' }}
      >
        {/* Hidden until the first cut and trimmed until the last, so its edges never show. */}
        <img
          className="plate-photo"
          src={profile.photo.src}
          alt={revealed ? profile.photo.alt : ''}
          style={{
            visibility: cuts > 0 ? 'visible' : 'hidden',
            clipPath: revealed ? 'inset(0%)' : 'inset(6%)',
          }}
        />

        {pieces.map(({ id, points, from, to }) => (
          <motion.div
            key={id}
            className="plate-piece"
            aria-hidden="true"
            style={{ clipPath: toClipPath(points), '--letters': profile.name.length }}
            initial={toMotion(from)}
            animate={revealed ? { ...toMotion(to, 16), opacity: 0 } : toMotion(to)}
            // A cut knocks the pieces apart with a bounce. The last one lets them fly off.
            transition={revealed ? { duration: 1, ease: 'easeOut' } : { type: 'spring', stiffness: 500, damping: 11 }}
          >
            <span className="plate-name">{profile.name}</span>
          </motion.div>
        ))}

        {revealed ? (
          <motion.div
            className="plate-caption"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.6, delay: 0.5 }}
          >
            <p role="status">This is {profile.creator}, my creator</p>
            <button type="button" className="slide-toggle" aria-label="Put the name back together" onClick={reset}>
              <FaRotateLeft aria-hidden="true" />
            </button>
          </motion.div>
        ) : (
          <>
            <button
              type="button"
              className="plate-knife"
              aria-label={`Slice the name to reveal a photo, ${cutsLeft} cuts left`}
              onPointerDown={handlePointerDown}
              onPointerMove={handlePointerMove}
              onPointerUp={() => { knife.current = null }}
              onPointerCancel={() => { knife.current = null }}
              onPointerLeave={() => setHovered(false)}
              onFocus={() => setHovered(true)}
              onBlur={() => setHovered(false)}
              onClick={handleClick}
            />
            <motion.p
              className="plate-prompt"
              aria-hidden="true"
              style={{ scale: promptScale, filter: promptBlur, opacity: promptOpacity }}
            >
              {cuts === 0 ? 'Slice to reveal' : progress}
            </motion.p>
            {!active && (
              <p className="plate-touch-hint" aria-hidden="true">{cuts === 0 ? 'Swipe to slice' : progress}</p>
            )}
          </>
        )}
      </motion.div>
    </div>
  )
}

// Where a piece sits, as values Motion can animate. `spread` throws it further out.
function toMotion({ x, y, rotate }, spread = 1) {
  return { x: `${x * spread}%`, y: `${y * spread}%`, rotate: rotate * spread }
}
