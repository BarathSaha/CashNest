import { formatDate } from '../../utils/formatters'
import { formatMoney } from '../../utils/money'

export function InvoicePreview({ invoice, totals }) {
  const currency = invoice.currency ?? 'USD'

  return (
    <article
      aria-label="Invoice preview"
      className="invoice-print-document border border-rule bg-sheet p-5 sm:p-8"
    >
      <header className="flex flex-col justify-between gap-6 border-b-2 border-ink pb-6 sm:flex-row sm:items-start">
        <div>
          <p className="font-display text-xl font-bold tracking-tight text-primary">LedgerLens</p>
          <p className="mt-1 text-xs text-ink-muted">Freelance finance workspace</p>
        </div>
        <div className="sm:text-right">
          <h2 className="font-display text-3xl font-semibold uppercase tracking-wide text-ink">
            Invoice
          </h2>
          <p className="nums mt-1 text-sm font-medium text-ink-muted">
            {invoice.number || 'Number assigned when saved'}
          </p>
        </div>
      </header>

      <div className="grid gap-5 py-6 sm:grid-cols-2">
        <section>
          <h3 className="text-xs font-semibold uppercase tracking-wide text-ink-faint">Bill to</h3>
          <p className="mt-2 text-sm font-semibold text-ink">
            {invoice.client?.name || 'Client name'}
          </p>
          {invoice.client?.email ? (
            <p className="mt-1 break-all text-sm text-ink-muted">{invoice.client.email}</p>
          ) : null}
        </section>
        <dl className="grid grid-cols-2 gap-x-3 gap-y-2 text-sm sm:justify-self-end">
          <dt className="text-ink-muted">Issue date</dt>
          <dd className="text-right font-medium text-ink">{formatDate(invoice.issueDate)}</dd>
          <dt className="text-ink-muted">Due date</dt>
          <dd className="text-right font-medium text-ink">{formatDate(invoice.dueDate)}</dd>
        </dl>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full min-w-[32rem] text-left text-sm">
          <caption className="sr-only">Invoice line items</caption>
          <thead className="border-y border-rule bg-surface-2 text-xs uppercase tracking-wide text-ink-muted">
            <tr>
              <th scope="col" className="px-3 py-3 font-semibold">
                Description
              </th>
              <th scope="col" className="px-3 py-3 text-right font-semibold">
                Qty
              </th>
              <th scope="col" className="px-3 py-3 text-right font-semibold">
                Unit price
              </th>
              <th scope="col" className="px-3 py-3 text-right font-semibold">
                Amount
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-rule">
            {totals.lineItems.map((item) => (
              <tr key={item.id}>
                <th scope="row" className="px-3 py-3 text-left font-medium text-ink">
                  {item.description || 'Service or product'}
                </th>
                <td className="nums px-3 py-3 text-right text-ink">{item.quantity}</td>
                <td className="nums px-3 py-3 text-right text-ink">
                  {formatMoney(item.unitPriceMinor, { currency })}
                </td>
                <td className="nums px-3 py-3 text-right font-medium text-ink">
                  {formatMoney(item.lineTotalMinor, { currency })}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="ml-auto mt-5 w-full max-w-sm">
        <dl className="space-y-2 text-sm">
          <div className="flex justify-between gap-4">
            <dt className="text-ink-muted">Subtotal</dt>
            <dd className="nums text-ink">{formatMoney(totals.subtotalMinor, { currency })}</dd>
          </div>
          <div className="flex justify-between gap-4">
            <dt className="text-ink-muted">Tax ({invoice.taxRatePercent ?? 0}%)</dt>
            <dd className="nums text-ink">{formatMoney(totals.taxMinor, { currency })}</dd>
          </div>
          <div className="flex justify-between gap-4">
            <dt className="text-ink-muted">Discount</dt>
            <dd className="nums text-ink">−{formatMoney(totals.discountMinor, { currency })}</dd>
          </div>
          <div className="rule-double flex justify-between gap-4 pt-3 text-base font-semibold">
            <dt className="text-ink">Total due</dt>
            <dd className="nums text-ink">{formatMoney(totals.totalMinor, { currency })}</dd>
          </div>
        </dl>
      </div>

      {invoice.notes ? (
        <section className="mt-8 border-t border-rule pt-4">
          <h3 className="text-xs font-semibold uppercase tracking-wide text-ink-faint">Notes</h3>
          <p className="mt-2 whitespace-pre-wrap text-sm leading-6 text-ink-muted">
            {invoice.notes}
          </p>
        </section>
      ) : null}
    </article>
  )
}
