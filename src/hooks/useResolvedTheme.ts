import { useEffect, useState } from 'react'
import type { ResolvedTheme, ThemeMode } from '../types'

export function useResolvedTheme(mode: ThemeMode): ResolvedTheme {
  const [systemTheme, setSystemTheme] = useState<ResolvedTheme>(() =>
    window.matchMedia('(prefers-color-scheme: light)').matches ? 'light' : 'dark',
  )

  useEffect(() => {
    const query = window.matchMedia('(prefers-color-scheme: light)')
    const update = (event: MediaQueryListEvent) => setSystemTheme(event.matches ? 'light' : 'dark')
    query.addEventListener('change', update)
    return () => query.removeEventListener('change', update)
  }, [])

  const resolved = mode === 'system' ? systemTheme : mode

  useEffect(() => {
    document.documentElement.dataset.theme = resolved
    document.documentElement.style.colorScheme = resolved
    const meta = document.querySelector('meta[name="theme-color"]')
    if (meta) meta.setAttribute('content', resolved === 'dark' ? '#101114' : '#F8F9FB')
  }, [resolved])

  return resolved
}
