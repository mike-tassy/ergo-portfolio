import { useEffect, useImperativeHandle, useRef } from 'react'

const PIXEL = 3 // same chunky pixels as the particles
const SLASH_SECONDS = 0.32
const CHIPS_PER_SLASH = 34
const GRAVITY = 260

const between = (min, max) => min + Math.random() * (max - min)
const easeOut = (t) => 1 - (1 - t) ** 3
const clamp = (value) => Math.min(1, Math.max(0, value))

// Draws the slash and the flying chips over the screen. The parent plays them
// through its ref: slash(from, to) and chip(point), in screen pixels.
export default function SliceEffect({ ref }) {
  const canvasRef = useRef(null)
  const scene = useRef({ slashes: [], chips: [], frame: 0, last: 0 })

  useImperativeHandle(ref, () => {
    // The loop only runs while there is something to draw.
    function start() {
      if (scene.current.frame) return
      const canvas = canvasRef.current
      canvas.width = Math.ceil(window.innerWidth / PIXEL)
      canvas.height = Math.ceil(window.innerHeight / PIXEL)
      scene.current.last = performance.now()
      scene.current.frame = requestAnimationFrame(draw)
    }

    function draw(now) {
      const { slashes, chips, last } = scene.current
      const seconds = Math.min(now - last, 50) / 1000
      const ctx = canvasRef.current.getContext('2d')
      ctx.clearRect(0, 0, ctx.canvas.width, ctx.canvas.height)

      for (const slash of slashes) {
        slash.age += seconds
        drawSlash(ctx, slash)
      }
      for (const chip of chips) {
        chip.age += seconds
        chip.vy += GRAVITY * seconds
        chip.x += chip.vx * seconds
        chip.y += chip.vy * seconds
        ctx.fillStyle = chip.color
        ctx.fillRect(Math.round(chip.x), Math.round(chip.y), chip.size, chip.size)
      }

      const alive = {
        slashes: slashes.filter(({ age }) => age < SLASH_SECONDS),
        chips: chips.filter(({ age, life }) => age < life),
      }
      const busy = alive.slashes.length > 0 || alive.chips.length > 0
      if (!busy) ctx.clearRect(0, 0, ctx.canvas.width, ctx.canvas.height)
      scene.current = { ...alive, last: now, frame: busy ? requestAnimationFrame(draw) : 0 }
    }

    return {
      slash(from, to) {
        const begin = toCanvas(from)
        const end = toCanvas(to)
        scene.current.slashes.push({ from: begin, to: end, age: 0 })
        for (let i = 0; i < CHIPS_PER_SLASH; i++) {
          const along = Math.random()
          scene.current.chips.push(createChip({
            x: begin.x + (end.x - begin.x) * along,
            y: begin.y + (end.y - begin.y) * along,
          }, 110))
        }
        start()
      },
      chip(point) {
        scene.current.chips.push(createChip(toCanvas(point), 40))
        start()
      },
    }
  }, [])

  useEffect(() => () => cancelAnimationFrame(scene.current.frame), [])

  return <canvas ref={canvasRef} className="particles slice-effect" aria-hidden="true" />
}

const toCanvas = ({ x, y }) => ({ x: x / PIXEL, y: y / PIXEL })

function createChip({ x, y }, speed) {
  return {
    x,
    y,
    vx: between(-speed, speed),
    vy: between(-speed, speed * 0.3),
    age: 0,
    life: between(0.25, 0.7),
    size: Math.random() < 0.3 ? 2 : 1,
    color: Math.random() < 0.5 ? '#fff' : '#ff6b6b',
  }
}

// A crescent that shoots along the cut, thick in the middle with a red edge.
function drawSlash(ctx, { from, to, age }) {
  const time = clamp(age / SLASH_SECONDS)
  const head = easeOut(clamp(time * 1.8))
  const tail = easeOut(clamp(time * 1.8 - 0.8))
  const dx = to.x - from.x
  const dy = to.y - from.y
  const length = Math.hypot(dx, dy)

  for (const [color, extra] of [['#cf2638', 3], ['#fff', 0]]) {
    ctx.fillStyle = color
    for (let at = tail; at < head; at += 1 / length) {
      const share = (at - tail) / (head - tail)
      const size = Math.round(Math.sin(share * Math.PI) * 6 + extra * Math.sin(share * Math.PI))
      if (size < 1) continue
      const reach = at * 1.24 - 0.12 // starts before the cut and ends past it
      const bend = Math.sin(at * Math.PI) * length * 0.035
      ctx.fillRect(
        Math.round(from.x + dx * reach - (dy / length) * bend - size / 2),
        Math.round(from.y + dy * reach + (dx / length) * bend - size / 2),
        size,
        size,
      )
    }
  }
}
