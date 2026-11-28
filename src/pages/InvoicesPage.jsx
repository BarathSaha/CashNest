import { useEffect, useMemo, useState } from 'react'
import { FilePlus2, FileText, Search } from 'lucide-react'
import { Link, useNavigate } from 'react-router-dom'
import { useCurrency } from '../app/providers'
import { EmptyState } from '../components/data/EmptyState'
import { ErrorState } from '../components/data/ErrorState'
import { PageHeader } from '../components/layout/PageHeader'
import { Badge } from '../components/ui/Badge'
import { Button } from '../components/ui/Button'
import { Input } from '../components/ui/Input'
import { Select } from '../components/ui/Select'
import { Skeleton } from '../components/ui/Skeleton'
import { InvoiceStatusBadge } from '../features/invoices/InvoiceStatusBadge'
import { selectInvoices } from '../features/invoices/invoiceSelectors'
import { useUrlFilters } from '../hooks/useUrlFilters'
import * as mockApi from '../services/mockApi'
import { formatDate } from '../utils/formatters'

const FILTER_DEFAULTS = { q: '', status: 'all' }

export default function InvoicesPage() {
  const { formatAmount } = useCurrency()
  const navigate = useNavigate()
  const [invoices, setInvoices] = useState([])
  const [loadStatus, setLoadStatus] = useState('loading')
  const [error, setError] = useState(null)
  const [reloadKey, setReloadKey] = useState(0)
  const { filters, setFilters, resetFilters } = useUrlFilters(FILTER_DEFAULTS)

  useEffect(() => {
    let active = true
    setLoadStatus('loading')
    setError(null)

    mockApi
      .getInvoices()
      .then((rows) => {
        if (active) {
          setInvoices(rows)
          setLoadStatus('ready')
        }
      })
      .catch((loadError) => {
        if (active) {
          setError(
            loadError instanceof Error ? loadError.message : 'The invoice register could not load.',
          )
          setLoadStatus('error')
        }
      })

    return () => {
      active = false
    }
  }, [reloadKey])

  const rows = useMemo(() => selectInvoices(invoices, filters), [invoices, filters])

  return (
    <>
      <PageHeader
        title="Invoices"
        description="A register of invoices sent, paid, and overdue."
        actions={
          <Button onClick={() => navigate('/invoices/new')}>
            <FilePlus2 aria-hidden="true" className="size-4" />
            New invoice
          </Button>
        }
      />

      {loadStatus === 'loading' ? (
        <div aria-busy="true" aria-live="polite">
          <span className="sr-only">Loading invoices</span>
          <Skeleton className="h-12 w-full max-w-xl" />
          <Skeleton className="mt-4 h-72 w-full" />
        </div>
      ) : loadStatus === 'error' ? (
        <ErrorState
          title="The invoice register could not load"
          description={error}
          action={<Button onClick={() => setReloadKey((key) => key + 1)}>Try again</Button>}
        />
      ) : invoices.length === 0 ? (
        <EmptyState
          icon={FileText}
          title="No invoices in the register"
          description="Create an invoice to start your register. New drafts are saved in this browser."
          action={
            <Button onClick={() => navigate('/invoices/new')}>
              <FilePlus2 aria-hidden="true" className="size-4" />
              Create invoice
            </Button>
          }
        />
      ) : (
        <section className="border border-rule bg-sheet">
          <div className="flex flex-col gap-3 border-b border-rule p-4 sm:flex-row sm:items-end sm:justify-between sm:px-5">
            <Input
              label="Search invoices"
              type="search"
              placeholder="Client or invoice number"
              icon={Search}
              value={filters.q}
              onChange={(event) => setFilters({ q: event.target.value })}
              className="max-w-md"
            />
            <Select
              label="Status"
              value={filters.status}
              onChange={(event) => setFilters({ status: event.target.value })}
              className="sm:w-48"
            >
              <option value="all">All statuses</option>
              <option value="draft">Draft</option>
              <option value="pending">Sent</option>
              <option value="overdue">Overdue</option>
              <option value="paid">Paid</option>
            </Select>
          </div>

          {rows.length === 0 ? (
            <EmptyState
              icon={Search}
              title="No invoices match"
              description="Try another search or clear the selected status."
              action={
                <Button variant="secondary" onClick={resetFilters}>
                  Clear filters
                </Button>
              }
              className="border-0"
            />
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full min-w-[54rem] text-left text-sm">
                <caption className="sr-only">Invoice register</caption>
                <thead className="border-b border-rule bg-surface-2 text-xs uppercase tracking-wide text-ink-muted">
                  <tr>
                    <th scope="col" className="px-4 py-3 font-semibold sm:px-5">
                      Invoice
                    </th>
                    <th scope="col" className="px-4 py-3 font-semibold">
                      Client
                    </th>
                    <th scope="col" className="px-4 py-3 font-semibold">
                      Issue date
                    </th>
                    <th scope="col" className="px-4 py-3 font-semibold">
                      Due date
                    </th>
                    <th scope="col" className="px-4 py-3 text-right font-semibold">
                      Amount
                    </th>
                    <th scope="col" className="px-4 py-3 font-semibold">
                      Status
                    </th>
                    <th scope="col" className="px-4 py-3 font-semibold">
                      <span className="sr-only">Actions</span>
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-rule">
                  {rows.map((invoice) => (
                    <tr key={invoice.id} className="hover:bg-surface-2/50">
                      <th scope="row" className="px-4 py-3 font-medium sm:px-5">
                        <Link
                          to={`/invoices/${invoice.id}`}
                          className="text-primary underline-offset-2 hover:underline"
                        >
                          {invoice.number}
                        </Link>
                      </th>
                      <td className="px-4 py-3">
                        <span className="block font-medium text-ink">{invoice.client.name}</span>
                        <span className="mt-0.5 block text-xs text-ink-muted">
                          {invoice.client.email}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-ink-muted">{formatDate(invoice.issueDate)}</td>
                      <td className="px-4 py-3 text-ink-muted">{formatDate(invoice.dueDate)}</td>
                      <td className="nums px-4 py-3 text-right font-medium text-ink">
                        {formatAmount(invoice.totalMinor, {
                          sourceCurrency: invoice.currency || 'USD',
                        })}
                      </td>
                      <td className="px-4 py-3">
                        <InvoiceStatusBadge status={invoice.displayStatus} />
                      </td>
                      <td className="px-4 py-3 text-right">
                        <Link
                          to={`/invoices/${invoice.id}`}
                          aria-label={`View invoice ${invoice.number}`}
                          className="inline-flex min-h-11 items-center rounded-[3px] px-3 font-medium text-primary hover:bg-surface-2"
                        >
                          View
                        </Link>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
          <div className="border-t border-rule px-4 py-3 text-xs text-ink-muted sm:px-5">
            <Badge variant="neutral">
              {rows.length} {rows.length === 1 ? 'invoice' : 'invoices'}
            </Badge>
          </div>
        </section>
      )}
    </>
  )
}
