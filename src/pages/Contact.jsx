import { useRef, useState } from 'react'
import { motion } from 'motion/react'
import { profile } from '../data/profile.js'

const emptyForm = { name: '', email: '', message: '' }

function validate({ name, email, message }) {
  const errors = {}
  if (!name.trim()) errors.name = 'Enter your name.'
  if (!/^\S+@\S+\.\S+$/.test(email.trim())) errors.email = 'Enter an email like name@example.com.'
  if (!message.trim()) errors.message = 'Write a message.'
  return errors
}

export default function Contact() {
  const [form, setForm] = useState(emptyForm)
  const [errors, setErrors] = useState({})
  const [submitted, setSubmitted] = useState(false)
  const formRef = useRef(null)

  function handleChange(event) {
    const { name, value } = event.target
    setForm((previous) => ({ ...previous, [name]: value }))
    setErrors((previous) => ({ ...previous, [name]: undefined }))
    setSubmitted(false)
  }

  function handleSubmit(event) {
    event.preventDefault()
    // Typing resets `submitted`, so this only ignores an accidental double-click.
    if (submitted) return

    const found = validate(form)
    setErrors(found)

    const firstInvalid = Object.keys(found)[0]
    if (firstInvalid) {
      formRef.current.elements.namedItem(firstInvalid).focus()
      return
    }

    // Mock site: a real version would send `form` to a server here.
    setSubmitted(true)
    setForm(emptyForm)
  }

  // Props shared by every field, so each one is wired up the same way.
  function fieldProps(name) {
    return {
      id: name,
      name,
      value: form[name],
      onChange: handleChange,
      'aria-invalid': Boolean(errors[name]),
      'aria-describedby': errors[name] ? `${name}-error` : undefined,
    }
  }

  function renderError(name) {
    return errors[name] && <p className="field-error" id={`${name}-error`}>{errors[name]}</p>
  }

  return (
    <div className="container section split">
      <div>
        <h1>Contact</h1>
        <p className="contact-intro">Have a project in mind? Send a message, or email me directly.</p>
        <a className="text-link" href={`mailto:${profile.email}`}>{profile.email}</a>
      </div>

      <form ref={formRef} onSubmit={handleSubmit} noValidate>
        <div className="field">
          <label htmlFor="name">Name</label>
          <input type="text" autoComplete="name" {...fieldProps('name')} />
          {renderError('name')}
        </div>
        <div className="field">
          <label htmlFor="email">Email</label>
          <input type="email" autoComplete="email" {...fieldProps('email')} />
          {renderError('email')}
        </div>
        <div className="field">
          <label htmlFor="message">Message</label>
          <textarea rows="5" {...fieldProps('message')} />
          {renderError('message')}
        </div>
        <motion.button className="button" type="submit" whileHover={{ y: -3 }} whileTap={{ scale: 0.97 }}>
          Send message
        </motion.button>
        <p className="form-status" role="status">
          {submitted && 'The form works, but this is a demo, so nothing was sent.'}
        </p>
      </form>
    </div>
  )
}
