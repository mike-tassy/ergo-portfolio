import ButtonLink from '../components/ButtonLink.jsx'

export default function NotFound() {
  return (
    <div className="container section">
      <h1>Page not found</h1>
      <p className="intro">There is nothing at this address.</p>
      <div className="actions">
        <ButtonLink to="/">Go to the home page</ButtonLink>
      </div>
    </div>
  )
}
