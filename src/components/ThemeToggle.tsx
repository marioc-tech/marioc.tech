import { useEffect, useState } from 'react'

type Theme = 'light' | 'dark'

const THEME_KEY = 'marioc-theme'

function applyTheme(theme: Theme) {
  document.documentElement.dataset.theme = theme
  document
    .querySelector('meta[name="theme-color"]')
    ?.setAttribute('content', theme === 'light' ? '#F7F4FB' : '#0D0A14')
  try {
    localStorage.setItem(THEME_KEY, theme)
  } catch {
    /* ignore private mode */
  }
}

export function ThemeToggle() {
  const [theme, setTheme] = useState<Theme>(() =>
    document.documentElement.dataset.theme === 'light' ? 'light' : 'dark',
  )

  useEffect(() => {
    function onStorage(event: StorageEvent) {
      if (event.key !== THEME_KEY) return
      if (event.newValue !== 'light' && event.newValue !== 'dark') return
      applyTheme(event.newValue)
      setTheme(event.newValue)
    }
    window.addEventListener('storage', onStorage)
    return () => window.removeEventListener('storage', onStorage)
  }, [])

  function toggle() {
    const next: Theme = theme === 'dark' ? 'light' : 'dark'
    applyTheme(next)
    setTheme(next)
  }

  return (
    <button
      type="button"
      onClick={toggle}
      aria-label={theme === 'dark' ? 'Switch to light theme' : 'Switch to dark theme'}
      className="cursor-pointer bg-transparent p-0 text-sm text-muted transition-colors duration-300 hover:text-violet focus-visible:text-violet focus-visible:underline focus-visible:outline-none"
    >
      {theme === 'dark' ? 'Light' : 'Dark'}
    </button>
  )
}
