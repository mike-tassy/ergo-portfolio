import { useEffect, useRef, useState } from 'react'
import { FaArrowLeft, FaArrowRight } from 'react-icons/fa6'
import ProjectPile from '../components/ProjectPile.jsx'
import SceneBackdrop from '../components/SceneBackdrop.jsx'
import { projects } from '../data/projects.js'
import { scenes } from '../utils/scenes.js'

// The item at a position in an endless loop, which also works below zero.
const pick = (list, step) => list[((step % list.length) + list.length) % list.length]

export default function Projects() {
  // `step` counts throws. It picks both the project and the scene, and since there
  // is one more scene than projects, the pairs change each time round.
  const [{ step, side, origin }, setPile] = useState({ step: 0, side: 1, origin: null })
  const pageRef = useRef(null)
  const pileRef = useRef(null)
  const project = pick(projects, step)
  const position = projects.indexOf(project)

  // Load the neighbours early, so no card arrives without its picture.
  useEffect(() => {
    for (const near of [step + 2, step + 1, step - 1]) new Image().src = pick(projects, near).image
  }, [step])

  // Throws the top card to one side and moves on by `by` projects. The new scene
  // spreads out from `point` on the screen.
  function go(by, throwSide, point) {
    if (by === 0) return
    const box = pageRef.current.querySelector('.scene-backdrop').getBoundingClientRect()
    setPile((pile) => ({
      step: pile.step + by,
      side: throwSide,
      origin: { x: (point.x - box.left) / box.width, y: (point.y - box.top) / box.height },
    }))
  }

  function goFromButton(by) {
    const box = pileRef.current.getBoundingClientRect()
    go(by, by > 0 ? 1 : -1, { x: box.left + box.width / 2, y: box.top + box.height / 2 })
  }

  return (
    <div ref={pageRef} className="projects-page">
      <SceneBackdrop index={scenes.indexOf(pick(scenes, step))} origin={origin} />

      <div className="container projects-stage">
        <div className="projects-column">
          <div className="projects-bar">
            <h1>Projects</h1>
            <button type="button" className="slide-toggle" aria-label="Previous project" onClick={() => goFromButton(-1)}>
              <FaArrowLeft aria-hidden="true" />
            </button>
            <button type="button" className="slide-toggle" aria-label="Next project" onClick={() => goFromButton(1)}>
              <FaArrowRight aria-hidden="true" />
            </button>
          </div>

          <ProjectPile
            ref={pileRef}
            step={step}
            side={side}
            project={project}
            next={pick(projects, step + 1)}
            onThrow={(throwSide, point) => go(1, throwSide, point)}
          />

          <div className="projects-foot">
            <div className="projects-pips">
              {projects.map(({ id, title }, index) => (
                <button
                  key={id}
                  type="button"
                  aria-label={title}
                  aria-current={index === position ? 'true' : undefined}
                  onClick={() => goFromButton(index - position)}
                >
                  <span />
                </button>
              ))}
            </div>
            <p className="projects-hint" aria-hidden="true">Grab the card and fling it</p>
          </div>
          <p className="sr-only" role="status">{`Project ${position + 1} of ${projects.length}: ${project.title}`}</p>
        </div>
      </div>
    </div>
  )
}
