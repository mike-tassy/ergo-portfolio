import { PATTERN } from './sceneArt.js'

const EDGE = 0.22 // width of the dissolving edge, as a share of the whole spread

// A circle of new scene that grows from `origin`, with an edge that breaks up into
// pixels. Returns a function that paints what is left of the old scene on top.
export function createReveal(width, height, origin) {
  const centerX = origin.x * width
  const centerY = origin.y * height
  const farthest = Math.hypot(Math.max(centerX, width - centerX), Math.max(centerY, height - centerY))

  // When each pixel changes over, from 0 to 1. The pattern scatters neighbours.
  const turns = new Float32Array(width * height)
  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      const distance = Math.hypot(x - centerX, y - centerY) / farthest
      const scatter = (PATTERN[(y % 4) * 4 + (x % 4)] + 0.5) / 16
      turns[y * width + x] = distance * (1 - EDGE) + scatter * EDGE
    }
  }

  const old = createContext(width, height)
  const mask = createContext(width, height)
  const holes = mask.createImageData(width, height)

  return (ctx, drawOld, progress) => {
    for (let i = 0; i < turns.length; i++) holes.data[i * 4 + 3] = turns[i] < progress ? 255 : 0
    mask.putImageData(holes, 0, 0)

    old.globalCompositeOperation = 'source-over'
    drawOld(old)
    // Cuts the changed pixels out of the old scene, so the new one shows through.
    old.globalCompositeOperation = 'destination-out'
    old.drawImage(mask.canvas, 0, 0)
    ctx.drawImage(old.canvas, 0, 0)
  }
}

function createContext(width, height) {
  const canvas = document.createElement('canvas')
  canvas.width = width
  canvas.height = height
  return canvas.getContext('2d')
}
