import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import { currencyDecimals } from '../../utils/money'

function ReportTooltip({ active, payload, label, formatAmount }) {
  if (!active || !payload?.length) return null
  const values = Object.fromEntries(payload.map((item) => [item.dataKey, item.value]))

  return (
    <div className="border border-rule-strong bg-sheet px-3 py-2 text-xs shadow-lift">
      <p className="font-semibold text-ink">{label}</p>
      <p className="mt-1 text-positive">
        Income (+): {formatAmount(values.incomeMinor ?? 0, { signed: true })}
      </p>
      <p className="text-negative">
        Expenses (−): {formatAmount(-(values.expenseMinor ?? 0), { signed: true })}
      </p>
    </div>
  )
}

export function ComparisonChart({ periods, period, formatAmount, convertAmount, currency }) {
  const summary = periods
    .map(
      (item) =>
        `${item.label}: income ${formatAmount(item.incomeMinor)}, expenses ${formatAmount(item.expenseMinor)}`,
    )
    .join('; ')

  return (
    <section className="min-w-0 border border-rule bg-sheet">
      <div className="border-b border-rule px-4 py-4 sm:px-5">
        <h2 className="font-display text-lg font-semibold text-ink">
          {period === 'quarterly' ? 'Quarterly comparison' : 'Monthly comparison'}
        </h2>
        <p className="mt-1 text-xs text-ink-muted">Income (+) and expenses (−)</p>
      </div>
      <p className="sr-only" id="report-comparison-summary">
        {summary}
      </p>
      <div
        role="img"
        aria-label={`${period === 'quarterly' ? 'Quarterly' : 'Monthly'} comparison bar chart. ${summary}`}
        aria-describedby="report-comparison-summary"
        className="h-72 px-2 py-4 sm:px-4"
      >
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={periods} margin={{ top: 8, right: 4, left: 4, bottom: 0 }}>
            <CartesianGrid stroke="var(--ll-rule)" strokeDasharray="2 4" vertical={false} />
            <XAxis
              dataKey="label"
              axisLine={false}
              tickLine={false}
              tick={{ fill: 'var(--ll-ink-muted)', fontSize: 11 }}
            />
            <YAxis
              axisLine={false}
              tickLine={false}
              width={76}
              tick={{ fill: 'var(--ll-ink-muted)', fontSize: 10 }}
              tickFormatter={(value) =>
                new Intl.NumberFormat('en-US', {
                  style: 'currency',
                  currency,
                  notation: 'compact',
                  maximumFractionDigits: 1,
                }).format((convertAmount(value, 'USD') ?? 0) / 10 ** currencyDecimals(currency))
              }
            />
            <Tooltip content={<ReportTooltip formatAmount={formatAmount} />} />
            <Bar
              dataKey="incomeMinor"
              name="Income (+)"
              fill="var(--ll-positive)"
              maxBarSize={34}
            />
            <Bar
              dataKey="expenseMinor"
              name="Expenses (−)"
              fill="var(--ll-negative)"
              maxBarSize={34}
            />
          </BarChart>
        </ResponsiveContainer>
      </div>
      <details className="border-t border-rule px-4 py-3 text-xs sm:px-5">
        <summary className="min-h-8 cursor-pointer font-medium text-primary">
          View comparison values
        </summary>
        <div className="mt-2 overflow-x-auto">
          <table className="w-full min-w-80 text-left">
            <caption className="sr-only">Income and expenses per period</caption>
            <thead className="text-ink-faint">
              <tr>
                <th scope="col" className="py-2 pr-3 font-medium">
                  Period
                </th>
                <th scope="col" className="py-2 pr-3 text-right font-medium">
                  Income (+)
                </th>
                <th scope="col" className="py-2 text-right font-medium">
                  Expenses (−)
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-rule">
              {periods.map((item) => (
                <tr key={item.key}>
                  <th scope="row" className="py-2 pr-3 font-medium text-ink">
                    {item.label}
                  </th>
                  <td className="nums py-2 pr-3 text-right text-positive">
                    {formatAmount(item.incomeMinor, { signed: true })}
                  </td>
                  <td className="nums py-2 text-right text-negative">
                    {formatAmount(-item.expenseMinor, { signed: true })}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </details>
    </section>
  )
}
