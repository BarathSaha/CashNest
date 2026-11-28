import { Monitor, Moon, Sun } from 'lucide-react'
import { useTheme } from '../../app/providers'
import { cn } from '../../utils/cn'

const OPTIONS = [
  { value: 'light', label: 'Light', icon: Sun },
  { value: 'dark', label: 'Dark', icon: Moon },
  { value: 'system', label: 'System', icon: Monitor },
]

export function ThemeToggle() {
  const { resolvedTheme, toggleTheme } = useTheme()
  const nextTheme = resolvedTheme === 'dark' ? 'light' : 'dark'
  const Icon = resolvedTheme === 'dark' ? Sun : Moon

  return (
    <button
      type="button"
      onClick={toggleTheme}
      aria-label={`Switch to ${nextTheme} theme`}
      title={`Switch to ${nextTheme} theme`}
      className="inline-flex size-11 items-center justify-center rounded-[3px] text-ink-muted transition-colors hover:bg-surface-2 hover:text-ink"
    >
      <Icon aria-hidden="true" className="size-4.5" />
    </button>
  )
}

export function ThemePreference() {
  const { theme, setTheme } = useTheme()

  return (
    <div>
      <h3 className="text-sm font-medium text-ink">Theme</h3>
      <p className="mt-1 text-xs leading-5 text-ink-muted">
        Pick a theme, or let LedgerLens follow your device setting.
      </p>
      <div
        role="group"
        aria-label="Theme"
        className="mt-3 inline-flex rounded-[3px] border border-rule-strong bg-surface-2 p-0.5"
      >
        {OPTIONS.map((option) => {
          const Icon = option.icon
          const selected = theme === option.value
          return (
            <button
              key={option.value}
              type="button"
              aria-pressed={selected}
              onClick={() => setTheme(option.value)}
              className={cn(
                'inline-flex min-h-11 items-center gap-2 rounded-[2px] px-3 text-sm font-medium text-ink-muted transition-colors hover:text-ink',
                selected
                  ? 'bg-sheet text-ink shadow-[inset_0_0_0_1px_var(--ll-rule)]'
                  : 'border border-transparent',
              )}
            >
              <Icon aria-hidden="true" className="size-4" />
              {option.label}
            </button>
          )
        })}
      </div>
    </div>
  )
}
