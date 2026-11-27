import { useEffect, useId, useMemo, useRef, useState, type KeyboardEvent as ReactKeyboardEvent } from 'react'
import { useLocation, useNavigate } from 'react-router'
import { getPosts } from '../content/posts.ts'

type CommandMenuProps = {
  open: boolean
  onOpenChange: (open: boolean) => void
}

type Item = {
  id: string
  label: string
  href: string
  kind: string
}

const pages: Item[] = [
  { id: 'home', label: 'Home', href: '/', kind: 'Page' },
  { id: 'links', label: 'Links', href: '/links', kind: 'Page' },
  { id: 'work', label: 'Work', href: '/work', kind: 'Page' },
  { id: 'blog', label: 'Blog', href: '/blog', kind: 'Page' },
  { id: 'uses', label: 'Uses', href: '/uses', kind: 'Page' },
]

function isTyping(target: EventTarget | null) {
  if (!(target instanceof HTMLElement)) return false
  const tag = target.tagName
  return tag === 'INPUT' || tag === 'TEXTAREA' || target.isContentEditable
}

export function CommandMenu({ open, onOpenChange }: CommandMenuProps) {
  const navigate = useNavigate()
  const location = useLocation()
  const inputRef = useRef<HTMLInputElement>(null)
  const restoreRef = useRef<HTMLElement | null>(null)
  const titleId = useId()
  const listId = useId()
  const [query, setQuery] = useState('')
  const [active, setActive] = useState(0)
  const [prevOpen, setPrevOpen] = useState(open)
  if (open !== prevOpen) {
    setPrevOpen(open)
    if (open) {
      setQuery('')
      setActive(0)
    }
  }

  const items = useMemo(() => {
    const posts = getPosts().map((post) => ({
      id: post.slug,
      label: post.title,
      href: `/blog/${post.slug}`,
      kind: 'Post',
    }))
    const all = [...pages, ...posts]
    const needle = query.trim().toLowerCase()
    if (!needle) return all
    return all.filter((item) => {
      const haystack = `${item.label} ${item.kind}`.toLowerCase()
      return haystack.includes(needle)
    })
  }, [query])

  const index = items.length === 0 ? 0 : Math.min(active, items.length - 1)

  useEffect(() => {
    function onKey(event: globalThis.KeyboardEvent) {
      const key = event.key.toLowerCase()
      if ((event.metaKey || event.ctrlKey) && key === 'k') {
        event.preventDefault()
        onOpenChange(!open)
        return
      }
      if (event.key === '/' && !event.metaKey && !event.ctrlKey && !event.altKey && !isTyping(event.target)) {
        event.preventDefault()
        onOpenChange(true)
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [onOpenChange, open])

  useEffect(() => {
    document.documentElement.dataset.menu = open ? 'open' : 'closed'
    if (!open) return
    restoreRef.current = document.activeElement instanceof HTMLElement ? document.activeElement : null
    const frame = window.requestAnimationFrame(() => inputRef.current?.focus())
    const previous = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    return () => {
      window.cancelAnimationFrame(frame)
      document.body.style.overflow = previous
      document.documentElement.dataset.menu = 'closed'
    }
  }, [open])

  const skipClose = useRef(true)
  useEffect(() => {
    if (skipClose.current) {
      skipClose.current = false
      return
    }
    onOpenChange(false)
  }, [location.pathname, onOpenChange])

  function close() {
    onOpenChange(false)
    restoreRef.current?.focus()
  }

  function go(item: Item) {
    onOpenChange(false)
    navigate(item.href)
  }

  function onDialogKey(event: ReactKeyboardEvent<HTMLDivElement>) {
    if (event.key === 'Escape') {
      event.preventDefault()
      close()
      return
    }
    if (event.key === 'ArrowDown') {
      event.preventDefault()
      setActive((value) => Math.min(items.length - 1, value + 1))
      return
    }
    if (event.key === 'ArrowUp') {
      event.preventDefault()
      setActive((value) => Math.max(0, value - 1))
      return
    }
    if (event.key === 'Home') {
      event.preventDefault()
      setActive(0)
      return
    }
    if (event.key === 'End') {
      event.preventDefault()
      setActive(Math.max(0, items.length - 1))
      return
    }
    if (event.key === 'Enter' && items[index]) {
      event.preventDefault()
      go(items[index])
      return
    }
    if (event.key === 'Tab') event.preventDefault()
  }

  if (!open) return null

  return (
    <div className="fixed inset-0 z-50 bg-bg/80" onMouseDown={close}>
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        className="mx-auto w-full max-w-lg px-6 pt-[18vh] sm:px-12 md:px-0"
        onMouseDown={(event) => event.stopPropagation()}
        onKeyDown={onDialogKey}
      >
        <h2 id={titleId} className="text-xs font-medium uppercase tracking-[0.18em] text-muted">
          Search
        </h2>
        <p id="cmd-help" className="sr-only">
          Search pages and posts. Arrow keys move, Enter opens, Escape closes.
        </p>
        <input
          ref={inputRef}
          role="combobox"
          aria-expanded="true"
          aria-controls={listId}
          aria-autocomplete="list"
          aria-activedescendant={items[index] ? `${listId}-${index}` : undefined}
          aria-describedby="cmd-help"
          value={query}
          onChange={(event) => {
            setQuery(event.target.value)
            setActive(0)
          }}
          placeholder="Pages and posts"
          className="mt-4 w-full border-0 border-b border-muted/40 bg-transparent px-0 py-2 text-base text-ink outline-none placeholder:text-muted/70 focus:border-violet"
        />
        <ul id={listId} role="listbox" aria-label="Results" className="mt-4 max-h-72 overflow-auto">
          {items.length === 0 ? (
            <li className="py-2 text-sm text-muted">Nothing matches.</li>
          ) : (
            items.map((item, itemIndex) => (
              <li
                key={item.id}
                id={`${listId}-${itemIndex}`}
                role="option"
                aria-selected={itemIndex === index}
                className="flex cursor-pointer items-baseline justify-between gap-6 py-2 text-sm"
                onMouseEnter={() => setActive(itemIndex)}
                onClick={() => go(item)}
              >
                <span className={itemIndex === index ? 'text-violet' : 'text-ink'}>{item.label}</span>
                <span className="text-xs uppercase tracking-[0.14em] text-muted">{item.kind}</span>
              </li>
            ))
          )}
        </ul>
      </div>
    </div>
  )
}
