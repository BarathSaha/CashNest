import { cn } from '../../utils/cn'

const VARIANT_CLASSES = {
  neutral: 'border-rule-strong bg-surface-2 text-ink-muted',
  positive: 'border-positive/30 bg-positive-soft text-positive',
  negative: 'border-negative/30 bg-negative-soft text-negative',
  warning: 'border-warning/35 bg-warning-soft text-warning',
  info: 'border-primary/30 bg-primary/10 text-primary',
}

export function Badge({ variant = 'neutral', dot = false, icon: Icon, className, children }) {
  return (
    <span
      className={cn(
        'inline-flex h-6 shrink-0 items-center gap-1.5 rounded-[2px] border px-2 text-xs font-medium',
        VARIANT_CLASSES[variant] ?? VARIANT_CLASSES.neutral,
        className,
      )}
    >
      {dot ? <span aria-hidden="true" className="size-1.5 rounded-full bg-current" /> : null}
      {Icon ? <Icon aria-hidden="true" className="size-3.5" /> : null}
      {children}
    </span>
  )
}
