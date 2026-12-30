import { useEffect, useRef } from 'react'
import { animate, useReducedMotion } from 'motion/react'
import { createReveal } from '../utils/reveal.js'
import { scenes } from '../utils/scenes.js'

const PIXEL = 4 // screen pixels per scene pixel
const REVEAL_SECONDS = 1.1
const PREPARE_AFTER_MS = 1300 // once the last change has finished

// Fills the page with a moving scene. When `index` changes, the new scene spreads
// out from `origin` ({ x, y } as shares of the width and height) over the old one.
export default function SceneBackdrop({ index, origin }) {
  const canvasRef = useRef(null)
  const shown = useRef(null) // draws whatever was on screen before this change
  const prepared = useRef(null) // the next scene, built early so a throw does not stutter
  const reducedMotion = useReducedMotion()

  useEffect(() => {
    const canvas = canvasRef.current
    const ctx = canvas.getContext('2d')
    let drawOld = reducedMotion || !origin ? null : shown.current
    let drawScene
    let reveal
    let progress = 0

    function resize() {
      canvas.width = Math.max(1, Math.ceil(canvas.clientWidth / PIXEL))
      canvas.height = Math.max(1, Math.ceil(canvas.clientHeight / PIXEL))
      const size = `${canvas.width}x${canvas.height}`
      const ready = prepared.current
      drawScene = ready?.index === index && ready.size === size
        ? ready.draw
        : scenes[index].build(canvas.width, canvas.height)
      if (drawOld) reveal = createReveal(canvas.width, canvas.height, origin)
      if (reducedMotion) drawScene(ctx, 0)
    }

    function prepareNext() {
      const next = (index + 1) % scenes.length
      const { width, height } = canvas
      prepared.current = { index: next, size: `${width}x${height}`, draw: scenes[next].build(width, height) }
    }

    function draw(now) {
      drawScene(ctx, now / 1000)
      if (drawOld) reveal(ctx, (oldCtx) => drawOld(oldCtx, now / 1000), progress)
      frame = requestAnimationFrame(draw)
    }

    let frame = 0
    let size = ''
    resize()
    const observer = new ResizeObserver(() => {
      const newSize = `${canvas.clientWidth}x${canvas.clientHeight}`
      // The first call only reports the size already used above.
      if (size && size !== newSize) {
        drawOld = null // it was made for the old size
        resize()
      }
      size = newSize
    })
    observer.observe(canvas)
    if (!reducedMotion) frame = requestAnimationFrame(draw)
    const timer = setTimeout(prepareNext, PREPARE_AFTER_MS)

    const spread = drawOld && animate(0, 1, {
      duration: REVEAL_SECONDS,
      ease: [0.45, 0, 0.25, 1],
      onUpdate: (value) => { progress = value },
      onComplete: () => { drawOld = null },
    })

    return () => {
      cancelAnimationFrame(frame)
      clearTimeout(timer)
      spread?.stop()
      observer.disconnect()
      // Changed again halfway? Carry on from a picture of the mix, so nothing jumps.
      shown.current = drawOld ? takePicture(canvas) : drawScene
    }
  }, [index, origin, reducedMotion])

  return (
    <div className="scene-area" aria-hidden="true">
      <canvas ref={canvasRef} className="scene-backdrop" />
    </div>
  )
}

function takePicture(canvas) {
  const picture = document.createElement('canvas')
  picture.width = canvas.width
  picture.height = canvas.height
  picture.getContext('2d').drawImage(canvas, 0, 0)
  return (ctx) => ctx.drawImage(picture, 0, 0)
}
