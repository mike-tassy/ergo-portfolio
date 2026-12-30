import { useEffect, useRef } from 'react'
import { FaXmark } from 'react-icons/fa6'

// A pop-up for choosing one option from a grid. `renderPreview` draws each picture.
// The browser's own <dialog> keeps focus inside it and closes it on Escape.
export default function Picker({ title, options, selectedId, onChoose, renderPreview, onClose }) {
  const dialogRef = useRef(null)

  useEffect(() => { dialogRef.current.showModal() }, [])

  return (
    <dialog
      ref={dialogRef}
      className="picker"
      aria-label={title}
      onClose={onClose}
      // The body fills the dialog, so a click on the dialog itself is on the backdrop.
      onClick={(event) => { if (event.target === dialogRef.current) dialogRef.current.close() }}
    >
      <div className="picker-body">
        <div className="picker-head">
          <h2>{title}</h2>
          <button type="button" className="slide-toggle" aria-label="Close" onClick={() => dialogRef.current.close()}>
            <FaXmark aria-hidden="true" />
          </button>
        </div>
        <div className="picker-grid" role="radiogroup" aria-label={title}>
          {options.map((option) => (
            <label key={option.id} className="picker-option">
              <input
                type="radio"
                name="picker"
                className="sr-only"
                checked={option.id === selectedId}
                onChange={() => onChoose(option.id)}
              />
              <span className="picker-preview" aria-hidden="true">{renderPreview(option)}</span>
              {option.label}
            </label>
          ))}
        </div>
      </div>
    </dialog>
  )
}
