// Drawing helpers shared by the scenes in scenes.js.

export const wrap = (value, size) => ((value % size) + size) % size

// Random numbers that come out the same every time, so a scene always looks the same.
export function createRandom(seed) {
  let state = seed
  return () => {
    state = (state * 16807) % 2147483647
    return state / 2147483647
  }
}

// An off-screen picture to paint once and reuse on every frame.
export function createLayer(width, height, paint) {
  const canvas = document.createElement('canvas')
  canvas.width = width
  canvas.height = height
  paint(canvas.getContext('2d'))
  return canvas
}

// Draws a layer moved to the left, with a second copy filling the gap it leaves.
export function scroll(ctx, layer, distance) {
  const offset = Math.round(wrap(distance, layer.width))
  ctx.drawImage(layer, -offset, 0)
  if (offset > 0) ctx.drawImage(layer, layer.width - offset, 0)
}

const toRgb = (hex) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16))

// Blends from color to color using a checked pattern instead of in-between
// shades, the way old games did it. This is called dithering.
export const PATTERN = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5]
export function paintSky(ctx, colors, bottom = ctx.canvas.height) {
  const { width, height } = ctx.canvas
  const image = ctx.createImageData(width, height)
  const steps = colors.flatMap((color, i) => {
    const from = toRgb(color)
    const to = toRgb(colors[i + 1] ?? color)
    return [0, 0.33, 0.66].map((t) => from.map((value, c) => value + (to[c] - value) * t))
  })
  for (let y = 0; y < height; y++) {
    const level = Math.min(1, y / bottom) * (steps.length - 3)
    for (let x = 0; x < width; x++) {
      const threshold = PATTERN[(y % 4) * 4 + (x % 4)] / 16
      const [red, green, blue] = steps[Math.floor(level) + (level % 1 > threshold ? 1 : 0)]
      const at = (y * width + x) * 4
      image.data[at] = red
      image.data[at + 1] = green
      image.data[at + 2] = blue
      image.data[at + 3] = 255
    }
  }
  ctx.putImageData(image, 0, 0)
}

export function paintDisc(ctx, centerX, centerY, radius, color, shade = color) {
  ctx.fillStyle = color
  for (let y = -radius; y <= radius; y++) {
    const half = Math.sqrt(radius ** 2 - y ** 2)
    ctx.fillRect(Math.round(centerX - half), Math.round(centerY + y), Math.round(half * 2), 1)
  }
  if (shade === color) return
  // Craters
  for (const [x, y, size] of [[-0.35, -0.3, 0.2], [0.35, 0.15, 0.26], [-0.2, 0.5, 0.13], [0.2, -0.55, 0.1]]) {
    paintDisc(ctx, centerX + x * radius, centerY + y * radius, radius * size, shade)
  }
}

export function paintStripedSun(ctx, centerX, centerY, radius) {
  const top = toRgb('#ffd27a')
  const bottom = toRgb('#ff4d5e')
  for (let y = -Math.round(radius); y <= radius; y++) {
    const share = (y + radius) / (radius * 2)
    // Gaps that get thicker towards the bottom.
    if (share > 0.45 && (y + 1000) % 6 < (share - 0.4) * 6) continue
    const half = Math.sqrt(Math.max(0, radius ** 2 - y ** 2))
    const step = Math.round(share * 6) / 6
    ctx.fillStyle = `rgb(${top.map((value, c) => Math.round(value + (bottom[c] - value) * step)).join(' ')})`
    ctx.fillRect(Math.round(centerX - half), Math.round(centerY + y), Math.round(half * 2), 1)
  }
}

// A patchy cloud of dots. `edge` is how much of it shows: higher shows less.
export function paintCloud(ctx, color, shift, edge) {
  const { width, height } = ctx.canvas
  const cloud = createLayer(width, height, (cloudCtx) => {
    const image = cloudCtx.createImageData(width, height)
    const [red, green, blue] = toRgb(color)
    // Clouds change slowly, so one thickness per 4x4 block is enough, and far quicker.
    for (let blockY = 0; blockY < height; blockY += 4) {
      for (let blockX = 0; blockX < width; blockX += 4) {
        const u = (blockX / height) * 3 + shift
        const v = (blockY / height) * 3
        const thickness = 0.5
          + 0.2 * Math.sin(u * 1.7 + Math.sin(v * 2.1 + shift))
          + 0.2 * Math.sin(v * 2.3 + Math.cos(u * 1.3))
          + 0.1 * Math.sin((u + v) * 4.1)
        for (let i = 0; i < 16; i++) {
          const x = blockX + (i % 4)
          const y = blockY + (i >> 2)
          if (x >= width || y >= height || thickness - edge <= (PATTERN[i] / 16) * 0.3) continue
          const at = (y * width + x) * 4
          image.data[at] = red
          image.data[at + 1] = green
          image.data[at + 2] = blue
          image.data[at + 3] = 255
        }
      }
    }
    cloudCtx.putImageData(image, 0, 0)
  })
  ctx.drawImage(cloud, 0, 0)
}

export function createStars(random, width, height, count) {
  return Array.from({ length: count }, () => ({
    x: (random() * width) | 0, y: (random() * height) | 0, phase: random() * 6, rate: 0.6 + random() * 2,
  }))
}

export function drawStars(ctx, stars, time) {
  for (const { x, y, phase, rate } of stars) {
    ctx.fillStyle = Math.sin(time * rate + phase) > 0.3 ? '#e8ecff' : '#5a6390'
    ctx.fillRect(x, y, 1, 1)
  }
}

export function createSkyline(random, width, height, { base, rise, color, lights }) {
  return createLayer(width, height, (ctx) => {
    let x = 0
    while (x < width) {
      const wide = Math.min(width - x, 9 + ((random() * 16) | 0))
      const top = Math.round(height * (base - random() * rise))
      ctx.fillStyle = color
      ctx.fillRect(x, top, wide, height - top)
      if (random() < 0.35) ctx.fillRect(x + (wide >> 1), top - 6, 1, 6)
      if (random() < 0.4) ctx.fillRect(x + 2, top - 2, Math.max(1, wide - 4), 2)
      for (let row = top + 3; row < height - 2; row += 4) {
        for (let column = x + 2; column < x + wide - 2; column += 3) {
          if (random() > lights) continue
          ctx.fillStyle = random() < 0.7 ? '#ffd27a' : random() < 0.5 ? '#8cc8ff' : '#ff6b6b'
          ctx.fillRect(column, row, 1, 2)
        }
      }
      x += wide
    }
  })
}

// Hills made of whole waves, so the right edge meets the left when it scrolls.
export function createHills(width, height, { base, rise, color, waves, snow }) {
  return createLayer(width, height, (ctx) => {
    for (let x = 0; x < width; x++) {
      const angle = (x / width) * Math.PI * 2
      const wave = waves.reduce((sum, count, i) => sum + Math.abs(Math.sin((angle * count) / 2 + i)) / (i + 1.4), 0)
      const top = Math.round(height * (base - rise * (wave - 0.7)))
      ctx.fillStyle = color
      ctx.fillRect(x, top, 1, height - top)
      if (snow && wave > 1.05) {
        ctx.fillStyle = snow
        ctx.fillRect(x, top, 1, Math.round((wave - 1.05) * 12) + (x % 3 ? 1 : 0))
      }
    }
  })
}

export function createPines(random, width, height, { base, size, color, snow, gap }) {
  return createLayer(width, height, (ctx) => {
    const ground = Math.round(height * base)
    ctx.fillStyle = color
    ctx.fillRect(0, ground, width, height - ground)
    for (let x = gap / 2; x < width; x += gap * (0.6 + random() * 0.8)) {
      const tall = Math.round(height * size * (0.6 + random() * 0.4))
      for (let row = 0; row < tall; row++) {
        // Each tier of branches starts narrow and widens again.
        const tier = Math.max(4, Math.round(tall / 5))
        const half = Math.round((row / tall) * tall * 0.2 + ((row % tier) / tier) * tall * 0.1)
        const y = ground - tall + row
        ctx.fillStyle = color
        ctx.fillRect(Math.round(x) - half, y, half * 2 + 1, 1)
        // Trees overlap the edge too, so repeat them on the other side.
        if (x + half > width) ctx.fillRect(Math.round(x) - half - width, y, half * 2 + 1, 1)
        if (x - half < 0) ctx.fillRect(Math.round(x) - half + width, y, half * 2 + 1, 1)
        if (row % tier === tier - 1) {
          ctx.fillStyle = snow
          ctx.fillRect(Math.round(x) - half, y, Math.max(1, half >> 1), 1)
        }
      }
    }
  })
}

export function createPlanet(radius) {
  const width = radius * 4
  const height = radius * 2 + 4
  return createLayer(width, height, (ctx) => {
    const middle = height / 2
    const ring = (front) => {
      for (let angle = 0; angle < Math.PI * 2; angle += 0.4 / radius) {
        if (Math.sin(angle) > 0 !== front) continue
        for (const [reach, color] of [[1.9, '#8a3350'], [1.75, '#ff6b6b'], [1.6, '#ffb08a']]) {
          ctx.fillStyle = color
          const x = Math.cos(angle) * radius * reach
          ctx.fillRect(Math.round(width / 2 + x), Math.round(middle + Math.sin(angle) * radius * reach * 0.22 - x * 0.12), 1, 1)
        }
      }
    }
    ring(false)
    const bands = ['#3c6fd1', '#5a92e6', '#2f56ad', '#7db4f5', '#3c6fd1', '#27468f']
    for (let y = -radius; y <= radius; y++) {
      const half = Math.sqrt(radius ** 2 - y ** 2)
      for (let x = -Math.round(half); x < half; x++) {
        const band = Math.floor(((y + radius) / (radius * 2.01)) * bands.length + Math.sin(x / 6) * 0.2)
        // The far side from the light is dithered into shadow.
        const shadow = (x + y) / radius - 0.35 > PATTERN[(((y % 4) + 4) % 4) * 4 + (((x % 4) + 4) % 4)] / 16
        ctx.fillStyle = shadow ? '#0d1638' : bands[Math.min(bands.length - 1, Math.max(0, band))]
        ctx.fillRect(Math.round(width / 2 + x), Math.round(middle + y), 1, 1)
      }
    }
    ring(true)
  })
}

export function drawAurora(ctx, width, height, time) {
  for (const [color, top, phase] of [['#3ad6a0', 0.16, 0], ['#5a92e6', 0.24, 2]]) {
    ctx.fillStyle = color
    for (let x = 0; x < width; x += 2) {
      const sway = Math.sin(x / 38 + time * 0.35 + phase) * 9 + Math.sin(x / 15 - time * 0.2) * 4
      const tall = height * (0.12 + 0.05 * Math.sin(x / 23 + time * 0.5 + phase))
      ctx.globalAlpha = 0.16
      ctx.fillRect(x, Math.round(height * top + sway), 2, Math.round(tall))
      ctx.globalAlpha = 0.24
      ctx.fillRect(x, Math.round(height * top + sway + tall * 0.6), 2, Math.round(tall * 0.4))
    }
  }
  ctx.globalAlpha = 1
}

// Turns rows of letters into a small picture. Each letter picks a color from the
// palette, and dots stay see-through.
export function createSprite(rows, palette, scale) {
  return createLayer(rows[0].length * scale, rows.length * scale, (ctx) => {
    rows.forEach((row, y) => {
      ;[...row].forEach((letter, x) => {
        if (letter === '.') return
        ctx.fillStyle = palette[letter]
        ctx.fillRect(x * scale, y * scale, scale, scale)
      })
    })
  })
}

// One strip of a flower field. Several, nearest last, make the whole field.
export function createFlowers(random, width, height, { top, ground, petals, count, size, tulips }) {
  return createLayer(width, height, (ctx) => {
    const y = Math.round(height * top)
    ctx.fillStyle = ground
    ctx.fillRect(0, y, width, height - y)
    for (let x = 0; x < width; x += 2) ctx.fillRect(x, y - 1 - ((random() * 2 * size) | 0), 1, 3 * size)
    for (let i = 0; i < count; i++) {
      const x = Math.floor(random() * (width - size * 3))
      const flowerY = y + Math.floor(random() * height * 0.05) - size * 2
      ctx.fillStyle = '#2f6b4a'
      ctx.fillRect(x + size, flowerY + size, size, size * 3)
      ctx.fillStyle = petals[Math.floor(random() * petals.length)]
      if (tulips) {
        // A cup with a notch in the top.
        ctx.fillRect(x, flowerY - size, size, size * 2)
        ctx.fillRect(x + size * 2, flowerY - size, size, size * 2)
        ctx.fillRect(x, flowerY, size * 3, size * 2)
      } else {
        ctx.fillRect(x, flowerY, size * 3, size)
        ctx.fillRect(x + size, flowerY - size, size, size * 3)
        ctx.fillStyle = '#fff'
        ctx.fillRect(x + size, flowerY, size, size)
      }
    }
  })
}

// A bank of round clouds hanging from the top, or rising from a line.
export function createPuffs(random, width, height, { y, size, color, count }) {
  return createLayer(width, height, (ctx) => {
    for (let i = 0; i < count; i++) {
      const x = ((i + random()) / count) * width
      const radius = height * size * (0.5 + random() * 0.5)
      const centerY = height * y + (random() - 0.5) * radius
      // Repeated past both edges, so the clouds scroll without a seam.
      for (const shift of [-width, 0, width]) paintDisc(ctx, x + shift, centerY, radius, color, color)
    }
  })
}

// A street of houses with sloping roofs. `peak` runs the roof up to a point.
export function createHouses(random, width, height, { base, rise, wall, roof, light, lights, peak }) {
  return createLayer(width, height, (ctx) => {
    let x = 0
    while (x < width) {
      const wide = Math.min(width - x, 14 + ((random() * 14) | 0))
      const roofTall = peak ? wide >> 1 : 7
      const top = Math.round(height * (base - random() * rise))
      ctx.fillStyle = wall
      ctx.fillRect(x, top, wide, height - top)
      ctx.fillStyle = roof
      for (let row = 0; row < roofTall; row++) {
        const inset = Math.round((roofTall - row) * (peak ? 1 : 0.4))
        ctx.fillRect(x + inset, top - roofTall + row, Math.max(1, wide - inset * 2), 1)
      }
      // Chimney
      if (random() < 0.6) ctx.fillRect(x + (wide >> 2) + 1, top - roofTall - 3, 2, roofTall)
      for (let row = top + 3; row < height - 3; row += 6) {
        for (let column = x + 3; column < x + wide - 3; column += 5) {
          if (random() > lights) continue
          ctx.fillStyle = light
          ctx.fillRect(column, row, 2, 3)
        }
      }
      x += wide
    }
  })
}
