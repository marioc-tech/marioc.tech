import { lazy, Suspense } from 'react'
import { Link, useParams } from 'react-router'
import { getNeighbors, getPost, readingLabel } from '../content/posts.ts'
import { site } from '../content/site.ts'
import { formatDate } from '../lib/formatDate.ts'
import { textLink } from '../lib/textLink.ts'
import { usePageMeta } from '../lib/usePageMeta.ts'

const Markdown = lazy(() =>
  import('../components/Markdown.tsx').then((mod) => ({ default: mod.Markdown })),
)

export function PostPage() {
  const { slug } = useParams()
  const post = slug ? getPost(slug) : undefined
  const neighbors = slug ? getNeighbors(slug) : { newer: undefined, older: undefined }

  usePageMeta(
    post ? `${post.title} · ${site.name}` : `Not found · ${site.name}`,
    post?.summary || site.description,
  )

  if (!post) {
    return (
      <>
        <h1 className="text-2xl font-medium tracking-tight text-ink">This post is not here.</h1>
        <p className="mt-4 text-sm">
          <Link to="/blog" className={textLink}>
            Back to the blog
          </Link>
        </p>
      </>
    )
  }

  return (
    <article>
      <h1 className="text-[1.75rem] font-medium leading-tight tracking-tight text-ink">{post.title}</h1>
      <p className="mt-3 text-sm text-muted">
        <time dateTime={post.date}>{formatDate(post.date)}</time>
        <span aria-hidden="true"> · </span>
        <span>{readingLabel(post.body)}</span>
      </p>
      {post.tags.length > 0 ? (
        <p className="mt-3 text-sm text-muted">
          {post.tags.map((tag, tagIndex) => (
            <span key={tag}>
              {tagIndex > 0 ? (
                <span aria-hidden="true" className="px-1.5">
                  ·
                </span>
              ) : null}
              <Link
                to={`/blog?tag=${encodeURIComponent(tag)}`}
                className="transition-colors duration-300 hover:text-violet focus-visible:text-violet focus-visible:underline focus-visible:outline-none"
              >
                {tag}
              </Link>
            </span>
          ))}
        </p>
      ) : null}
      {post.sample ? (
        <p className="mt-4 text-sm leading-relaxed text-muted">
          Sample. This file only shows the layout. Replace it with your own writing.
        </p>
      ) : null}
      <div className="mt-8">
        <Suspense fallback={null}>
          <Markdown>{post.body}</Markdown>
        </Suspense>
      </div>
      {neighbors.older || neighbors.newer ? (
        <nav aria-label="More writing" className="mt-14 grid gap-6 text-sm sm:grid-cols-2">
          {neighbors.older ? (
            <Link to={`/blog/${neighbors.older.slug}`} className={textLink}>
              <span className="block text-xs uppercase tracking-[0.16em] text-muted">Previous</span>
              <span className="mt-1 block">{neighbors.older.title}</span>
            </Link>
          ) : (
            <span />
          )}
          {neighbors.newer ? (
            <Link to={`/blog/${neighbors.newer.slug}`} className={`${textLink} sm:text-right`}>
              <span className="block text-xs uppercase tracking-[0.16em] text-muted">Next</span>
              <span className="mt-1 block">{neighbors.newer.title}</span>
            </Link>
          ) : null}
        </nav>
      ) : null}
    </article>
  )
}
