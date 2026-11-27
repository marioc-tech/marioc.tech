import { site } from '../content/site.ts'
import { usePageMeta } from '../lib/usePageMeta.ts'

export function UsesPage() {
  usePageMeta(`Uses · ${site.name}`, site.uses)

  return (
    <>
      <h1 className="text-2xl font-medium tracking-tight text-ink">Uses</h1>
      <p className="mt-4 text-sm leading-relaxed text-muted">{site.uses}</p>
    </>
  )
}
