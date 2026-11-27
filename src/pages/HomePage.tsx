import { Link } from 'react-router'
import { Newsletter } from '../components/Newsletter.tsx'
import { NowLine } from '../components/NowLine.tsx'
import { PostList } from '../components/PostList.tsx'
import { Reveal } from '../components/Reveal.tsx'
import { TypedName } from '../components/TypedName.tsx'
import { WorkList } from '../components/WorkList.tsx'
import { getLatestPosts, getPosts } from '../content/posts.ts'
import { site } from '../content/site.ts'
import { textLink } from '../lib/textLink.ts'
import { usePageMeta } from '../lib/usePageMeta.ts'

const sectionLabel = 'text-xs font-medium uppercase tracking-[0.18em] text-muted'

export function HomePage() {
  usePageMeta(site.name, site.description)
  const posts = getLatestPosts(3)
  const hiddenCount = getPosts().length - posts.length

  return (
    <>
      <h1
        aria-label={site.name}
        className="text-[1.875rem] font-medium leading-none tracking-tight text-ink"
      >
        <TypedName name={site.name} />
      </h1>
      <p className="mt-4 text-sm leading-relaxed text-muted sm:text-[0.9375rem]">{site.tagline}</p>
      <NowLine />

      <Reveal>
        <section className="mt-16" aria-labelledby="work-heading">
          <h2 id="work-heading" className={sectionLabel}>
            Work
          </h2>
          <WorkList projects={site.projects} />
        </section>
      </Reveal>

      <Reveal>
        <section className="mt-16" aria-labelledby="writing-heading">
          <h2 id="writing-heading" className={sectionLabel}>
            Writing
          </h2>
          <PostList posts={posts} />
          {hiddenCount > 0 ? (
            <p className="mt-6 text-sm">
              <Link to="/blog" className={textLink}>
                All writing
              </Link>
            </p>
          ) : null}
        </section>
      </Reveal>

      <Reveal>
        <section className="mt-16" aria-labelledby="newsletter-heading">
          <h2 id="newsletter-heading" className={sectionLabel}>
            Newsletter
          </h2>
          <Newsletter />
        </section>
      </Reveal>
    </>
  )
}
