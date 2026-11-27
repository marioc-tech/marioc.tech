import { site } from '../content/site.ts'
import { textLink } from '../lib/textLink.ts'

export function Footer() {
  return (
    <footer className="mt-20">
      <ul className="flex flex-wrap items-center gap-x-2.5 gap-y-2 text-sm">
        {site.socials.map((link, index) => (
          <li key={link.id} className="flex items-center gap-x-2.5">
            {index > 0 ? (
              <span aria-hidden="true" className="text-[0.7rem] leading-none text-muted">
                ·
              </span>
            ) : null}
            <a href={link.href} className={textLink}>
              {link.label}
            </a>
          </li>
        ))}
      </ul>
      <p className="mt-6 flex items-center gap-4 text-[11px] leading-none text-muted">
        <span>{site.copyright}</span>
        <a
          href="/rss.xml"
          className="transition-colors duration-300 hover:text-violet focus-visible:text-violet focus-visible:underline focus-visible:outline-none"
        >
          RSS
        </a>
      </p>
    </footer>
  )
}
