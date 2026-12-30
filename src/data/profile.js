import { FaGithub, FaInstagram, FaTwitter } from 'react-icons/fa6'

// Placeholder details used across the site.
// index.html also holds a title and description, shown before React loads.
export const profile = {
  name: 'Ergo',
  role: 'Front-end developer',
  intro: 'I build fast, accessible websites that are easy to use and easy to maintain.',
  about: [
    'I work mostly in React and JavaScript, turning rough ideas into finished interfaces.',
    'I like small components, readable code and pages that work just as well on a phone as on a desktop.',
  ],
  skills: ['React', 'JavaScript', 'HTML', 'CSS', 'Tailwind CSS', 'Vite', 'Webpack', 'Git'],
  email: 'hello@example.com',
  creator: 'Michael', // the name shown with the photo
  // Shown when the name on the home page is sliced open. Stock photo for now:
  // Luke Pamer on Unsplash, https://unsplash.com/photos/oUhr-qMTJoc
  photo: { src: '/creator.jpg', alt: 'A person in a knitted hat and mustard jacket, seen from behind' },
  // Replace each url with the full profile link.
  socials: [
    { label: 'Twitter', url: 'https://twitter.com', Icon: FaTwitter },
    { label: 'GitHub', url: 'https://github.com', Icon: FaGithub },
    { label: 'Instagram', url: 'https://instagram.com', Icon: FaInstagram },
  ],
}
