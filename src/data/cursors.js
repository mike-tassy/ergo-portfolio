// The cursor sets offered in the menu. Images live in public/cursors, 32px each.
// The numbers in image() are the pixel that does the pointing.
const image = (file, x, y, fallback) => `url('/cursors/${file}.png') ${x} ${y}, ${fallback}`

const hands = (prefix = '') => ({
  '--cursor-grab': image(`${prefix}grab`, 16, 14, 'grab'),
  '--cursor-grabbing': image(`${prefix}grabbing`, 16, 14, 'grabbing'),
})

// Sets drawn as an object use it for both, with a coloured outline over links.
const object = (id, x, y) => ({
  '--cursor': image(`${id}-arrow`, x, y, 'auto'),
  '--cursor-pointer': image(`${id}-pointer`, x, y, 'pointer'),
  ...hands(),
})

export const cursorSets = [
  {
    id: 'classic',
    label: 'Classic',
    preview: '/cursors/arrow.png',
    cursors: {
      '--cursor': image('arrow', 0, 0, 'auto'),
      '--cursor-pointer': image('pointer', 11, 1, 'pointer'),
      ...hands(),
    },
  },
  {
    id: 'crimson',
    label: 'Crimson',
    preview: '/cursors/crimson-arrow.png',
    cursors: {
      '--cursor': image('crimson-arrow', 0, 0, 'auto'),
      '--cursor-pointer': image('crimson-pointer', 11, 1, 'pointer'),
      ...hands('crimson-'),
    },
  },
  { id: 'sword', label: 'Sword', preview: '/cursors/sword-arrow.png', cursors: object('sword', 2, 2) },
  { id: 'wand', label: 'Wand', preview: '/cursors/wand-arrow.png', cursors: object('wand', 6, 6) },
  { id: 'rocket', label: 'Rocket', preview: '/cursors/rocket-arrow.png', cursors: object('rocket', 2, 2) },
]
