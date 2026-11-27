import { useEffect, useRef } from 'react'
import { useFinePointer, usePrefersReducedMotion } from '../lib/motion.ts'

export function CursorGlow() {
  const reduce = usePrefersReducedMotion()
  const fine = useFinePointer()
  const glow = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (reduce || !fine) return
    const node = glow.current
    if (!node) return

    let frame = 0
    let x = window.innerWidth / 2
    let y = window.innerHeight / 3

    const paint = () => {
      node.style.transform = `translate3d(${x}px, ${y}px, 0)`
      frame = 0
    }

    const onMove = (event: PointerEvent) => {
      x = event.clientX
      y = event.clientY
      if (!frame) frame = window.requestAnimationFrame(paint)
    }

    paint()
    window.addEventListener('pointermove', onMove, { passive: true })
    return () => {
      window.removeEventListener('pointermove', onMove)
      if (frame) window.cancelAnimationFrame(frame)
    }
  }, [fine, reduce])

  if (reduce || !fine) return null

  return <div ref={glow} className="cursor-glow" aria-hidden="true" />
}
