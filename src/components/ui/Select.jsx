import { useId } from 'react'
import { AlertCircle, ChevronDown } from 'lucide-react'
import { cn } from '../../utils/cn'

export function Select({
  label,
  hint,
  error,
  id,
  required = false,
  className,
  children,
  ref,
  ...props
}) {
  const generatedId = useId()
  const selectId = id ?? generatedId
  const hintId = hint ? `${selectId}-hint` : undefined
  const errorId = error ? `${selectId}-error` : undefined
  const describedBy = [hintId, errorId].filter(Boolean).join(' ') || undefined

  return (
    <div className={cn('w-full', className)}>
      {label ? (
        <label
          htmlFor={selectId}
          className="mb-1.5 flex items-baseline gap-1 text-sm font-medium text-ink"
        >
          {label}
          {required ? (
            <span aria-hidden="true" className="text-negative">
              *
            </span>
          ) : null}
          {required ? <span className="sr-only">(required)</span> : null}
        </label>
      ) : null}

      <div className="relative">
        <select
          ref={ref}
          id={selectId}
          required={required}
          aria-invalid={error ? true : undefined}
          aria-describedby={describedBy}
          className={cn(
            'min-h-11 w-full appearance-none rounded-[3px] border bg-sheet py-2 pr-10 pl-3 text-sm text-ink transition-colors',
            error ? 'border-negative' : 'border-rule-strong hover:border-ink-faint',
            'focus:border-primary',
          )}
          {...props}
        >
          {children}
        </select>
        <ChevronDown
          aria-hidden="true"
          className="pointer-events-none absolute top-1/2 right-3 size-4 -translate-y-1/2 text-ink-faint"
        />
      </div>

      {hint && !error ? (
        <p id={hintId} className="mt-1.5 text-xs text-ink-muted">
          {hint}
        </p>
      ) : null}

      {error ? (
        <p id={errorId} className="mt-1.5 flex items-start gap-1.5 text-xs font-medium text-negative">
          <AlertCircle aria-hidden="true" className="mt-px size-3.5 shrink-0" />
          {error}
        </p>
      ) : null}
    </div>
  )
}
