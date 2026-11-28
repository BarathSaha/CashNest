import { AlertTriangle } from 'lucide-react'
import { cn } from '../../utils/cn'

export function ErrorState({
  title = 'Something went wrong',
  description,
  action,
  className,
}) {
  return (
    <div
      role="alert"
      className={cn('border border-negative/35 bg-negative-soft/45 px-5 py-8 sm:px-8', className)}
    >
      <div className="max-w-xl">
        <span className="inline-flex size-10 items-center justify-center rounded-[2px] border border-negative/35 bg-sheet text-negative">
          <AlertTriangle aria-hidden="true" className="size-5" />
        </span>
        <h2 className="mt-4 font-display text-xl font-semibold text-ink">{title}</h2>
        {description ? <p className="mt-2 text-sm leading-6 text-ink-muted">{description}</p> : null}
        {action ? <div className="mt-5">{action}</div> : null}
      </div>
    </div>
  )
}
