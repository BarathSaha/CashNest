export function StatCard({ label, value, detail, icon: Icon, tone = 'neutral' }) {
  const toneClass = {
    positive: 'text-positive',
    negative: 'text-negative',
    warning: 'text-warning',
    neutral: 'text-ink-muted',
  }[tone]

  return (
    <article className="min-w-0 bg-sheet p-4 sm:p-5">
      <div className="flex items-start justify-between gap-3">
        <p className="text-xs font-medium text-ink-muted">{label}</p>
        <span
          aria-label={tone === 'warning' ? 'Attention' : undefined}
          className={`inline-flex size-8 shrink-0 items-center justify-center border border-rule bg-surface ${toneClass}`}
        >
          <Icon aria-hidden="true" className="size-4" />
        </span>
      </div>
      <p className="nums mt-3 truncate font-display text-xl font-semibold tracking-tight text-ink sm:text-2xl">
        {value}
      </p>
      <p className="mt-1 text-xs text-ink-faint">{detail}</p>
    </article>
  )
}
