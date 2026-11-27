import { useState, type MouseEvent } from 'react'
import { Link } from 'react-router'
import type { Project } from '../content/site.ts'
import { useFinePointer, usePrefersReducedMotion } from '../lib/motion.ts'

type WorkListProps = {
  projects: readonly Project[]
}

function TitleRow({ project, linked }: { project: Project; linked: boolean }) {
  return (
    <>
      <span className="flex items-baseline justify-between gap-6">
        <span
          className={
            linked
              ? 'text-base font-medium text-ink transition-colors duration-300 group-hover:text-violet'
              : 'text-base font-medium text-ink transition-colors duration-300 group-hover:text-violet'
          }
        >
          {project.name}
        </span>
        <span
          aria-hidden="true"
          className="text-muted transition-transform duration-300 motion-reduce:transition-none group-hover:translate-x-1 motion-reduce:group-hover:translate-x-0"
        >
          →
        </span>
      </span>
      <span className="mt-1 block text-sm leading-relaxed text-muted">{project.summary}</span>
    </>
  )
}

function WorkItem({ project }: { project: Project }) {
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

  const row = (
    <div
      className="group"
      onMouseEnter={place}
      onMouseMove={place}
      onMouseLeave={() => setPreview(null)}
    >
      {project.href ? (
        project.href.startsWith('/') ? (
          <Link
            to={project.href}
            className="block focus-visible:underline focus-visible:decoration-violet focus-visible:underline-offset-4 focus-visible:outline-none"
          >
            <TitleRow project={project} linked />
          </Link>
        ) : (
          <a
            href={project.href}
            className="block focus-visible:underline focus-visible:decoration-violet focus-visible:underline-offset-4 focus-visible:outline-none"
          >
            <TitleRow project={project} linked />
          </a>
        )
      ) : (
        <TitleRow project={project} linked={false} />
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

  return row
}

export function WorkList({ projects }: WorkListProps) {
  if (projects.length === 0) {
    return <p className="mt-5 text-sm text-muted">No projects yet.</p>
  }

  return (
    <ul className="mt-6 space-y-8">
      {projects.map((project) => (
        <li key={project.id}>
          <WorkItem project={project} />
        </li>
      ))}
    </ul>
  )
}
