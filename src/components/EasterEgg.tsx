import { useEffect, useRef, useState } from 'react'
import { usePrefersReducedMotion } from '../lib/motion.ts'

const KONAMI = [
  'arrowup',
  'arrowup',
  'arrowdown',
  'arrowdown',
  'arrowleft',
  'arrowright',
  'arrowleft',
  'arrowright',
  'b',
  'a',
]

function isTyping(target: EventTarget | null) {
  if (!(target instanceof HTMLElement)) return false
  const tag = target.tagName
  return tag === 'INPUT' || tag === 'TEXTAREA' || target.isContentEditable
}

export function EasterEgg() {
  const reduce = usePrefersReducedMotion()
  const [egg, setEgg] = useState(0)
  const buffer = useRef<string[]>([])
  const timer = useRef(0)

  useEffect(() => {
    if (reduce) return

    function trigger() {
      buffer.current = []
      setEgg((value) => value + 1)
      window.clearTimeout(timer.current)
      timer.current = window.setTimeout(() => setEgg(0), 1200)
    }

    function onKey(event: KeyboardEvent) {
      if (event.metaKey || event.ctrlKey || event.altKey) return
      if (isTyping(event.target)) return
      if (document.documentElement.dataset.menu === 'open') return

      const key = event.key.toLowerCase()
      if (key.length !== 1 && !key.startsWith('arrow')) return

      const next = [...buffer.current, key].slice(-KONAMI.length)
      buffer.current = next
      const word = next.filter((item) => item.length === 1).join('').slice(-5)
      const konami = KONAMI.every((item, index) => next[index] === item)
      if (word === 'mario' || konami) trigger()
    }

    window.addEventListener('keydown', onKey)
    return () => {
      window.removeEventListener('keydown', onKey)
      window.clearTimeout(timer.current)
    }
  }, [reduce])

  if (!egg) return null

  return <div key={egg} className="egg-layer" aria-hidden="true" />
}
