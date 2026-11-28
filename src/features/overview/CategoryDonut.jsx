import { Cell, Pie, PieChart, ResponsiveContainer, Tooltip } from 'recharts'
import { useCurrency } from '../../app/providers'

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

export function CategoryDonut({ data, totalMinor }) {
  const { formatAmount } = useCurrency()
  return (
    <section className="min-w-0 border border-rule bg-sheet">
      <div className="border-b border-rule px-4 py-4 sm:px-5">
        <h2 className="font-display text-lg font-semibold text-ink">Expense mix</h2>
        <p className="mt-1 text-xs text-ink-muted">Category breakdown · last 6 months</p>
      </div>
      {data.length === 0 ? (
        <p className="px-5 py-10 text-sm text-ink-muted">No expenses in the last six months.</p>
      ) : (
        <div className="grid gap-3 p-4 sm:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)] sm:items-center sm:px-5">
          <div
            role="img"
            aria-label={`Expense mix donut chart. Total expenses ${formatAmount(totalMinor)} across ${data.length} categories.`}
            className="relative mx-auto h-52 w-full max-w-64"
          >
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={data}
                  dataKey="amountMinor"
                  nameKey="name"
                  innerRadius="62%"
                  outerRadius="88%"
                  paddingAngle={1}
                  stroke="var(--ll-sheet)"
                  strokeWidth={2}
                >
                  {data.map((entry) => (
                    <Cell key={entry.categoryId} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip content={<CategoryTooltip formatAmount={formatAmount} />} />
              </PieChart>
            </ResponsiveContainer>
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center"
            >
              <span className="text-[0.65rem] font-medium uppercase tracking-wide text-ink-faint">
                Total
              </span>
              <span className="nums mt-1 text-sm font-semibold text-ink">
                {formatAmount(totalMinor)}
              </span>
            </div>
          </div>
          <ul
            aria-label="Expense amounts by category"
            className="max-h-56 divide-y divide-rule overflow-y-auto"
          >
            {data.map((item) => (
              <li
                key={item.categoryId}
                className="flex items-center justify-between gap-3 py-2 first:pt-0 last:pb-0"
              >
                <span className="flex min-w-0 items-center gap-2 text-sm text-ink">
                  <span
                    aria-hidden="true"
                    className="size-2.5 shrink-0 rounded-full"
                    style={{ backgroundColor: item.color }}
                  />
                  <span className="truncate">{item.name}</span>
                </span>
                <span className="nums shrink-0 text-xs font-medium text-ink">
                  {formatAmount(item.amountMinor)}
                </span>
              </li>
            ))}
          </ul>
        </div>
      )}
    </section>
  )
}
