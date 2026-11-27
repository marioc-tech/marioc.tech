import { useState, type MouseEvent } from 'react'
import { Link } from 'react-router'
import type { PortfolioProject } from '../content/site.ts'
import { useFinePointer, usePrefersReducedMotion } from '../lib/motion.ts'

type PortfolioGridProps = {
  projects: readonly PortfolioProject[]
}

function PortfolioCard({ project }: { project: PortfolioProject }) {
  const fine = useFinePointer()
  const reduce = usePrefersReducedMotion()
  const [preview, setPreview] = useState<{ x: number; y: number } | null>(null)
  const showPreview = Boolean(project.image) && fine && !reduce

  function place(event: MouseEvent) {
    if (!showPreview) return
    const width = 176
    const height = 112
    let x = event.clientX + 18
    let y = event.clientY + 18
    if (x + width > window.innerWidth - 12) x = event.clientX - width - 18
    if (y + height > window.innerHeight - 12) y = event.clientY - height - 18
    setPreview({ x, y })
  }

  const body = (
    <>
      <span className="block text-base font-medium text-ink transition-colors duration-300 group-hover:text-violet">
        {project.name}
      </span>
      <span className="mt-2 block text-sm leading-relaxed text-muted">{project.summary}</span>
      <span className="mt-3 inline-block border border-lilac/40 px-2 py-0.5 text-[0.65rem] font-medium uppercase tracking-[0.14em] text-lilac">
        {project.status}
      </span>
    </>
  )

  return (
    <div
      className="group border border-muted/25 p-4"
      onMouseEnter={place}
      onMouseMove={place}
      onMouseLeave={() => setPreview(null)}
    >
      {project.href ? (
        project.href.startsWith('/') ? (
          <Link to={project.href} className="block focus-visible:outline-none">
            {body}
          </Link>
        ) : (
          <a href={project.href} className="block focus-visible:outline-none">
            {body}
          </a>
        )
      ) : (
        body
      )}
      {preview && project.image ? (
        <img
          src={project.image}
          alt=""
          width={176}
          height={110}
          className="pointer-events-none fixed z-40 w-44 border border-muted/20"
          style={{ left: preview.x, top: preview.y }}
        />
      ) : null}
    </div>
  )
}

export function PortfolioGrid({ projects }: PortfolioGridProps) {
  if (projects.length === 0) {
    return <p className="mt-5 text-sm text-muted">No projects yet.</p>
  }

  return (
    <ul className="mt-6 grid gap-4 sm:grid-cols-2">
      {projects.map((project) => (
        <li key={project.id}>
          <PortfolioCard project={project} />
        </li>
      ))}
    </ul>
  )
}
