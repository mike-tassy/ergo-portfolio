import { FaArrowUpRightFromSquare, FaGithub } from 'react-icons/fa6'

// One title card: the name in the style of the home page, then the details.
export default function ProjectCard({ project }) {
  const { title, description, highlights, tags, image, code, live } = project
  // The title shrinks on narrow screens until its longest word fits.
  const longestWord = Math.max(...title.split(' ').map((word) => word.length))

  return (
    <article className="card" style={{ '--letters': longestWord }}>
      <h2>{title}</h2>
      <div className="card-strip" />
      <div className="card-body">
        <img src={image} alt={`Home page of ${title}`} width="1280" height="800" draggable={false} />
        <p>{description}</p>
        <ul className="highlights">
          {highlights.map((highlight) => (
            <li key={highlight}>{highlight}</li>
          ))}
        </ul>
        <ul className="tags">
          {tags.map((tag) => (
            <li key={tag}>{tag}</li>
          ))}
        </ul>
        {(code || live) && (
          <div className="card-links">
            {live && (
              <a href={live} target="_blank" rel="noreferrer" draggable={false} aria-label={`Live site of ${title}`}>
                <FaArrowUpRightFromSquare aria-hidden="true" />
                Live site
              </a>
            )}
            {code && (
              <a href={code} target="_blank" rel="noreferrer" draggable={false} aria-label={`Code for ${title} on GitHub`}>
                <FaGithub aria-hidden="true" />
                Code
              </a>
            )}
          </div>
        )}
      </div>
    </article>
  )
}
