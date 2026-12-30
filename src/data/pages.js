import { FaEnvelope, FaFolderOpen, FaHouse, FaUser } from 'react-icons/fa6'
import Home from '../pages/Home.jsx'
import About from '../pages/About.jsx'
import Projects from '../pages/Projects.jsx'
import Contact from '../pages/Contact.jsx'

// One entry per page. App.jsx turns these into routes, Navbar.jsx into menu links.
export const pages = [
  { path: '/', label: 'Home', Component: Home, Icon: FaHouse },
  { path: '/about', label: 'About', Component: About, Icon: FaUser },
  { path: '/projects', label: 'Projects', Component: Projects, Icon: FaFolderOpen },
  { path: '/contact', label: 'Contact', Component: Contact, Icon: FaEnvelope },
]
