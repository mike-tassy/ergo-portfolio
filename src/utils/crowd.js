// Moves and paints a crowd of particles. Used full screen and by the menu previews.
const MARGIN = 20 // how far out of view a particle goes before it comes back

export function createCrowd(effect, amount, width, height) {
  return Array.from({ length: amount }, () => ({
    ...effect.create(),
    x: Math.random() * width,
    y: Math.random() * height,
    age: Math.random() * 10, // so spinning and fluttering ones start out of step
  }))
}

export function drawCrowd(ctx, effect, crowd, seconds) {
  const { width, height } = ctx.canvas
  ctx.clearRect(0, 0, width, height)
  for (const particle of crowd) {
    particle.age += seconds
    particle.x = wrap(particle.x + particle.vx * seconds, width)
    particle.y = wrap(particle.y + particle.vy * seconds, height)
    effect.draw(ctx, particle, Math.round(particle.x), Math.round(particle.y))
  }
}

// Leaving one side brings a particle back on the opposite side.
function wrap(value, size) {
  const span = size + MARGIN * 2
  return ((((value + MARGIN) % span) + span) % span) - MARGIN
}
