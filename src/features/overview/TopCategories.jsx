import { useCurrency } from '../../app/providers'

export function TopCategories({ categories }) {
  const { formatAmount } = useCurrency()
  return (
    <section className="min-w-0 border border-rule bg-sheet">
      <div className="border-b border-rule px-4 py-4 sm:px-5">
        <h2 className="font-display text-lg font-semibold text-ink">Top spending categories</h2>
        <p className="mt-1 text-xs text-ink-muted">This month · highest expense totals</p>
      </div>
      {categories.length === 0 ? (
        <p className="px-5 py-10 text-sm text-ink-muted">No spending recorded this month.</p>
      ) : (
        <ol className="divide-y divide-rule px-4 sm:px-5">
          {categories.map((category, index) => (
            <li key={category.categoryId} className="py-3">
              <div className="flex items-center justify-between gap-3">
                <p className="min-w-0 truncate text-sm font-medium text-ink">
                  <span className="nums mr-2 text-xs text-ink-faint">{index + 1}.</span>
                  {category.name}
                </p>
                <p className="nums shrink-0 text-sm font-semibold text-ink">
                  {formatAmount(-category.amountMinor, { signed: true })}
                </p>
              </div>
              <div
                aria-label={`${category.name}: ${category.sharePercent}% of the top category amount`}
                role="meter"
                aria-valuemin={0}
                aria-valuemax={100}
                aria-valuenow={category.sharePercent}
                className="mt-2 h-1.5 bg-surface-2"
              >
                <div className="h-full bg-primary" style={{ width: `${category.sharePercent}%` }} />
              </div>
            </li>
          ))}
        </ol>
      )}
    </section>
  )
}
