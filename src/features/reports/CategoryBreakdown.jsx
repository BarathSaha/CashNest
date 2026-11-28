import { Cell, Pie, PieChart, ResponsiveContainer, Tooltip } from 'recharts'

function CategoryTooltip({ active, payload, formatAmount }) {
  if (!active || !payload?.length) return null
  const item = payload[0].payload
  return (
    <div className="border border-rule-strong bg-sheet px-3 py-2 text-xs shadow-lift">
      <p className="font-semibold text-ink">{item.name}</p>
      <p className="mt-1 text-ink-muted">{formatAmount(item.amountMinor)}</p>
    </div>
  )
}

export function CategoryBreakdown({ categories, totalMinor, formatAmount }) {
  const summary = categories
    .map((item) => `${item.name}: ${formatAmount(item.amountMinor)}`)
    .join('; ')

  return (
    <section className="min-w-0 border border-rule bg-sheet">
      <div className="border-b border-rule px-4 py-4 sm:px-5">
        <h2 className="font-display text-lg font-semibold text-ink">Expense by category</h2>
        <p className="mt-1 text-xs text-ink-muted">
          {formatAmount(totalMinor)} across the displayed comparison periods
        </p>
      </div>
      {categories.length === 0 ? (
        <p className="px-5 py-10 text-sm text-ink-muted">No expenses in the selected periods.</p>
      ) : (
        <div className="grid gap-3 p-4 sm:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)] sm:items-center sm:px-5">
          <div
            role="img"
            aria-label={`Expense category breakdown. ${formatAmount(totalMinor)} total. ${summary}`}
            className="relative mx-auto h-56 w-full max-w-64"
          >
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={categories}
                  dataKey="amountMinor"
                  nameKey="name"
                  innerRadius="60%"
                  outerRadius="88%"
                  paddingAngle={1}
                  stroke="var(--ll-sheet)"
                  strokeWidth={2}
                >
                  {categories.map((category) => (
                    <Cell key={category.categoryId} fill={category.color} />
                  ))}
                </Pie>
                <Tooltip content={<CategoryTooltip formatAmount={formatAmount} />} />
              </PieChart>
            </ResponsiveContainer>
            <span
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 flex items-center justify-center px-12 text-center text-xs font-medium text-ink"
            >
              {formatAmount(totalMinor)}
            </span>
          </div>
          <ul
            aria-label="Expense totals by category"
            className="max-h-60 divide-y divide-rule overflow-y-auto"
          >
            {categories.map((category) => (
              <li
                key={category.categoryId}
                className="flex items-center justify-between gap-3 py-2"
              >
                <span className="flex min-w-0 items-center gap-2 text-sm text-ink">
                  <span
                    aria-hidden="true"
                    className="size-2.5 shrink-0 rounded-full"
                    style={{ backgroundColor: category.color }}
                  />
                  <span className="truncate">{category.name}</span>
                </span>
                <span className="nums shrink-0 text-xs font-medium text-ink">
                  {formatAmount(category.amountMinor)}
                </span>
              </li>
            ))}
          </ul>
        </div>
      )}
    </section>
  )
}
