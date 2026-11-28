import { describe, expect, it } from 'vitest'
import { getInvoiceStatus, selectInvoices } from '../src/features/invoices/invoiceSelectors.js'

const today = new Date(2026, 10, 28)
const invoices = [
  {
    id: 'sent-past-due',
    number: 'INV-2026-001',
    status: 'pending',
    issueDate: '2026-10-01',
    dueDate: '2026-10-15',
    client: { name: 'Northwind Studio', email: 'billing@northwind.studio' },
    lineItems: [{ quantity: 1, unitPriceMinor: 10000 }],
  },
  {
    id: 'paid',
    number: 'INV-2026-002',
    status: 'paid',
    issueDate: '2026-11-01',
    dueDate: '2026-11-15',
    client: { name: 'Cedar & Co', email: 'ap@cedar.example' },
    lineItems: [{ quantity: 1, unitPriceMinor: 25000 }],
  },
  {
    id: 'draft',
    number: 'INV-2026-003',
    status: 'draft',
    issueDate: '2026-11-20',
    dueDate: '2026-12-04',
    client: { name: 'Juniper Works', email: 'hello@juniper.example' },
    lineItems: [{ quantity: 2, unitPriceMinor: 12000 }],
  },
]

describe('invoice selectors', () => {
  it('marks sent invoices overdue by due date but keeps paid and draft statuses', () => {
    expect(getInvoiceStatus(invoices[0], today)).toBe('overdue')
    expect(getInvoiceStatus(invoices[1], today)).toBe('paid')
    expect(getInvoiceStatus(invoices[2], today)).toBe('draft')
  })

  it('searches by client or invoice number, filters status, and sorts newest first', () => {
    expect(
      selectInvoices(invoices, { q: 'cedar', status: 'paid' }, today).map((row) => row.id),
    ).toEqual(['paid'])
    expect(selectInvoices(invoices, { status: 'overdue' }, today).map((row) => row.id)).toEqual([
      'sent-past-due',
    ])
    expect(selectInvoices(invoices, {}).map((row) => row.id)).toEqual([
      'draft',
      'paid',
      'sent-past-due',
    ])
    expect(selectInvoices(invoices, { q: 'INV-2026-003' }, today)[0].totalMinor).toBe(24000)
  })
})
