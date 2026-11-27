import { Link } from 'react-router'
import { site } from '../content/site.ts'
import { textLink } from '../lib/textLink.ts'
import { usePageMeta } from '../lib/usePageMeta.ts'

export function NotFoundPage() {
  usePageMeta(`Not found · ${site.name}`)

  return (
    <>
      <h1 className="text-2xl font-medium tracking-tight text-ink">
        This page is not here.
      </h1>
      <p className="mt-4 text-sm">
        <Link to="/" className={textLink}>
          Back home
        </Link>
      </p>
    </>
  )
}
