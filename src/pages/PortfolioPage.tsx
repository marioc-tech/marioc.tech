import { Link } from 'react-router'
import { NameMark } from '../components/NameMark.tsx'
import { PortfolioGrid } from '../components/PortfolioGrid.tsx'
import { PostList } from '../components/PostList.tsx'
import { Reveal } from '../components/Reveal.tsx'
import { getLatestPosts } from '../content/posts.ts'
import { site } from '../content/site.ts'
import { textLink } from '../lib/textLink.ts'
import { usePageMeta } from '../lib/usePageMeta.ts'

const sectionLabel = 'text-xs font-medium uppercase tracking-[0.18em] text-muted'

export function PortfolioPage() {
  usePageMeta(site.name, "I build apps and websites. Here's what I'm working on.")

  return (
    <>
      <h1 className="text-[1.875rem] font-medium leading-none tracking-tight text-ink">
        <NameMark name={site.name} />
      </h1>
      <p className="mt-4 text-sm leading-relaxed text-muted sm:text-[0.9375rem]">
        I build apps and websites. Here&apos;s what I&apos;m working on.
      </p>

      <Reveal>
        <section className="mt-16" aria-labelledby="projects-heading">
          <h2 id="projects-heading" className={sectionLabel}>
            Projects
          </h2>
          <PortfolioGrid projects={site.portfolio} />
        </section>
      </Reveal>

      <Reveal>
        <section className="mt-16" aria-labelledby="latest-writing-heading">
          <h2 id="latest-writing-heading" className={sectionLabel}>
            Latest writing
          </h2>
          <PostList posts={getLatestPosts(3)} />
          <p className="mt-6 text-sm">
            <Link to="/links" className={textLink}>
              Links
            </Link>
          </p>
        </section>
      </Reveal>
    </>
  )
}
