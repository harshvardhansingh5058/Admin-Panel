'use client'

import { FontAwesomeIcon } from '@fortawesome/react-fontawesome'
import { faSun, faMoon, faDesktop } from '@fortawesome/free-solid-svg-icons'
import { useTheme } from './ThemeProvider'

const OPTIONS = [
  { key: 'light', label: 'Light', icon: faSun },
  { key: 'dark', label: 'Dark', icon: faMoon },
  { key: 'system', label: 'System', icon: faDesktop },
]

export default function ThemeSwitcher({ showLabels = false, className = '' }) {
  const { theme, setTheme } = useTheme()

  const handleKeyDown = (e, idx) => {
    if (e.key === 'ArrowRight' || e.key === 'ArrowDown') {
      e.preventDefault()
      setTheme(OPTIONS[(idx + 1) % OPTIONS.length].key)
    } else if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') {
      e.preventDefault()
      setTheme(OPTIONS[(idx - 1 + OPTIONS.length) % OPTIONS.length].key)
    }
  }

  return (
    <div
      role="radiogroup"
      aria-label="Theme mode"
      className={`inline-flex items-center rounded-lg border border-border bg-surface-muted p-0.5 gap-0.5 ${className}`}
    >
      {OPTIONS.map((opt, idx) => {
        const active = theme === opt.key
        return (
          <button
            key={opt.key}
            type="button"
            role="radio"
            aria-checked={active}
            aria-label={`Switch to ${opt.label} theme`}
            title={`${opt.label} theme`}
            onClick={() => setTheme(opt.key)}
            onKeyDown={(e) => handleKeyDown(e, idx)}
            className={`inline-flex items-center justify-center gap-1.5 rounded-md text-xs font-medium transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring ${
              showLabels ? 'px-3 py-1.5' : 'w-7 h-7'
            } ${
              active
                ? 'bg-primary text-primary-foreground shadow-xs'
                : 'text-text-muted hover:text-text-primary hover:bg-surface'
            }`}
          >
            <FontAwesomeIcon icon={opt.icon} className="text-[11px]" />
            {showLabels && <span>{opt.label}</span>}
          </button>
        )
      })}
    </div>
  )
}
