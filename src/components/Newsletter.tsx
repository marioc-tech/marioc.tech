import { useState, type FormEvent } from 'react'
import { site } from '../content/site.ts'

export function Newsletter() {
  const [status, setStatus] = useState('')

  function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    // TODO: Connect a newsletter provider.
    // Do not tell the reader they are subscribed until a real request succeeds.
    setStatus(site.newsletter.disconnected)
  }

  return (
    <form className="mt-5" onSubmit={onSubmit}>
      <p className="text-sm leading-relaxed text-muted">{site.newsletter.line}</p>
      <div className="mt-4 flex items-end gap-5">
        <div className="min-w-0 flex-1">
          <label htmlFor="newsletter-email" className="text-xs text-muted">
            Email
          </label>
          <input
            id="newsletter-email"
            name="email"
            type="email"
            required
            autoComplete="email"
            autoCapitalize="off"
            autoCorrect="off"
            placeholder="you@email.com"
            className="mt-1 w-full border-0 border-b border-muted/40 bg-transparent px-0 py-2 text-sm text-ink outline-none transition-colors duration-300 placeholder:text-muted/70 focus:border-violet"
          />
        </div>
        <button
          type="submit"
          className="mb-2 shrink-0 cursor-pointer text-sm text-ink transition-colors duration-300 hover:text-violet focus-visible:text-violet focus-visible:underline focus-visible:outline-none"
        >
          Subscribe
        </button>
      </div>
      {status ? (
        <p className="mt-4 text-sm leading-relaxed text-muted" role="status">
          {status}
        </p>
      ) : null}
    </form>
  )
}
