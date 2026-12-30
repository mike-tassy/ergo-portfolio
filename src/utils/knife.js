import { isOnPlate, stretchOnPlate } from './slice.js'

const SHORTEST_CUT = 6 // in plate units, so brushing a corner does not count

// The knife while the button is held: where it was last, and where it entered the plate.
export function startKnife(point) {
  return { last: point, entry: isOnPlate(point) ? point : null }
}

// Moves the knife. A cut happens the moment it leaves the plate, and going back in
// and out again makes another. Returns the new knife and the cut, or null.
export function moveKnife({ last, entry }, point) {
  const stretch = stretchOnPlate(last, point)
  let start = entry ?? stretch?.enter ?? null
  // After a sharp turn on the plate, only the new direction counts.
  if (entry && hasTurned(entry, last, point)) start = last
  if (isOnPlate(point)) return { knife: { last: point, entry: start }, cut: null }

  const end = stretch?.leave ?? last
  const isCut = start && Math.hypot(end.x - start.x, end.y - start.y) >= SHORTEST_CUT
  return { knife: { last: point, entry: null }, cut: isCut ? { start, end } : null }
}

// True when the step from `last` to `point` heads well away from the stroke so far.
function hasTurned(entry, last, point) {
  const stroke = { x: last.x - entry.x, y: last.y - entry.y }
  const step = { x: point.x - last.x, y: point.y - last.y }
  const lengths = Math.hypot(stroke.x, stroke.y) * Math.hypot(step.x, step.y)
  // Very short moves are just a shaky hand.
  if (Math.hypot(stroke.x, stroke.y) < 4 || Math.hypot(step.x, step.y) < 1.5) return false
  return (stroke.x * step.x + stroke.y * step.y) / lengths < 0.5
}
