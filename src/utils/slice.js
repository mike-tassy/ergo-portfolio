// The geometry behind slicing the name. The plate is the rectangle holding the
// name, measured in its own units so it works at any screen size.
export const PLATE = { width: 160, height: 90 }

const GAP = 2 // how far each cut pushes the two sides apart, in % of the plate

// One uncut piece covering the whole plate. `from` is where a piece starts its move.
export const wholePlate = {
  id: 'p',
  points: [
    { x: 0, y: 0 },
    { x: PLATE.width, y: 0 },
    { x: PLATE.width, y: PLATE.height },
    { x: 0, y: PLATE.height },
  ],
  from: { x: 0, y: 0, rotate: 0 },
  to: { x: 0, y: 0, rotate: 0 },
}

// Cuts every piece along the endless line through `start` and `end`.
export function cutPieces(pieces, start, end) {
  return pieces.flatMap((piece) => {
    const halves = splitShape(piece.points, start, end)

    return halves.map(({ points, out }, index) => ({
      // An untouched piece keeps its id, so React moves it instead of replacing it.
      id: halves.length === 1 ? piece.id : piece.id + 'ab'[index],
      points,
      from: piece.to,
      to: {
        x: piece.to.x + out.x * GAP,
        y: piece.to.y + out.y * GAP,
        rotate: piece.to.rotate + out.sign * 1.5,
      },
    }))
  })
}

// Splits a shape along a line. Returns the halves with `out`, the direction that
// leads away from the line, or just one if the line misses the shape.
function splitShape(shape, start, end) {
  const length = Math.hypot(end.x - start.x, end.y - start.y)
  // A one-unit arrow pointing straight out from the line.
  const normal = { x: -(end.y - start.y) / length, y: (end.x - start.x) / length }

  return [1, -1]
    .map((sign) => ({
      out: { x: sign * normal.x, y: sign * normal.y, sign },
      // Above 0 on the side being kept, below 0 on the other.
      points: keepSide(shape, (point) => sign * ((point.x - start.x) * normal.x + (point.y - start.y) * normal.y)),
    }))
    .filter(({ points }) => points.length > 2)
}

// Keeps the part of a shape where side(point) is positive.
function keepSide(points, side) {
  return points.flatMap((point, index) => {
    const next = points[(index + 1) % points.length]
    const a = side(point)
    const b = side(next)
    const kept = a >= 0 ? [point] : []
    // This edge crosses the line, so add the crossing point as a new corner.
    if (a * b < 0) {
      const share = a / (a - b)
      kept.push({ x: point.x + (next.x - point.x) * share, y: point.y + (next.y - point.y) * share })
    }
    return kept
  })
}

export const isOnPlate = ({ x, y }) => x >= 0 && x <= PLATE.width && y >= 0 && y <= PLATE.height

// The stretch of the line from a to b that lies on the plate, or null if it misses.
// Fast moves jump far between two events, so both ends can be off the plate.
export function stretchOnPlate(a, b) {
  let enter = 0
  let leave = 1
  for (const [axis, size] of [['x', PLATE.width], ['y', PLATE.height]]) {
    const travel = b[axis] - a[axis]
    if (travel === 0) {
      if (a[axis] < 0 || a[axis] > size) return null
      continue
    }
    const crossings = [-a[axis] / travel, (size - a[axis]) / travel].sort((p, q) => p - q)
    enter = Math.max(enter, crossings[0])
    leave = Math.min(leave, crossings[1])
  }
  if (enter > leave) return null
  const at = (share) => ({ x: a.x + (b.x - a.x) * share, y: a.y + (b.y - a.y) * share })
  return { enter: at(enter), leave: at(leave) }
}

// Where the endless line through a and b enters and leaves the plate.
export function lineAcross(a, b) {
  const far = (from, to) => ({ x: from.x + (to.x - from.x) * 100, y: from.y + (to.y - from.y) * 100 })
  return stretchOnPlate(far(b, a), far(a, b))
}

// Turns a shape into a CSS clip-path.
export function toClipPath(points) {
  const corners = points.map(({ x, y }) => `${(x / PLATE.width) * 100}% ${(y / PLATE.height) * 100}%`)
  return `polygon(${corners.join(', ')})`
}
