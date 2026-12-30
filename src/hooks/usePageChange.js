import { useEffect } from 'react'
import { matchPath } from 'react-router'
import { pages } from '../data/pages.js'
import { profile } from '../data/profile.js'

// On every page change: update the tab title and go back to the top.
export function usePageChange(pathname) {
  useEffect(() => {
    const page = pages.find(({ path }) => matchPath(path, pathname))
    const label = page ? page.label : 'Page not found'
    document.title = pathname === '/' ? `${profile.name} | ${profile.role}` : `${label} | ${profile.name}`
    window.scrollTo(0, 0)
  }, [pathname])
}
