import { useId } from 'react'
import { AlertCircle } from 'lucide-react'
import { cn } from '../../utils/cn'

export function Input({
  label,
  hint,
  error,
  icon: Icon,
  id,
  required = false,
  className,
  ref,
  ...props
}) {
  const generatedId = useId()
  const inputId = id ?? generatedId
  const hintId = hint ? `${inputId}-hint` : undefined
  const errorId = error ? `${inputId}-error` : undefined
  const describedBy = [hintId, errorId].filter(Boolean).join(' ') || undefined

  return (
    <div className={cn('w-full', className)}>
      {label ? (
        <label
          htmlFor={inputId}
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
        {Icon ? (
          <Icon
            aria-hidden="true"
            className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-ink-faint"
          />
        ) : null}
        <input
          ref={ref}
          id={inputId}
          required={required}
          aria-invalid={error ? true : undefined}
          aria-describedby={describedBy}
          className={cn(
            'min-h-11 w-full rounded-[3px] border bg-sheet px-3 py-2 text-sm text-ink transition-colors placeholder:text-ink-faint',
            Icon ? 'pl-9' : null,
            error ? 'border-negative' : 'border-rule-strong hover:border-ink-faint',
            'focus:border-primary',
          )}
          {...props}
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
