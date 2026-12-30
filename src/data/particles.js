const between = (min, max) => min + Math.random() * (max - min)
const pick = (list) => list[Math.floor(Math.random() * list.length)]

// The effects offered in the menu. To add one, add an entry here.
//   count   how many particles fill the screen
//   create  speed (vx, vy, in canvas pixels per second) and look of one particle
//   draw    paints one particle with its top left corner at x, y. particle.age counts
//           seconds, for the ones that change shape as they move
export const particleEffects = [
  {
    id: 'snow',
    label: 'Snow',
    count: 130,
    create: () => ({ vx: between(-14, 14), vy: between(30, 90), size: pick([1, 1, 2, 3]) }),
    draw(ctx, { size }, x, y) {
      ctx.fillStyle = '#fff'
      if (size < 3) return ctx.fillRect(x, y, size, size)
      // The biggest flakes are little plus signs.
      ctx.fillRect(x + 1, y, 1, 3)
      ctx.fillRect(x, y + 1, 3, 1)
    },
  },
  {
    id: 'arrows',
    label: 'Arrows',
    count: 34,
    create: () => ({ vx: between(260, 420), vy: 0 }),
    draw(ctx, particle, x, y) {
      ctx.fillStyle = '#ff6b6b' // feathers
      ctx.fillRect(x, y, 3, 1)
      ctx.fillRect(x, y + 2, 3, 1)
      ctx.fillStyle = '#b0b7c6' // shaft
      ctx.fillRect(x + 1, y + 1, 13, 1)
      ctx.fillStyle = '#fff' // head
      ctx.fillRect(x + 13, y, 1, 3)
      ctx.fillRect(x + 14, y + 1, 2, 1)
    },
  },
  {
    id: 'embers',
    label: 'Embers',
    count: 110,
    create: () => ({
      vx: between(-18, 18),
      vy: between(-100, -35),
      size: pick([1, 1, 2]),
      color: pick(['#ff6b6b', '#ff9d4d', '#ffd27a', '#cf2638']),
    }),
    draw(ctx, { size, color }, x, y) {
      ctx.fillStyle = color
      ctx.fillRect(x, y, size, size)
    },
  },
  {
    id: 'stars',
    label: 'Shooting stars',
    count: 40,
    create: () => {
      const speed = between(120, 260)
      return { vx: -speed, vy: speed, tail: Math.round(speed / 24) }
    },
    draw(ctx, { tail }, x, y) {
      ctx.fillStyle = '#8cc8ff'
      for (let step = 1; step <= tail; step++) ctx.fillRect(x + step, y - step, 1, 1)
      ctx.fillStyle = '#fff'
      ctx.fillRect(x - 1, y, 2, 2)
    },
  },
  {
    id: 'rain',
    label: 'Rain',
    count: 120,
    create: () => ({ vx: -30, vy: between(280, 420), length: pick([3, 4, 6]) }),
    draw(ctx, { length }, x, y) {
      ctx.fillStyle = '#5f9fd6'
      ctx.fillRect(x, y, 1, length)
      ctx.fillStyle = '#d6ecff'
      ctx.fillRect(x, y + length, 1, 1)
    },
  },
  {
    id: 'petals',
    label: 'Petals',
    count: 70,
    create: () => ({ vx: between(12, 45), vy: between(20, 55), color: pick(['#ffb7cf', '#ff8fb1', '#ffd9e6']) }),
    draw(ctx, { age, color }, x, y) {
      ctx.fillStyle = color
      // Flips between lying flat, tilted and on its edge.
      const pose = Math.floor(age * 4) % 3
      if (pose === 0) ctx.fillRect(x, y, 4, 2)
      if (pose === 1) {
        ctx.fillRect(x, y, 2, 2)
        ctx.fillRect(x + 1, y + 1, 2, 2)
      }
      if (pose === 2) ctx.fillRect(x + 1, y, 1, 3)
    },
  },
  {
    id: 'coins',
    label: 'Coins',
    count: 45,
    create: () => ({ vx: 0, vy: between(60, 150) }),
    draw(ctx, { age }, x, y) {
      // Narrower and wider again, so the coin looks like it spins.
      const width = [5, 3, 1, 3][Math.floor(age * 8) % 4]
      const left = x + (5 - width) / 2
      ctx.fillStyle = '#e0a030'
      if (width === 1) return ctx.fillRect(left, y, 1, 5)
      // Two overlapping blocks leave the corners empty, which rounds it off.
      ctx.fillRect(left + 1, y, width - 2, 5)
      ctx.fillRect(left, y + 1, width, 3)
      ctx.fillStyle = '#ffd76a'
      ctx.fillRect(left, y + 1, width - 1, 2)
      ctx.fillStyle = '#fff3c4'
      ctx.fillRect(left + 1, y + 1, 1, 1)
    },
  },
]
