import { useMemo } from 'react'
import { useSearchParams } from 'react-router'
import { PostList } from '../components/PostList.tsx'
import { getPosts, getTags } from '../content/posts.ts'
import { site } from '../content/site.ts'
import { usePageMeta } from '../lib/usePageMeta.ts'

export function BlogPage() {
  usePageMeta(`Blog · ${site.name}`, 'Notes from Mario C.')
  const [params, setParams] = useSearchParams()
  const activeTag = params.get('tag')
  const query = params.get('q') ?? ''
  const tags = getTags()

  const posts = useMemo(() => {
    const needle = query.trim().toLowerCase()
    return getPosts().filter((post) => {
      const matchesTag = !activeTag || post.tags.includes(activeTag)
      if (!matchesTag) return false
      if (!needle) return true
      const haystack = `${post.title} ${post.summary} ${post.tags.join(' ')}`.toLowerCase()
      return haystack.includes(needle)
    })
  }, [activeTag, query])

  function setTag(tag: string | null) {
    const next = new URLSearchParams(params)
    if (tag) next.set('tag', tag)
    else next.delete('tag')
    setParams(next, { replace: true })
  }

  function setQuery(value: string) {
    const next = new URLSearchParams(params)
    if (value) next.set('q', value)
    else next.delete('q')
    setParams(next, { replace: true })
  }

  return (
    <>
      <h1 className="text-2xl font-medium tracking-tight text-ink">Blog</h1>
      <form className="mt-6" role="search" onSubmit={(event) => event.preventDefault()}>
        <label htmlFor="blog-search" className="text-xs text-muted">
          Search
        </label>
        <input
          id="blog-search"
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          placeholder="Search posts"
          className="mt-1 w-full border-0 border-b border-muted/40 bg-transparent px-0 py-2 text-sm text-ink outline-none transition-colors duration-300 placeholder:text-muted/70 focus:border-violet"
        />
      </form>
      {tags.length > 0 ? (
        <div className="mt-4 flex flex-wrap items-center gap-x-3 gap-y-2 text-sm" role="group" aria-label="Tags">
          <button
            type="button"
            onClick={() => setTag(null)}
            aria-pressed={!activeTag}
            className={
              !activeTag
                ? 'cursor-pointer bg-transparent p-0 text-violet'
                : 'cursor-pointer bg-transparent p-0 text-muted transition-colors duration-300 hover:text-violet focus-visible:outline-none'
            }
          >
            All
          </button>
          {tags.map((tag) => (
            <button
              key={tag}
              type="button"
              onClick={() => setTag(tag)}
              aria-pressed={activeTag === tag}
              className={
                activeTag === tag
                  ? 'cursor-pointer bg-transparent p-0 text-violet'
                  : 'cursor-pointer bg-transparent p-0 text-muted transition-colors duration-300 hover:text-violet focus-visible:text-violet focus-visible:underline focus-visible:outline-none'
              }
            >
              {tag}
            </button>
          ))}
        </div>
      ) : null}
      <PostList posts={posts} detailed empty="No posts match." />
    </>
  )
}
