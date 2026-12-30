import { useEffect, useRef } from 'react'
import { createCrowd, drawCrowd } from '../utils/crowd.js'

const PIXEL = 3 // each canvas pixel covers 3 screen pixels, which gives the pixel look
const FADE_SECONDS = 0.5
const SLOWEST = 0.04 // speed left when time is fully slowed

// Draws the chosen effect over the whole screen while `active`.
// `dilation` is a motion value: 0 is normal time, 1 is almost frozen.
export default function Particles({ effect, active, dilation }) {
  const canvasRef = useRef(null)
  // Kept between runs, so particles fade out from where they are instead of jumping.
  const visibility = useRef(0)
  const crowd = useRef({ effect: null, particles: [] })

  useEffect(() => {
    if (!active && visibility.current === 0) return
    const canvas = canvasRef.current
    const ctx = canvas.getContext('2d')
    const width = (canvas.width = Math.ceil(window.innerWidth / PIXEL))
    const height = (canvas.height = Math.ceil(window.innerHeight / PIXEL))

    // Fewer particles on small screens. 1280x800 gets the full count.
    const amount = Math.ceil(effect.count * Math.min(1, (window.innerWidth * window.innerHeight) / 1_024_000))
    if (crowd.current.effect !== effect || crowd.current.particles.length !== amount) {
      crowd.current = { effect, particles: createCrowd(effect, amount, width, height) }
    }

    let frame
    let last = performance.now()
    function draw(now) {
      const seconds = Math.min(now - last, 50) / 1000
      last = now
      visibility.current = clamp(visibility.current + (active ? seconds : -seconds) / FADE_SECONDS)
      const speed = 1 - dilation.get() * (1 - SLOWEST)

      ctx.globalAlpha = visibility.current
      drawCrowd(ctx, effect, crowd.current.particles, seconds * speed)
      if (active || visibility.current > 0) frame = requestAnimationFrame(draw)
    }
    frame = requestAnimationFrame(draw)
    return () => cancelAnimationFrame(frame)
  }, [active, effect, dilation])

  return <canvas ref={canvasRef} className="particles" aria-hidden="true" />
}

const clamp = (value) => Math.min(1, Math.max(0, value))
