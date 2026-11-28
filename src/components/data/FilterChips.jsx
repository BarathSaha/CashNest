import { X } from 'lucide-react'
import { cn } from '../../utils/cn'
import { Button } from '../ui/Button'

export function FilterChips({ chips = [], onRemove, onClearAll, className }) {
  if (chips.length === 0) return null

  return (
    <div className={cn('flex flex-wrap items-center gap-2', className)}>
      <span className="text-xs font-medium text-ink-faint">Active filters</span>
      {chips.map((chip) => (
        <span
          key={chip.key}
          className="inline-flex min-h-11 max-w-full items-center gap-1 rounded-[2px] border border-rule-strong bg-surface-2 pl-3 text-xs text-ink"
        >
          <span className="max-w-[18rem] truncate">{chip.label}</span>
          <button
            type="button"
            onClick={() => onRemove?.(chip.key)}
            aria-label={`Remove ${chip.label} filter`}
            className="inline-flex size-11 items-center justify-center rounded-[2px] text-ink-muted transition-colors hover:bg-sheet hover:text-ink"
          >
            <X aria-hidden="true" className="size-3.5" />
          </button>
        </span>
      ))}
      {onClearAll ? (
        <Button variant="ghost" size="sm" onClick={onClearAll}>
          Clear all
        </Button>
      ) : null}
    </div>
  )
}
