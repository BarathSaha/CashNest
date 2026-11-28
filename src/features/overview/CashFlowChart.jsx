import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import { useCurrency } from '../../app/providers'
import { currencyDecimals } from '../../utils/money'

function CashFlowTooltip({ active, payload, label, formatAmount }) {
  if (!active || !payload?.length) return null

  const values = Object.fromEntries(payload.map((item) => [item.dataKey, item.value]))
  return (
    <div className="border border-rule-strong bg-sheet px-3 py-2 text-xs shadow-lift">
      <p className="font-semibold text-ink">{label}</p>
      <p className="mt-1 text-positive">
        Income: {formatAmount(values.incomeMinor ?? 0, { signed: true })}
      </p>
      <p className="text-negative">
        Expenses: {formatAmount(-(values.expenseMinor ?? 0), { signed: true })}
      </p>
    </div>
  )
}

export function CashFlowChart({ data, totals }) {
  const { currency, formatAmount, convertAmount } = useCurrency()
  const summary = `${data.length} months shown. Income ${formatAmount(totals.incomeMinor)}; expenses ${formatAmount(-totals.expenseMinor, { signed: true })}.`

  return (
    <section className="min-w-0 border border-rule bg-sheet">
      <div className="border-b border-rule px-4 py-4 sm:px-5">
        <h2 className="font-display text-lg font-semibold text-ink">Cash flow</h2>
        <p className="mt-1 text-xs leading-5 text-ink-muted">
          Income (+) and expenses (−), by month
        </p>
      </div>
      <p className="sr-only" id="cash-flow-summary">
        {summary}
      </p>
      {data.length === 0 ? (
        <p className="px-5 py-10 text-sm text-ink-muted">No cash-flow data is available yet.</p>
      ) : (
        <>
          <div
            role="img"
            aria-label={`Cash flow bar chart. ${summary}`}
            aria-describedby="cash-flow-summary"
            className="h-64 px-2 py-4 sm:h-72 sm:px-4"
          >
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={data} margin={{ top: 8, right: 4, left: 4, bottom: 0 }}>
                <CartesianGrid stroke="var(--ll-rule)" strokeDasharray="2 4" vertical={false} />
                <XAxis
                  dataKey="label"
                  axisLine={false}
                  tickLine={false}
                  tick={{ fill: 'var(--ll-ink-muted)', fontSize: 12 }}
                />
                <YAxis
                  axisLine={false}
                  tickLine={false}
                  width={56}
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
                <Tooltip
                  content={<CashFlowTooltip formatAmount={formatAmount} />}
                  cursor={{ fill: 'var(--ll-surface-2)' }}
                />
                <Bar
                  dataKey="incomeMinor"
                  name="Income (+)"
                  fill="var(--ll-positive)"
                  maxBarSize={24}
                />
                <Bar
                  dataKey="expenseMinor"
                  name="Expenses (−)"
                  fill="var(--ll-negative)"
                  maxBarSize={24}
                />
              </BarChart>
            </ResponsiveContainer>
          </div>
          <details className="border-t border-rule px-4 py-3 text-xs sm:px-5">
            <summary className="min-h-8 cursor-pointer font-medium text-primary">
              View monthly values
            </summary>
            <div className="mt-2 overflow-x-auto">
              <table className="w-full min-w-80 text-left">
                <caption className="sr-only">Cash flow values by month</caption>
                <thead className="text-ink-faint">
                  <tr>
                    <th scope="col" className="py-2 pr-3 font-medium">
                      Month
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
                  {data.map((month) => (
                    <tr key={month.key}>
                      <th scope="row" className="py-2 pr-3 font-medium text-ink">
                        {month.label}
                      </th>
                      <td className="nums py-2 pr-3 text-right text-positive">
                        {formatAmount(month.incomeMinor, { signed: true })}
                      </td>
                      <td className="nums py-2 text-right text-negative">
                        {formatAmount(-month.expenseMinor, { signed: true })}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </details>
        </>
      )}
    </section>
  )
}
