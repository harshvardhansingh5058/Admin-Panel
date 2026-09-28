'use client'

import { useState, useEffect } from 'react'

const STORAGE_KEY = 'admin_theme'

/**
 * Global dark-mode hook.
 * - Reads preference from localStorage on mount.
 * - Toggles `dark` class on <html> element.
 * - Persists choice to localStorage.
 * - Does NOT touch any API logic.
 */
export function useTheme() {
  const [isDark, setIsDark] = useState(false)

  // On mount — restore saved preference
  useEffect(() => {
    const saved = localStorage.getItem(STORAGE_KEY)
    const prefersDark = saved === 'dark' ||
      (!saved && window.matchMedia('(prefers-color-scheme: dark)').matches)
    setIsDark(prefersDark)
    document.documentElement.classList.toggle('dark', prefersDark)
  }, [])

  const toggleTheme = () => {
    setIsDark(prev => {
      const next = !prev
      document.documentElement.classList.toggle('dark', next)
      localStorage.setItem(STORAGE_KEY, next ? 'dark' : 'light')
      return next
    })
  }

  return { isDark, toggleTheme }
}
