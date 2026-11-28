import { describe, expect, it } from 'vitest'
import {
  selectCashFlowByMonth,
  selectExpenseBreakdown,
  selectOverdueInvoices,
  selectOverviewMetrics,
  selectTopCategories,
} from '../src/features/overview/selectors.js'

const today = new Date(2026, 10, 28)
const categories = new Map([
  ['rent', { id: 'rent', name: 'Rent', type: 'expense', color: '#a6382c' }],
  ['software', { id: 'software', name: 'Software', type: 'expense', color: '#1c4b66' }],
])

const transactions = [
  { date: '2026-11-28', categoryId: 'rent', type: 'expense', amountMinor: 2000 },
  { date: '2026-11-02', categoryId: 'rent', type: 'expense', amountMinor: 1000 },
  { date: '2026-11-03', categoryId: 'software', type: 'expense', amountMinor: 2500 },
  { date: '2026-11-04', categoryId: 'rent', type: 'income', amountMinor: 10000 },
  { date: '2026-10-12', categoryId: 'software', type: 'expense', amountMinor: 500 },
  { date: '2026-04-30', categoryId: 'rent', type: 'expense', amountMinor: 9000 },
]

const invoices = [
  {
    id: 'overdue',
    number: 'INV-1',
    status: 'overdue',
    dueDate: '2026-10-01',
    currency: 'USD',
    lineItems: [{ unitPriceMinor: 5000, quantity: 2 }],
    taxRatePercent: 10,
    discountMinor: 1000,
  },
  {
    id: 'past-due-pending',
    number: 'INV-2',
    status: 'pending',
    dueDate: '2026-11-01',
    lineItems: [{ unitPriceMinor: 1500, quantity: 1 }],
  },
  {
    id: 'not-due',
    status: 'pending',
    dueDate: '2026-12-01',
    lineItems: [{ unitPriceMinor: 3000, quantity: 1 }],
  },
  {
    id: 'draft',
    status: 'draft',
    dueDate: '2026-01-01',
    lineItems: [{ unitPriceMinor: 5000, quantity: 1 }],
  },
  {
    id: 'paid',
    status: 'paid',
    dueDate: '2026-01-01',
    lineItems: [{ unitPriceMinor: 5000, quantity: 1 }],
  },
]

describe('overview selectors', () => {
  it('summarizes current-month totals and overdue receivables', () => {
    expect(selectOverviewMetrics(transactions, invoices, today)).toMatchObject({
      count: 4,
      incomeMinor: 10000,
      expenseMinor: 5500,
      netMinor: 4500,
      outstandingMinor: 14500,
      overdueMinor: 11500,
      overdueCount: 2,
    })
  })

  it('converts mixed-currency receivables to the rate-table base before summing', () => {
    const mixedCurrencyInvoices = [
      {
        id: 'eur-overdue',
        status: 'overdue',
        dueDate: '2026-10-01',
        currency: 'EUR',
        lineItems: [{ unitPriceMinor: 9200, quantity: 1 }],
      },
    ]

    expect(
      selectOverviewMetrics([], mixedCurrencyInvoices, today, {
        base: 'USD',
        rates: { USD: 1, EUR: 0.92 },
      }).overdueMinor,
    ).toBe(10000)
  })

  it('creates a six-month cash-flow series, including zero-value months', () => {
    const result = selectCashFlowByMonth(transactions, today)
    expect(result).toHaveLength(6)
    expect(result.map(({ key }) => key)).toEqual([
      '2026-06',
      '2026-07',
      '2026-08',
      '2026-09',
      '2026-10',
      '2026-11',
    ])
    expect(result.at(-1)).toMatchObject({ incomeMinor: 10000, expenseMinor: 5500 })
    expect(result[0]).toMatchObject({ incomeMinor: 0, expenseMinor: 0 })
  })

  it('returns expense mix for the recent six months and ranks this month separately', () => {
    expect(selectExpenseBreakdown(transactions, categories, today)).toMatchObject({
      totalMinor: 6000,
      categories: [
        expect.objectContaining({ categoryId: 'rent', amountMinor: 3000 }),
        expect.objectContaining({ categoryId: 'software', amountMinor: 3000 }),
      ],
    })
    expect(selectTopCategories(transactions, categories, today, 1)).toEqual([
      expect.objectContaining({
        categoryId: 'rent',
        amountMinor: 3000,
        sharePercent: 100,
      }),
    ])
  })

  it('detects past-due unpaid invoices and excludes drafts and paid invoices', () => {
    expect(selectOverdueInvoices(invoices, today).map((invoice) => invoice.id)).toEqual([
      'overdue',
      'past-due-pending',
    ])
    expect(selectOverdueInvoices(invoices, today, 1)).toHaveLength(1)
  })
})
