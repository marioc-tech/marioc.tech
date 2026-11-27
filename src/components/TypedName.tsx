import { useEffect, useState } from 'react'
import { usePrefersReducedMotion } from '../lib/motion.ts'

const STORAGE_KEY = 'marioc-intro'

type TypedNameProps = {
  name: string
}

function hasPlayed() {
  try {
    return sessionStorage.getItem(STORAGE_KEY) === '1'
  } catch {
    return false
  }
}

export function TypedName({ name }: TypedNameProps) {
  const reduce = usePrefersReducedMotion()
  const period = name.endsWith('.')
  const letters = period ? name.slice(0, -1) : name
  const [played] = useState(hasPlayed)
  const skip = played || reduce
  const [count, setCount] = useState(skip ? letters.length : 0)
  const [showPeriod, setShowPeriod] = useState(skip && period)

  useEffect(() => {
    if (skip) return
    try {
      sessionStorage.setItem(STORAGE_KEY, '1')
    } catch {
      /* ignore private mode */
    }

    const step = Math.round(800 / Math.max(letters.length, 1))
    let current = 0
    const timer = window.setInterval(() => {
      current += 1
      setCount(current)
      if (current >= letters.length) {
        window.clearInterval(timer)
        window.setTimeout(() => setShowPeriod(true), 180)
      }
    }, step)

    return () => window.clearInterval(timer)
  }, [letters.length, skip])

  return (
    <span className="relative inline-block" aria-hidden="true">
      <span className="invisible">{name}</span>
      <span className="absolute inset-0 text-left">
        {letters.slice(0, count)}
        {showPeriod ? <span className="period-pop">.</span> : null}
      </span>
    </span>
  )
}
