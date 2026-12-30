import { useEffect, useRef } from 'react'
import { Route, Routes, useLocation } from 'react-router'
import { AnimatePresence } from 'motion/react'
import Navbar from './components/Navbar.jsx'
import Footer from './components/Footer.jsx'
import PageCard from './components/PageCard.jsx'
import NotFound from './pages/NotFound.jsx'
import { pages } from './data/pages.js'
import { usePageChange } from './hooks/usePageChange.js'

export default function App() {
  const location = useLocation()
  usePageChange(location.pathname)

  // The first page is simply there. Only later ones are dealt as cards.
  const hasLoaded = useRef(false)
  useEffect(() => { hasLoaded.current = true }, [])

  return (
    <>
      <a className="skip-link" href="#main">Skip to content</a>
      <Navbar />
      <main id="main" tabIndex={-1}>
        {/* AnimatePresence keeps the old page on screen until its exit animation ends. */}
        <AnimatePresence>
          <PageCard key={location.pathname} dealt={hasLoaded.current}>
            {/* Passing location lets the old card keep showing the old page. */}
            <Routes location={location}>
              {pages.map(({ path, Component }) => (
                <Route key={path} path={path} element={<Component />} />
              ))}
              <Route path="*" element={<NotFound />} />
            </Routes>
          </PageCard>
        </AnimatePresence>
      </main>
      <Footer />
    </>
  )
}
