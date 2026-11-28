import { cn } from '../../utils/cn'

export function EmptyState({ icon: Icon, title, description, action, className }) {
  return (
    <div className={cn('border border-rule bg-sheet px-5 py-8 sm:px-8 sm:py-10', className)}>
      <div className="max-w-xl">
        {Icon ? (
          <span className="inline-flex size-10 items-center justify-center rounded-[2px] border border-rule bg-surface-2 text-ink-muted">
            <Icon aria-hidden="true" className="size-5" />
          </span>
        ) : null}
        <h2 className="mt-4 font-display text-xl font-semibold text-ink">{title}</h2>
        {description ? <p className="mt-2 text-sm leading-6 text-ink-muted">{description}</p> : null}
        {action ? <div className="mt-5">{action}</div> : null}
      </div>
    </div>
  )
}
