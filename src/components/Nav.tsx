import { NavLink } from 'react-router'
import { site } from '../content/site.ts'
import { activeTextLink, textLink } from '../lib/textLink.ts'
import { NameMark } from './NameMark.tsx'
import { ThemeToggle } from './ThemeToggle.tsx'

const pages = [
  { to: '/work', label: 'Work' },
  { to: '/blog', label: 'Blog' },
  { to: '/links', label: 'Links' },
  { to: '/uses', label: 'Uses' },
] as const

type NavProps = {
  menuOpen: boolean
  onSearch: () => void
}

export function Nav({ menuOpen, onSearch }: NavProps) {
  return (
    <header className="flex flex-wrap items-baseline justify-between gap-x-8 gap-y-3">
      <NavLink
        to="/"
        end
        className="text-sm font-medium text-ink transition-colors duration-300 hover:text-violet focus-visible:text-violet focus-visible:underline focus-visible:outline-none"
      >
        <NameMark name={site.name} />
      </NavLink>
      <div className="flex flex-wrap items-baseline gap-x-4 gap-y-2">
        <nav aria-label="Pages" className="flex flex-wrap gap-x-4 gap-y-2 text-sm">
          {pages.map((page) => (
            <NavLink
              key={page.to}
              to={page.to}
              className={({ isActive }) => (isActive ? activeTextLink : textLink)}
            >
              {page.label}
            </NavLink>
          ))}
        </nav>
        <button
          type="button"
          onClick={onSearch}
          aria-haspopup="dialog"
          aria-expanded={menuOpen}
          aria-keyshortcuts="Control+K Meta+K /"
          className="cursor-pointer bg-transparent p-0 text-sm text-muted transition-colors duration-300 hover:text-violet focus-visible:text-violet focus-visible:underline focus-visible:outline-none"
        >
          Search
        </button>
        <ThemeToggle />
      </div>
    </header>
  )
}
