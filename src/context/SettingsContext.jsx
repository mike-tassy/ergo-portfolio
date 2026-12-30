import { createContext, useContext, useEffect, useState } from 'react'
import { cursorSets } from '../data/cursors.js'
import { particleEffects } from '../data/particles.js'

const SettingsContext = createContext(null)

// Shares the cursor and particle choices between the menu, which sets them, and
// the parts of the site that use them.
export function SettingsProvider({ children }) {
  const [cursor, chooseCursor] = useSavedChoice('ergo-cursor', cursorSets)
  const [effect, chooseEffect] = useSavedChoice('ergo-particles', particleEffects)

  // index.css uses these variables wherever it sets a cursor.
  useEffect(() => {
    const { style } = document.documentElement
    for (const [name, value] of Object.entries(cursor.cursors)) style.setProperty(name, value)
  }, [cursor])

  return (
    <SettingsContext value={{ cursor, chooseCursor, effect, chooseEffect }}>
      {children}
    </SettingsContext>
  )
}

export function useSettings() {
  return useContext(SettingsContext)
}

// One option from a list, remembered between visits. Falls back to the first.
function useSavedChoice(key, options) {
  const [id, setId] = useState(() => readSaved(key))
  const chosen = options.find((option) => option.id === id) ?? options[0]

  function choose(newId) {
    setId(newId)
    try {
      localStorage.setItem(key, newId)
    } catch {
      // Not saved, but it still works until the page is closed.
    }
  }

  return [chosen, choose]
}

function readSaved(key) {
  try {
    return localStorage.getItem(key)
  } catch {
    return null // some private windows block storage
  }
}
