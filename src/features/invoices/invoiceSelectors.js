import { format } from 'date-fns'
import { invoiceTotalMinor } from '../../utils/calculations'

export function getInvoiceStatus(invoice, today = new Date()) {
  if (invoice.status === 'paid' || invoice.status === 'draft') return invoice.status

  const todayIso = format(today, 'yyyy-MM-dd')
  if (invoice.status === 'overdue' || invoice.dueDate < todayIso) return 'overdue'
  return 'pending'
}

export function selectInvoices(invoices, filters = {}, today = new Date()) {
  const query = String(filters.q ?? '')
    .trim()
    .toLowerCase()
  const status = filters.status ?? 'all'

  return invoices
    .map((invoice) => ({
      ...invoice,
      displayStatus: getInvoiceStatus(invoice, today),
      totalMinor: invoiceTotalMinor(invoice),
    }))
    .filter((invoice) => {
      if (status !== 'all' && invoice.displayStatus !== status) return false
      if (!query) return true
      return [invoice.number, invoice.client?.name, invoice.client?.email].some((value) =>
        value?.toLowerCase().includes(query),
      )
    })
    .sort((left, right) => right.issueDate.localeCompare(left.issueDate))
}
