import { Link } from 'react-router'
import type { Post } from '../content/posts.ts'
import { readingLabel } from '../content/posts.ts'
import { formatDate } from '../lib/formatDate.ts'
import { textLink } from '../lib/textLink.ts'

type PostListProps = {
  posts: readonly Post[]
  detailed?: boolean
  empty?: string
}

export function PostList({ posts, detailed = false, empty = 'No posts yet.' }: PostListProps) {
  if (posts.length === 0) {
    return <p className="mt-5 text-sm text-muted">{empty}</p>
  }

  return (
    <ul className="mt-6 space-y-5">
      {posts.map((post) => (
        <li key={post.slug} className="flex items-baseline justify-between gap-6">
          <span className="min-w-0">
            <Link to={`/blog/${post.slug}`} className={textLink}>
              {post.title}
            </Link>
            {post.sample ? <span className="ml-2 text-sm text-muted">Sample</span> : null}
          </span>
          <span className="shrink-0 text-right text-sm text-muted">
            <time dateTime={post.date} className="block">
              {formatDate(post.date)}
            </time>
            {detailed ? <span className="mt-1 block">{readingLabel(post.body)}</span> : null}
          </span>
        </li>
      ))}
    </ul>
  )
}
