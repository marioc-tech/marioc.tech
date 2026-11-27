import { useEffect, useRef, useState } from 'react'
import { Outlet, useLocation } from 'react-router'
import { usePrefersReducedMotion } from '../lib/motion.ts'
import { CommandMenu } from './CommandMenu.tsx'
import { CursorGlow } from './CursorGlow.tsx'
import { EasterEgg } from './EasterEgg.tsx'
import { Footer } from './Footer.tsx'
import { Nav } from './Nav.tsx'

export function Layout() {
  const [menuOpen, setMenuOpen] = useState(false)
  const { pathname } = useLocation()
  const reduce = usePrefersReducedMotion()
  const seen = useRef(false)
  const mainRef = useRef<HTMLElement>(null)

  useEffect(() => {
    const node = mainRef.current
    if (!node) return
    if (!seen.current) {
      seen.current = true
      return
    }
    node.classList.remove('page-enter')
    if (reduce) return
    void node.offsetWidth
    node.classList.add('page-enter')
  }, [pathname, reduce])

  return (
    <>
      <CursorGlow />
      <EasterEgg />
      <a className="skip-link" href="#content">
        Skip to content
      </a>
      <div className="relative z-10 min-h-dvh px-6 py-10 sm:px-12 sm:py-14 md:px-20 lg:px-32">
        <div className="w-full max-w-lg">
          <Nav menuOpen={menuOpen} onSearch={() => setMenuOpen(true)} />
          <main ref={mainRef} id="content" className="mt-14">
            <Outlet />
          </main>
          <Footer />
        </div>
      </div>
      <CommandMenu open={menuOpen} onOpenChange={setMenuOpen} />
    </>
  )
}
