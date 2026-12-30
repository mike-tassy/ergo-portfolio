// Used by the Projects page and the home page slideshow.
// Images live in public/projects.
// `code` and `live` are optional: a link only shows when its address is filled in.
export const projects = [
  {
    id: 'crypto-dash',
    title: 'Crypto Dash',
    description:
      'A dashboard for following cryptocurrency prices, built on live data from the CoinGecko API. Every coin links to its own page with market figures and a price chart.',
    highlights: [
      'Search by name or symbol, sort the list, and show 5 to 100 coins',
      'Coin pages chart the last 7 days with Chart.js',
      'React Router pages, with loading, error and not-found states',
    ],
    tags: ['React', 'React Router', 'Chart.js', 'CoinGecko API'],
    image: '/projects/crypto.png',
    code: 'https://github.com/mike-tassy/crypto-dash',
    live: 'https://crypto-dash-five-drab.vercel.app',
  },
  {
    id: 'ergo-project',
    title: 'Project Ergo',
    description:
      'An earlier portfolio and blog where the content is managed separately from the code. Projects and posts are written in a Strapi admin panel and fetched by a React Router app that renders on the server.',
    highlights: [
      'Projects filter by category, with animated changes',
      'Blog posts are written in Markdown and split into pages',
      'Content comes from a separate Strapi backend, with images on Cloudinary',
    ],
    tags: ['React Router', 'TypeScript', 'Strapi', 'Tailwind CSS', 'Cloudinary'],
    image: '/projects/ergo.png',
    code: 'https://github.com/mike-tassy/Ergo-Project-',
    live: 'https://ergo-project-tau.vercel.app',
  },
  {
    id: 'cartify',
    title: 'Cartify',
    description:
      'A shop with a working cart. Products load as cards, and the cart in the header counts items, adds up the total and lets you remove things again.',
    highlights: [
      'Two React contexts, one for products and one for the cart',
      'The cart is saved in localStorage, so it survives a refresh',
      'The grid grows from one to three columns as the screen widens',
    ],
    tags: ['React', 'Context API', 'Tailwind CSS', 'localStorage'],
    image: '/projects/cartify.png',
    code: 'https://github.com/mike-tassy/Cartify',
    live: 'https://cartify-six-mu.vercel.app',
  },
  {
    id: 'github-finder',
    title: 'GitHub Finder',
    description:
      'Look up any GitHub user and see their picture, name and bio, with a link to their profile. Matching usernames appear as you type.',
    highlights: [
      'Waits for a pause in typing, so one search sends one request',
      'TanStack Query handles fetching, loading and errors',
      'The last five searches are saved in the browser',
    ],
    tags: ['React', 'TypeScript', 'TanStack Query', 'GitHub API'],
    image: '/projects/finder.png',
    code: 'https://github.com/mike-tassy/Github-Finder',
    live: 'https://github-finder-re.vercel.app',
  },
  {
    id: 'tracalorie',
    title: 'Tracalorie',
    description:
      'A daily calorie tracker. Meals add to the total, workouts take away from it, and a progress bar shows how close you are to the limit you set.',
    highlights: [
      'Written with classes: a tracker, a storage layer, meals and workouts',
      'Entries and the limit are saved in the browser with localStorage',
      'Filter or delete entries, and the display turns red at the limit',
    ],
    tags: ['JavaScript', 'Webpack', 'Bootstrap', 'localStorage'],
    image: '/projects/calories.png',
    code: 'https://github.com/mike-tassy/TrackCalories-Webpack-',
    live: 'https://calorie-tracker-2wff.vercel.app',
  },
  {
    id: 'exchange-rate',
    title: 'Exchange Rate Calculator',
    description:
      'Converts an amount from one currency to another using rates fetched from ExchangeRate-API, and shows the rate it used.',
    highlights: [
      'Recalculates as you type or change currency',
      'One button swaps the two currencies',
    ],
    tags: ['JavaScript', 'Fetch API', 'ExchangeRate-API'],
    image: '/projects/exchange.png',
    code: 'https://github.com/mike-tassy/Vanilla-js-projects/tree/main/4th%20Exchange%20rate%20calculator',
  },
  {
    id: 'seat-booking',
    title: 'Movie Seat Booking',
    description:
      'A cinema seating plan. Pick a film, click the free seats you want, and the seat count and total price update with each click.',
    highlights: [
      'Occupied seats cannot be selected, and each film has its own ticket price',
      'Your film and seats are still there after a refresh, saved in localStorage',
    ],
    tags: ['JavaScript', 'HTML', 'CSS', 'localStorage'],
    image: '/projects/seats.png',
    code: 'https://github.com/mike-tassy/Vanilla-js-projects/tree/main/2nd%20Theater%20Seat%20booking%20ui',
  },
]
