// Moving pixel-art backgrounds. Each scene is a stack of layers drawn once, then
// scrolled at different speeds, which makes near things pass faster than far ones.
// This is called parallax.
//
// build(width, height) prepares a scene for that canvas size and returns
// draw(ctx, time), which paints one frame. `time` is in seconds.

import {
  createFlowers, createHills, createHouses, createLayer, createPines, createPlanet, createPuffs, createRandom, createSkyline,
  createSprite, createStars, drawAurora, drawStars, paintCloud, paintDisc, paintSky, paintStripedSun, scroll, wrap,
} from './sceneArt.js'

export const scenes = [
  { id: 'meadow', label: 'Meteor meadow', build: buildMeadow },
  { id: 'city', label: 'Night city', build: buildCity },
  { id: 'paris', label: 'Blue moon', build: buildParis },
  { id: 'wall', label: 'Behind the wall', build: buildWall },
  { id: 'space', label: 'Deep space', build: buildSpace },
  { id: 'tulips', label: 'Tulips and thunder', build: buildTulips },
  { id: 'sunset', label: 'Red sunset', build: buildSunset },
  { id: 'forest', label: 'Snowy forest', build: buildForest },
]

function buildCity(width, height) {
  const random = createRandom(7)
  const sky = createLayer(width, height, (ctx) => {
    paintSky(ctx, ['#02030a', '#080d26', '#1c1038', '#4a1736'])
  })
  const moon = createLayer(width, height, (ctx) => {
    paintDisc(ctx, width * 0.76, height * 0.27, height * 0.12, '#ff6b6b', '#d94a58')
  })
  const stars = createStars(random, width, height * 0.5, 60)
  const far = createSkyline(random, width, height, { base: 0.62, rise: 0.2, color: '#1a1a42', lights: 0.06 })
  const middle = createSkyline(random, width, height, { base: 0.74, rise: 0.24, color: '#0f1029', lights: 0.16 })
  const near = createSkyline(random, width, height, { base: 0.9, rise: 0.24, color: '#05060f', lights: 0.24 })
  const cars = Array.from({ length: 5 }, (_, i) => ({
    x: random() * width, y: height * (0.42 + random() * 0.26), speed: (i % 2 ? -1 : 1) * (18 + random() * 22),
  }))

  return (ctx, time) => {
    ctx.drawImage(sky, 0, 0)
    drawStars(ctx, stars, time)
    ctx.drawImage(moon, 0, 0)
    scroll(ctx, far, time * 3)
    scroll(ctx, middle, time * 7)
    for (const { x, y, speed } of cars) {
      const at = Math.round(wrap(x + time * speed, width + 20)) - 10
      const front = speed > 0 ? 3 : 0
      ctx.fillStyle = '#39406b'
      ctx.fillRect(at, y | 0, 4, 1)
      ctx.fillStyle = '#ff6b6b'
      ctx.fillRect(at + 3 - front, y | 0, 1, 1)
      ctx.fillStyle = '#fff3c4'
      ctx.fillRect(at + front, y | 0, 1, 1)
    }
    scroll(ctx, near, time * 15)
  }
}

function buildSunset(width, height) {
  const horizon = Math.round(height * 0.68)
  const sky = createLayer(width, height, (ctx) => {
    paintSky(ctx, ['#08020c', '#2a0a24', '#7a1430', '#e0483f'], horizon)
    paintStripedSun(ctx, width * 0.68, horizon - height * 0.12, height * 0.27)
  })
  const stars = createStars(createRandom(3), width, height * 0.3, 40)
  const far = createHills(width, height, { base: 0.62, rise: 0.09, color: '#4d1233', waves: [2, 5, 11] })
  const near = createHills(width, height, { base: 0.67, rise: 0.07, color: '#210817', waves: [3, 7, 17] })

  const depth = height - horizon
  // The lines running towards the viewer never move, so they are painted once.
  const lanes = createLayer(width, depth, (ctx) => {
    ctx.fillStyle = '#8a1b33'
    for (let line = -14; line <= 14; line++) {
      for (let y = 1; y < depth; y++) {
        const spread = 0.25 + (y / depth) * 1.6
        ctx.fillRect(Math.round(width / 2 + (line * width * spread) / 14), y, 1, 1)
      }
    }
  })

  return (ctx, time) => {
    ctx.drawImage(sky, 0, 0)
    drawStars(ctx, stars, time)
    scroll(ctx, far, time * 3)
    scroll(ctx, near, time * 7)

    // The floor: cross lines that spread out as they come closer.
    ctx.fillStyle = '#0c0310'
    ctx.fillRect(0, horizon, width, height - horizon)
    ctx.fillStyle = '#cf2638'
    ctx.fillRect(0, horizon, width, 1)
    for (let i = 0; i < 9; i++) {
      const share = (i + (time * 0.5) % 1) / 9
      ctx.fillStyle = share > 0.35 ? '#cf2638' : '#6e1730'
      ctx.fillRect(0, horizon + Math.round(share ** 2.2 * depth), width, 1)
    }
    ctx.drawImage(lanes, 0, horizon)
  }
}

function buildSpace(width, height) {
  const random = createRandom(21)
  const sky = createLayer(width, height, (ctx) => {
    paintSky(ctx, ['#02020a', '#04061a', '#02020a'])
    paintCloud(ctx, '#12235c', 0.0, 0.52)
    paintCloud(ctx, '#3d1040', 2.4, 0.62)
    paintCloud(ctx, '#7a1c3c', 2.6, 0.8)
  })
  const layers = [[90, 1.5, '#59658f'], [50, 5, '#b0c4ff'], [22, 12, '#ffffff']].map(([count, speed, color]) => ({
    speed,
    layer: createLayer(width, height, (ctx) => {
      ctx.fillStyle = color
      for (let i = 0; i < count; i++) ctx.fillRect((random() * width) | 0, (random() * height) | 0, 1, 1)
    }),
  }))
  const planet = createPlanet(Math.round(height * 0.17))
  const rocks = Array.from({ length: 9 }, () => ({
    x: random() * width, y: height * (0.1 + random() * 0.8), size: 2 + ((random() * 4) | 0), speed: 16 + random() * 20,
  }))

  return (ctx, time) => {
    ctx.drawImage(sky, 0, 0)
    for (const { layer, speed } of layers) scroll(ctx, layer, time * speed)
    ctx.drawImage(planet, Math.round(width * 0.74 - planet.width / 2), Math.round(height * 0.36 - planet.height / 2 + Math.sin(time * 0.5) * 3))
    for (const { x, y, size, speed } of rocks) {
      const at = Math.round(wrap(x - time * speed, width + 20)) - 10
      ctx.fillStyle = '#3a3f5c'
      ctx.fillRect(at, (y | 0) + 1, size + 2, size)
      ctx.fillRect(at + 1, y | 0, size, size + 2)
      ctx.fillStyle = '#707aa8'
      ctx.fillRect(at + 1, (y | 0) + 1, size - 1, 1)
    }
    // A shooting star every six seconds.
    const flight = (time % 6) / 0.9
    if (flight < 1) {
      const start = (Math.floor(time / 6) * 97) % width
      for (let i = 0; i < 14; i++) {
        ctx.fillStyle = i < 3 ? '#fff' : '#8cc8ff'
        ctx.fillRect(Math.round(start - flight * width * 0.5) + i, Math.round(flight * height * 0.5) - (i >> 1), 1, 1)
      }
    }
  }
}

function buildForest(width, height) {
  const random = createRandom(11)
  const sky = createLayer(width, height, (ctx) => {
    paintSky(ctx, ['#02040c', '#061b38', '#0c3a55', '#1b5a6b'])
  })
  const moon = createLayer(width, height, (ctx) => {
    paintDisc(ctx, width * 0.8, height * 0.2, height * 0.07, '#f2f4f8', '#c3cbe0')
  })
  const stars = createStars(random, width, height * 0.45, 70)
  const hills = createHills(width, height, { base: 0.66, rise: 0.12, color: '#0c2c44', waves: [2, 3, 7], snow: '#cfe3f2' })
  const far = createPines(random, width, height, { base: 0.76, size: 0.13, color: '#0a2233', snow: '#5f8ba5', gap: 7 })
  const near = createPines(random, width, height, { base: 0.92, size: 0.3, color: '#04101b', snow: '#b9d6e8', gap: 20 })
  const flakes = Array.from({ length: 90 }, () => ({
    x: random() * width, y: random() * height, fall: 10 + random() * 22, size: random() < 0.25 ? 2 : 1,
  }))

  return (ctx, time) => {
    ctx.drawImage(sky, 0, 0)
    drawStars(ctx, stars, time)
    drawAurora(ctx, width, height, time)
    ctx.drawImage(moon, 0, 0)
    scroll(ctx, hills, time * 2)
    scroll(ctx, far, time * 5)
    scroll(ctx, near, time * 13)
    ctx.fillStyle = '#fff'
    for (const { x, y, fall, size } of flakes) {
      const drift = Math.sin(time * 0.8 + x) * 4 - time * 9
      ctx.fillRect(Math.round(wrap(x + drift, width)), Math.round(wrap(y + time * fall, height)), size, size)
    }
  }
}

// Walkers crossing a field of blue flowers under a meteor shower.
function buildMeadow(width, height) {
  const random = createRandom(31)
  const sky = createLayer(width, height, (ctx) => paintSky(ctx, ['#03061a', '#0a1a45', '#1c4a78', '#5fa3a8'], height * 0.76))
  const stars = createStars(random, width, height * 0.6, 120)
  const far = createHills(width, height, { base: 0.68, rise: 0.12, color: '#1b466a', waves: [2, 3, 7] })
  paintCastle(far.getContext('2d'), Math.round(width * 0.62), Math.round(height * 0.6), '#1b466a')
  const near = createHills(width, height, { base: 0.76, rise: 0.08, color: '#11304a', waves: [3, 4, 9] })
  const petals = ['#8cc8ff', '#5a92e6', '#b9dcff']
  const field = [
    { top: 0.8, ground: '#0f2f3a', count: 50, size: 1 },
    { top: 0.84, ground: '#0c2731', count: 45, size: 1 },
    { top: 0.89, ground: '#091e28', count: 34, size: 2 },
    { top: 0.95, ground: '#06151d', count: 26, size: 2 },
  ].map((row) => createFlowers(random, width, height, { ...row, petals }))
  const meteors = Array.from({ length: 9 }, () => ({
    x: random() * 1.3, y: random() * 0.35, delay: random() * 7, length: 8 + random() * 16,
  }))
  const scale = height > 220 ? 3 : 2
  const walkers = [['#e8ecff', '#cf2638', true], ['#5b3a7a', '#ffd27a', true], ['#7a2432', '#c3cbe0', false]].map(([cloak, trim, staff]) =>
    WALK.map((legs) => {
      const rows = [...WALKER, legs].map((row) => (staff ? row : row.replace(/[gr]/g, '.')))
      return createSprite(rows, { ...PEOPLE, c: cloak, w: trim }, scale)
    }))

  return (ctx, time) => {
    ctx.drawImage(sky, 0, 0)
    drawStars(ctx, stars, time)
    for (const { x, y, delay, length } of meteors) {
      const flight = ((time + delay) % 7) / 1.4
      if (flight > 1) continue
      const headX = (x - flight * 0.4) * width
      const headY = (y + flight * 0.35) * height
      for (let i = 0; i < length; i++) {
        ctx.fillStyle = i < 3 ? '#fff' : i < length * 0.6 ? '#b9dcff' : '#5a92e6'
        ctx.fillRect(Math.round(headX + i), Math.round(headY - i * 0.6), 1, 1)
      }
    }
    scroll(ctx, far, time * 2)
    scroll(ctx, near, time * 5)
    scroll(ctx, field[0], time * 8)
    scroll(ctx, field[1], time * 10)
    walkers.forEach((frames, i) => {
      const step = Math.floor(time * 3 + i * 0.7) % 2
      const x = width * 0.88 - i * 14 * scale
      ctx.drawImage(frames[step], Math.round(x), Math.round(height * 0.9 - frames[0].height - step))
    })
    scroll(ctx, field[2], time * 13)
    scroll(ctx, field[3], time * 18)
  }
}

// Old Paris under a huge blue moon, with a caped figure on the rooftops.
function buildParis(width, height) {
  const random = createRandom(43)
  const sky = createLayer(width, height, (ctx) => {
    paintSky(ctx, ['#02040f', '#07123a', '#12306b', '#2c62a8'])
    for (const [size, color] of [[0.34, '#143a7d'], [0.3, '#1f4f9e']]) paintDisc(ctx, width * 0.78, height * 0.36, height * size, color, color)
    paintDisc(ctx, width * 0.78, height * 0.36, height * 0.26, '#8cc0ff', '#6a9fe6')
  })
  // The moon is part of the sky, so keep the stars off it.
  const stars = createStars(random, width, height * 0.5, 50)
    .filter(({ x, y }) => Math.hypot(x - width * 0.78, y - height * 0.36) > height * 0.35)
  const far = createHouses(random, width, height, { base: 0.74, rise: 0.05, wall: '#0c2150', roof: '#0c2150', light: '#ffd27a', lights: 0.12 })
  paintTower(far.getContext('2d'), width * 0.95, height * 0.74, height * 0.52, '#0c2150')
  const near = createHouses(random, width, height, { base: 0.86, rise: 0.07, wall: '#060e2a', roof: '#0a173c', light: '#ffd27a', lights: 0.35 })
  const scale = height > 220 ? 3 : 2
  const figure = CAPE.map((rows) => createSprite(rows, { k: '#02040d', r: '#cf2638', s: '#e8c9b0', b: '#8cc8ff' }, scale))
  const motes = Array.from({ length: 36 }, () => ({ x: random() * width, y: random() * height, rise: 5 + random() * 10, phase: random() * 6 }))
  const roofTop = Math.round(height * 0.84)
  const roofX = Math.round(width * 0.84)

  return (ctx, time) => {
    ctx.drawImage(sky, 0, 0)
    drawStars(ctx, stars, time)
    drawAirship(ctx, wrap(width * 0.6 + time * 5, width + 60) - 40, height * 0.24 + Math.sin(time * 0.6) * 2)
    scroll(ctx, far, time * 2)
    scroll(ctx, near, time * 7)

    ctx.fillStyle = '#02040d'
    for (let row = 0; row < height - roofTop; row++) ctx.fillRect(roofX - 6 - row, roofTop + row, width, 1)
    ctx.drawImage(figure[Math.floor(time * 4) % 2], roofX, roofTop - figure[0].height)

    motes.forEach(({ x, y, rise, phase }, i) => {
      ctx.fillStyle = i % 3 ? '#8cc8ff' : '#dff0ff'
      ctx.fillRect(Math.round(wrap(x + Math.sin(time + phase) * 6, width)), Math.round(wrap(y - time * rise, height)), i % 4 ? 1 : 2, 1)
    })
  }
}

// A walled town at dusk, with something enormous looking over the wall.
function buildWall(width, height) {
  const random = createRandom(57)
  const wallTop = Math.round(height * 0.46)
  const sky = createLayer(width, height, (ctx) => paintSky(ctx, ['#1d0f2b', '#7a2a3c', '#d9643c', '#ffd27a'], height * 0.56))
  const clouds = createPuffs(random, width, height, { y: 0.3, size: 0.07, color: '#c9553f', count: 12 })
  const giant = createLayer(width, height, (ctx) => paintGiant(ctx, width * 0.76, wallTop, height))
  const wall = createLayer(width, height, (ctx) => {
    ctx.fillStyle = '#75614f'
    ctx.fillRect(0, wallTop, width, height)
    ctx.fillStyle = '#5b4a3f'
    for (let row = 0; wallTop + row * 5 < height; row++) {
      ctx.fillRect(0, wallTop + row * 5, width, 1)
      for (let x = row % 2 ? 0 : 6; x < width; x += 12) ctx.fillRect(x, wallTop + row * 5, 1, 5)
    }
    ctx.fillStyle = '#a8896a'
    ctx.fillRect(0, wallTop, width, 2)
    // Fingers hooked over the edge.
    for (const hand of [0.6, 0.88]) {
      for (let finger = 0; finger < 4; finger++) {
        ctx.fillStyle = '#7d2f2a'
        ctx.fillRect(Math.round(width * hand) + finger * 5, wallTop - 3, 4, 10 - Math.abs(finger - 1.5) * 2)
        ctx.fillStyle = '#c9634a'
        ctx.fillRect(Math.round(width * hand) + finger * 5, wallTop - 3, 1, 7)
      }
    }
  })
  const far = createHouses(random, width, height, { base: 0.82, rise: 0.05, wall: '#4a3438', roof: '#6e2f30', light: '#ffd27a', lights: 0.2, peak: true })
  const near = createHouses(random, width, height, { base: 0.95, rise: 0.05, wall: '#1f141c', roof: '#3a1a22', light: '#ffd27a', lights: 0.4, peak: true })
  const birds = Array.from({ length: 9 }, (_, i) => ({ x: random() * 40 + i * 6, y: height * (0.1 + random() * 0.16), phase: random() * 6 }))
  const steam = Array.from({ length: 26 }, () => ({ x: (random() - 0.5) * height * 0.6, delay: random() * 4, size: 2 + random() * 4 }))

  return (ctx, time) => {
    ctx.drawImage(sky, 0, 0)
    scroll(ctx, clouds, time * 3)
    ctx.drawImage(giant, 0, Math.round(Math.sin(time * 0.5) * 3 + 3))
    ctx.fillStyle = '#ffe3c2'
    for (const { x, delay, size } of steam) {
      const life = ((time + delay) % 4) / 4
      ctx.globalAlpha = 0.45 * (1 - life)
      ctx.fillRect(Math.round(width * 0.76 + x + life * 10), Math.round(wallTop - life * height * 0.42), size | 0, size | 0)
    }
    ctx.globalAlpha = 1
    ctx.drawImage(wall, 0, 0)
    ctx.fillStyle = '#fff'
    for (const { x, y, phase } of birds) {
      const at = Math.round(wrap(x + time * 14, width + 60)) - 30
      const wing = Math.sin(time * 9 + phase) > 0 ? -1 : 1
      ctx.fillRect(at, y | 0, 1, 1)
      ctx.fillRect(at - 2, (y | 0) + wing, 2, 1)
      ctx.fillRect(at + 1, (y | 0) + wing, 2, 1)
    }
    drawSwinger(ctx, width, wallTop, time)
    scroll(ctx, far, time * 4)
    scroll(ctx, near, time * 11)
  }
}

// A small robot in a tulip field while a horned shadow waits in the storm.
function buildTulips(width, height) {
  const random = createRandom(71)
  const sky = createLayer(width, height, (ctx) => paintSky(ctx, ['#07060f', '#1f1830', '#4a2f4c', '#b05a58'], height * 0.78))
  const clouds = [
    { y: 0.3, size: 0.13, color: '#2e2440', count: 12, speed: 3 },
    { y: 0.16, size: 0.15, color: '#1f1a30', count: 12, speed: 6 },
    { y: 0.02, size: 0.16, color: '#110f1d', count: 12, speed: 10 },
  ].map(({ speed, ...look }) => ({ speed, layer: createPuffs(random, width, height, look) }))
  const shadow = createLayer(width, height, (ctx) => paintHornedShadow(ctx, width * 0.74, height, '#1a1428'))
  const hills = createHills(width, height, { base: 0.74, rise: 0.05, color: '#2a1a2e', waves: [2, 5, 9] })
  const field = [
    { top: 0.77, ground: '#1c3a2c', count: 80, size: 1, petals: ['#ffd27a', '#fff3c4'] },
    { top: 0.81, ground: '#183326', count: 70, size: 1, petals: ['#ff6b6b', '#ff8f7a'] },
    { top: 0.86, ground: '#122a20', count: 46, size: 2, petals: ['#f2f4f8', '#ffc2d4'] },
    { top: 0.94, ground: '#0c1f18', count: 40, size: 2, petals: ['#cf2638', '#ff6b6b'] },
  ].map((row) => createFlowers(random, width, height, { ...row, tulips: true }))
  const scale = height > 220 ? 3 : 2
  const robot = ['#8cf0ff', '#3a6b80'].map((eyes) => createSprite(ROBOT, { g: '#9aa4bd', d: '#5f6880', e: eyes, r: '#ff6b6b', t: '#cf2638', l: '#4fa06a' }, scale))
  const petals = Array.from({ length: 30 }, () => ({ x: random() * width, y: random() * height, fall: 4 + random() * 9, phase: random() * 6 }))

  return (ctx, time) => {
    ctx.drawImage(sky, 0, 0)
    // One soft flash of lightning every nine seconds.
    const flash = Math.max(0, 1 - (time % 9) / 0.7)
    ctx.globalAlpha = flash * 0.3
    ctx.fillStyle = '#ffd9d0'
    ctx.fillRect(0, 0, width, height)
    ctx.globalAlpha = 1
    scroll(ctx, clouds[0].layer, time * clouds[0].speed)
    ctx.drawImage(shadow, 0, 0)
    ctx.fillStyle = Math.sin(time * 1.3) > -0.6 ? '#ffb347' : '#8a4a2a'
    for (const side of [-1, 1]) ctx.fillRect(Math.round(width * 0.74 + side * height * 0.045) - 1, Math.round(height * 0.38), 3, 2)
    scroll(ctx, clouds[1].layer, time * clouds[1].speed)
    scroll(ctx, clouds[2].layer, time * clouds[2].speed)
    scroll(ctx, hills, time * 1)
    // The robot stands still, so the field barely moves around it.
    field.forEach((row, i) => {
      if (i === 3) ctx.drawImage(robot[time % 4 < 0.2 ? 1 : 0], Math.round(width * 0.86), Math.round(height * 0.95 - robot[0].height))
      ctx.drawImage(row, 0, Math.round(Math.sin(time * 1.2 + i) * 0.8))
    })
    petals.forEach(({ x, y, fall, phase }, i) => {
      ctx.fillStyle = i % 3 ? '#ff6b6b' : '#ffc2d4'
      ctx.fillRect(Math.round(wrap(x + time * 16 + Math.sin(time + phase) * 5, width)), Math.round(wrap(y + time * fall, height)), i % 2 ? 2 : 1, 1)
    })
  }
}

// --- Small pictures, one letter per pixel ---

const PEOPLE = { s: '#f0d2b8', g: '#ffd27a', r: '#ff6b6b', b: '#2a1a1a' }
const WALKER = [
  '.........r.',
  '...cc...grg',
  '..cccc...g.',
  '..ccss...g.',
  '..ccss...g.',
  '...cc....g.',
  '..wwww...g.',
  '.cccccccsg.',
  '.ccccc...g.',
  '.ccccc...g.',
  '.cccccc..g.',
  'ccccccc..g.',
  'ccccccc..g.',
  'wwwwwww..g.',
]
const WALK = ['..b..b...g.', '...bb....g.']
const CAPE = [
  ['..kk.......', '.kkkk......', '..ss.......', '..rk.......', '.kkkkkk....', 'bkkkkkkkk..', 'b.kkkkkkkkk', '..kkkkrrrr.', '..kkk..rr..', '..k.k......', '..k.k......'],
  ['..kk.......', '.kkkk......', '..ss.......', '..rk.......', '.kkkkk.....', 'bkkkkkkk...', 'b.kkkkkkk..', '..kkkkkkkkk', '..kkkrrrrr.', '..k.k..r...', '..k.k......'],
]
const ROBOT = ['....r....', '....d....', '.ggggggg.', '.geegeeg.', '.ggggggg.', '...ddd...', '.ggggggg.', 'gg.grg.gg', 'g..ggg..g', 'd..ddd..t', '...g.g..l', '...g.g..l', '..dd.dd..']

// --- One-off shapes ---

function paintCastle(ctx, x, ground, color) {
  ctx.fillStyle = color
  for (const [offset, wide, tall] of [[0, 5, 20], [6, 9, 12], [16, 4, 26], [21, 8, 9]]) {
    ctx.fillRect(x + offset, ground - tall, wide, tall + 40)
    // Pointed roof
    for (let row = 0; row < wide; row++) ctx.fillRect(x + offset + (row >> 1), ground - tall - row, Math.max(1, wide - row), 1)
  }
  ctx.fillStyle = '#ffd27a'
  for (const [dx, dy] of [[2, 14], [10, 7], [17, 20], [24, 4]]) ctx.fillRect(x + dx, ground - dy, 1, 2)
}

// An iron lattice tower that widens towards its feet.
function paintTower(ctx, x, ground, tall, color) {
  ctx.fillStyle = color
  for (let row = 0; row < tall; row++) {
    const share = row / tall
    const half = 0.6 + share ** 2.6 * tall * 0.2
    const top = Math.round(ground - tall + row)
    for (let dx = -Math.round(half); dx <= half; dx++) {
      const edge = Math.abs(dx) > half - 2
      const gap = share > 0.72 && Math.abs(dx) < half - 3 - (1 - share) * 12
      if (edge || (!gap && (dx + row) % 4 === 0) || (!gap && (dx - row) % 4 === 0)) ctx.fillRect(Math.round(x) + dx, top, 1, 1)
    }
    if (Math.abs(share - 0.38) < 0.012 || Math.abs(share - 0.7) < 0.015) ctx.fillRect(Math.round(x - half) - 1, top, Math.round(half * 2) + 3, 1)
  }
  ctx.fillRect(Math.round(x), Math.round(ground - tall) - 5, 1, 5)
}

function drawAirship(ctx, x, y) {
  const left = Math.round(x)
  const top = Math.round(y)
  ctx.fillStyle = '#0a1738'
  for (let row = -5; row <= 5; row++) {
    const half = Math.round(17 * Math.sqrt(1 - (row / 6) ** 2))
    ctx.fillRect(left - half, top + row, half * 2, 1)
  }
  ctx.fillRect(left - 21, top - 5, 6, 3)
  ctx.fillRect(left - 21, top + 3, 6, 3)
  ctx.fillRect(left - 5, top + 7, 12, 3)
  ctx.fillStyle = '#ffd27a'
  for (const dx of [-3, 0, 3]) ctx.fillRect(left + dx, top + 8, 2, 1)
}

function paintGiant(ctx, x, wallTop, height) {
  const size = height * 0.13
  const headY = wallTop - size * 1.15
  paintDisc(ctx, x, wallTop + size * 1.1, size * 2, '#5e2224', '#7d2f2a')
  ctx.fillStyle = '#5e2224'
  ctx.fillRect(Math.round(x - size * 0.45), Math.round(headY), Math.round(size * 0.9), Math.round(size * 1.6))
  paintDisc(ctx, x, headY, size, '#7d2f2a', '#7d2f2a')
  ctx.fillRect(Math.round(x - size * 0.75), Math.round(headY), Math.round(size * 1.5), Math.round(size * 1.05))
  // Bands of muscle, curving down both sides of the face.
  ctx.fillStyle = '#c9634a'
  for (const side of [-1, 1]) {
    for (let band = 0; band < 4; band++) {
      for (let i = 0; i <= size; i++) {
        const share = i / size
        const bandX = x + side * size * (0.12 + band * 0.2) * (0.5 + share)
        ctx.fillRect(Math.round(bandX), Math.round(headY - size * (0.88 - band * 0.12) + share * size * 0.7), 1, 1)
      }
    }
  }
  // Nose, and a row of teeth above the wall
  ctx.fillStyle = '#2a0c10'
  ctx.fillRect(Math.round(x - 1), Math.round(headY + size * 0.32), 3, 2)
  ctx.fillRect(Math.round(x - size * 0.55), Math.round(headY + size * 0.55), Math.round(size * 1.1), Math.round(size * 0.3))
  ctx.fillStyle = '#f0dcc0'
  for (let tooth = -4; tooth < 4; tooth++) ctx.fillRect(Math.round(x + tooth * size * 0.13), Math.round(headY + size * 0.6), Math.max(1, Math.round(size * 0.13) - 1), Math.round(size * 0.18))
  ctx.fillStyle = '#2a0c10'
  for (const side of [-1, 1]) ctx.fillRect(Math.round(x + side * size * 0.4 - size * 0.2), Math.round(headY - size * 0.05), Math.round(size * 0.4), Math.round(size * 0.24))
  ctx.fillStyle = '#ffe08a'
  for (const side of [-1, 1]) ctx.fillRect(Math.round(x + side * size * 0.4 - 1), Math.round(headY + 1), 2, 2)
}

// A tiny figure swinging past the wall on a wire, every eight seconds.
function drawSwinger(ctx, width, wallTop, time) {
  const flight = (time % 8) / 2.6
  if (flight > 1) return
  const x = Math.round(width * (0.45 + flight * 0.6))
  const y = Math.round(wallTop + 6 + Math.sin(flight * Math.PI) * wallTop * 0.35)
  const hookX = width * 0.8
  ctx.fillStyle = '#e8ecff'
  for (let i = 0; i <= 40; i++) ctx.fillRect(Math.round(x + ((hookX - x) * i) / 40), Math.round(y + ((wallTop + 1 - y) * i) / 40), 1, 1)
  ctx.fillStyle = '#1d3b2a'
  ctx.fillRect(x - 4, y, 5, 2)
  ctx.fillRect(x - 6, y + 1, 3, 2)
  ctx.fillStyle = '#f0d2b8'
  ctx.fillRect(x + 1, y - 1, 2, 2)
}

function paintHornedShadow(ctx, x, height, color) {
  const size = height * 0.1
  paintDisc(ctx, x, height * 0.4, size, color, color)
  ctx.fillStyle = color
  for (let row = 0; row < height * 0.4; row++) {
    const half = size * 0.7 + row * 0.75
    ctx.fillRect(Math.round(x - half), Math.round(height * 0.44) + row, Math.round(half * 2), 1)
  }
  // Two horns that curve outwards and then up, thinning to a point.
  for (const side of [-1, 1]) {
    for (let i = 0; i <= 30; i++) {
      const bend = (i / 30) * Math.PI * 0.6
      const hornX = x + side * (size * 0.6 + Math.sin(bend) * size * 1.5)
      const hornY = height * 0.36 - (1 - Math.cos(bend)) * size * 1.6
      paintDisc(ctx, hornX, hornY, Math.max(0.6, size * 0.36 * (1 - i / 31)), color, color)
    }
  }
}
