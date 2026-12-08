'use client'

import { createContext, useCallback, useContext, useEffect, useState } from 'react'

export const THEME_STORAGE_KEY = 'admin_theme'
const VALID_MODES = ['light', 'dark', 'system']

const ThemeContext = createContext({
  theme: 'system',
  resolvedTheme: 'light',
  isDark: false,
  setTheme: () => {},
  toggleTheme: () => {},
})

function getSystemIsDark() {
  if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') return false
  return window.matchMedia('(prefers-color-scheme: dark)').matches
}

function readStoredTheme() {
  try {
    const saved = window.localStorage.getItem(THEME_STORAGE_KEY)
    return VALID_MODES.includes(saved) ? saved : 'system'
  } catch {
    return 'system'
  }
}

function writeStoredTheme(mode) {
  try {
    window.localStorage.setItem(THEME_STORAGE_KEY, mode)
  } catch {
    // Ignore storage errors (private browsing / quota)
  }
}

function applyThemeToDocument(resolved) {
  if (typeof document === 'undefined') return
  const root = document.documentElement
  root.classList.toggle('dark', resolved === 'dark')
  root.style.colorScheme = resolved
}

export function ThemeProvider({ children }) {
  const [theme, setThemeState] = useState('system')
  const [systemDark, setSystemDark] = useState(false)

  useEffect(() => {
    const initialMode = readStoredTheme()
    const isSysDark = getSystemIsDark()
    setThemeState(initialMode)
    setSystemDark(isSysDark)

    const resolved = initialMode === 'system' ? (isSysDark ? 'dark' : 'light') : initialMode
    applyThemeToDocument(resolved)

    if (typeof window.matchMedia !== 'function') return
    const media = window.matchMedia('(prefers-color-scheme: dark)')
    const onSystemChange = (e) => {
      setSystemDark(e.matches)
    }

    if (typeof media.addEventListener === 'function') {
      media.addEventListener('change', onSystemChange)
      return () => media.removeEventListener('change', onSystemChange)
    }
    media.addListener(onSystemChange)
    return () => media.removeListener(onSystemChange)
  }, [])

  const resolvedTheme = theme === 'system' ? (systemDark ? 'dark' : 'light') : theme
  const isDark = resolvedTheme === 'dark'

  useEffect(() => {
    applyThemeToDocument(resolvedTheme)
  }, [resolvedTheme])

  const setTheme = useCallback((nextMode) => {
    const mode = VALID_MODES.includes(nextMode) ? nextMode : 'system'
    setThemeState(mode)
    writeStoredTheme(mode)
    const nextResolved = mode === 'system' ? (getSystemIsDark() ? 'dark' : 'light') : mode
    applyThemeToDocument(nextResolved)
  }, [])

  const toggleTheme = useCallback(() => {
    const next = isDark ? 'light' : 'dark'
    setTheme(next)
  }, [isDark, setTheme])

  return (
    <ThemeContext.Provider value={{ theme, resolvedTheme, isDark, setTheme, toggleTheme }}>
      {children}
    </ThemeContext.Provider>
  )
}

export function useTheme() {
  return useContext(ThemeContext)
}
