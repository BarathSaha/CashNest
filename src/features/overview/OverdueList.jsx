import { AlertTriangle } from 'lucide-react'
import { Badge } from '../../components/ui/Badge'
import { useCurrency } from '../../app/providers'
import { formatDate } from '../../utils/formatters'

export function OverdueList({ invoices }) {
  const { formatAmount } = useCurrency()
  return (
    <section className="min-w-0 border border-rule bg-sheet">
      <div className="flex items-start justify-between gap-3 border-b border-rule px-4 py-4 sm:px-5">
        <div>
          <h2 className="font-display text-lg font-semibold text-ink">Overdue invoices</h2>
          <p className="mt-1 text-xs text-ink-muted">Unpaid invoices past their due date</p>
        </div>
        {invoices.length > 0 ? (
          <Badge variant="negative" icon={AlertTriangle}>
            {invoices.length} shown
          </Badge>
        ) : null}
      </div>
      {invoices.length === 0 ? (
        <p className="px-5 py-10 text-sm text-ink-muted">
          No overdue invoices. You’re all caught up.
        </p>
      ) : (
        <ul className="divide-y divide-rule">
          {invoices.map((invoice) => (
            <li key={invoice.id} className="px-4 py-3 sm:px-5">
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <p className="truncate text-sm font-medium text-ink">
                    {invoice.client?.name ?? 'Unknown client'}
                  </p>
                  <p className="mt-1 text-xs text-ink-muted">
                    {invoice.number} · Due {formatDate(invoice.dueDate)}
                  </p>
                </div>
                <p className="nums shrink-0 text-sm font-semibold text-negative">
                  {formatAmount(invoice.amountMinor, { sourceCurrency: invoice.currency || 'USD' })}
                </p>
              </div>
            </li>
          ))}
        </ul>
      )}
    </section>
  )
}
