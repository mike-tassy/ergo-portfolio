import { useEffect, useRef, useState } from 'react'
import { NavLink } from 'react-router'
import { AnimatePresence, motion } from 'motion/react'
import { FaArrowPointer, FaChevronRight, FaRegSnowflake } from 'react-icons/fa6'
import { pages } from '../data/pages.js'
import { cursorSets } from '../data/cursors.js'
import { particleEffects } from '../data/particles.js'
import { useSettings } from '../context/SettingsContext.jsx'
import ParticlePreview from './ParticlePreview.jsx'
import Picker from './Picker.jsx'

const list = {
  closed: { opacity: 0, scale: 0.9, y: -12, transition: { duration: 0.15 } },
  open: { opacity: 1, scale: 1, y: 0, transition: { duration: 0.2, delayChildren: 0.06, staggerChildren: 0.05 } },
}
const item = {
  closed: { opacity: 0, x: 20 },
  open: { opacity: 1, x: 0 },
}

export default function Menu() {
  const [open, setOpen] = useState(false)
  const [picker, setPicker] = useState(null) // which pop-up is open: 'cursor', 'particles' or null
  const { cursor, chooseCursor, effect, chooseEffect } = useSettings()
  const menuRef = useRef(null)
  const buttonRef = useRef(null)

  // While open, Escape, a click elsewhere or tabbing away closes the menu.
  useEffect(() => {
    if (!open) return

    function handleKey(event) {
      if (event.key !== 'Escape') return
      setOpen(false)
      buttonRef.current.focus()
    }
    function handleOutside(event) {
      if (!menuRef.current.contains(event.target)) setOpen(false)
    }

    document.addEventListener('keydown', handleKey)
    document.addEventListener('pointerdown', handleOutside)
    document.addEventListener('focusin', handleOutside)
    return () => {
      document.removeEventListener('keydown', handleKey)
      document.removeEventListener('pointerdown', handleOutside)
      document.removeEventListener('focusin', handleOutside)
    }
  }, [open])

  const settings = [
    { id: 'cursor', label: 'Cursor', value: cursor.label, Icon: FaArrowPointer },
    { id: 'particles', label: 'Particles', value: effect.label, Icon: FaRegSnowflake },
  ]

  function openPicker(id) {
    setOpen(false)
    setPicker(id)
  }

  function closePicker() {
    setPicker(null)
    buttonRef.current.focus()
  }

  return (
    <nav className="menu" aria-label="Main" ref={menuRef}>
      <button
        ref={buttonRef}
        type="button"
        className="menu-button"
        aria-label="Menu"
        aria-expanded={open}
        onClick={() => setOpen((value) => !value)}
      >
        <span /><span /><span />
      </button>
      <AnimatePresence>
        {open && (
          <motion.ul className="menu-list" variants={list} initial="closed" animate="open" exit="closed">
            {pages.map(({ path, label, Icon }) => (
              <motion.li key={path} variants={item}>
                {/* NavLink adds aria-current="page" to the link for the open page. */}
                <NavLink to={path} end onClick={() => setOpen(false)}>
                  <Icon aria-hidden="true" />
                  {label}
                </NavLink>
              </motion.li>
            ))}
            {settings.map(({ id, label, value, Icon }) => (
              <motion.li key={id} className={`menu-setting menu-setting-${id}`} variants={item}>
                <button type="button" aria-haspopup="dialog" onClick={() => openPicker(id)}>
                  <Icon aria-hidden="true" />
                  {label}
                  <span>{value}</span>
                  <FaChevronRight aria-hidden="true" />
                </button>
              </motion.li>
            ))}
          </motion.ul>
        )}
      </AnimatePresence>

      {picker === 'cursor' && (
        <Picker
          title="Choose a cursor"
          options={cursorSets}
          selectedId={cursor.id}
          onChoose={chooseCursor}
          renderPreview={({ preview }) => <img src={preview} alt="" width="32" height="32" />}
          onClose={closePicker}
        />
      )}
      {picker === 'particles' && (
        <Picker
          title="Choose the particles"
          options={particleEffects}
          selectedId={effect.id}
          onChoose={chooseEffect}
          renderPreview={(option) => <ParticlePreview effect={option} />}
          onClose={closePicker}
        />
      )}
    </nav>
  )
}
