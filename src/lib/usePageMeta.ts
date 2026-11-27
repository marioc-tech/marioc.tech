import { useEffect } from 'react'
import { site } from '../content/site.ts'

export function usePageMeta(title: string, description?: string) {
  useEffect(() => {
    document.title = title
    if (!description) return

    const tag = document.querySelector('meta[name="description"]')
    if (!tag) return
    const previous = tag.getAttribute('content')
    tag.setAttribute('content', description)

    return () => {
      document.title = site.name
      if (previous) tag.setAttribute('content', previous)
    }
  }, [title, description])
}
