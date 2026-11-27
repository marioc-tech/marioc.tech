import { WorkList } from '../components/WorkList.tsx'
import { site } from '../content/site.ts'
import { usePageMeta } from '../lib/usePageMeta.ts'

export function WorkPage() {
  usePageMeta(`Work · ${site.name}`, site.description)

  return (
    <>
      <h1 className="text-2xl font-medium tracking-tight text-ink">Work</h1>
      <WorkList projects={site.projects} />
    </>
  )
}
