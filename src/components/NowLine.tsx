import { useEffect, useState } from 'react'
import { site } from '../content/site.ts'
import { formatNicosia } from '../lib/time.ts'

export function NowLine() {
  const [time, setTime] = useState(() => formatNicosia(new Date()))

  useEffect(() => {
    const timer = window.setInterval(() => setTime(formatNicosia(new Date())), 1000)
    return () => window.clearInterval(timer)
  }, [])

  return (
    <p className="mt-8 text-sm leading-relaxed">
      <time dateTime={time} className="text-ink">
        {time}
      </time>
      <span className="text-muted">
        {' '}
        in {site.now.place}, {site.now.status}
      </span>
    </p>
  )
}
