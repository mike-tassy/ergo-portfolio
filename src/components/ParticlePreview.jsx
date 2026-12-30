import { useEffect, useRef } from 'react'
import { useReducedMotion } from 'motion/react'
import { createCrowd, drawCrowd } from '../utils/crowd.js'

// A small moving sample of one particle effect.
export default function ParticlePreview({ effect }) {
  const canvasRef = useRef(null)
  const reducedMotion = useReducedMotion()

  useEffect(() => {
    const ctx = canvasRef.current.getContext('2d')
    const { width, height } = ctx.canvas
    const crowd = createCrowd(effect, Math.ceil(effect.count / 4), width, height)
    if (reducedMotion) {
      drawCrowd(ctx, effect, crowd, 0)
      return
    }

    let last = performance.now()
    let frame = requestAnimationFrame(function draw(now) {
      drawCrowd(ctx, effect, crowd, Math.min(now - last, 50) / 1000)
      last = now
      frame = requestAnimationFrame(draw)
    })
    return () => cancelAnimationFrame(frame)
  }, [effect, reducedMotion])

  return <canvas ref={canvasRef} width="64" height="36" />
}
