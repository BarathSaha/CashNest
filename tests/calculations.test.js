import { describe, expect, it } from 'vitest'
import {
  calculateInvoiceTotals,
  filterTransactions,
  invoiceTotalMinor,
  signedAmountMinor,
  sortTransactions,
  sumSignedAmounts,
  summarizeTransactions,
} from '../src/utils/calculations.js'

const categories = new Map([
  ['travel', { id: 'travel', name: 'Travel', type: 'expense' }],
  ['software', { id: 'software', name: 'Software', type: 'expense' }],
  ['client-work', { id: 'client-work', name: 'Client Work', type: 'income' }],
])

const transactions = [
  {
    id: 'txn-1',
    date: '2026-01-10',
    payee: 'Delta Air Lines',
    description: 'Client visit flight',
    categoryId: 'travel',
    type: 'expense',
    amountMinor: 42500,
    currency: 'USD',
    account: 'Operating',
  },
  {
    id: 'txn-2',
    date: '2026-01-02',
    payee: 'Figma',
    description: 'Monthly subscription',
    categoryId: 'software',
    type: 'expense',
    amountMinor: 1800,
    currency: 'USD',
    account: 'Credit Card',
  },
  {
    id: 'txn-3',
    date: '2025-12-28',
    payee: 'Northwind Studio',
    description: 'Website redesign invoice',
    categoryId: 'client-work',
    type: 'income',
    amountMinor: 320000,
    currency: 'USD',
    account: 'Operating',
  },
]

describe('signedAmountMinor', () => {
  it('makes expenses negative and income positive', () => {
    expect(signedAmountMinor(transactions[0])).toBe(-42500)
    expect(signedAmountMinor(transactions[2])).toBe(320000)
  })

  it('handles missing amounts safely', () => {
    expect(signedAmountMinor(null)).toBe(0)
    expect(signedAmountMinor({ type: 'expense' })).toBe(0)
  })
})

describe('sumSignedAmounts', () => {
  it('adds income and expenses without floating point drift', () => {
    expect(sumSignedAmounts(transactions)).toBe(275700)
  })
})

describe('summarizeTransactions', () => {
  it('reports income, expense, and net totals', () => {
    expect(summarizeTransactions(transactions)).toEqual({
      count: 3,
      incomeMinor: 320000,
      expenseMinor: 44300,
      netMinor: 275700,
    })
  })
})

describe('invoiceTotalMinor', () => {
  it('calculates line items, tax, and discount in minor units', () => {
    expect(
      invoiceTotalMinor({
        lineItems: [
          { unitPriceMinor: 1250, quantity: 2 },
          { unitPriceMinor: 500, quantity: 1 },
        ],
        taxRatePercent: 10,
        discountMinor: 100,
      }),
    ).toBe(3200)
  })

  it('returns per-line, subtotal, tax, discount, and total amounts', () => {
    expect(
      calculateInvoiceTotals({
        lineItems: [
          { id: 'one', quantity: 2, unitPriceMinor: 1250 },
          { id: 'two', quantity: 1, unitPriceMinor: 500 },
        ],
        taxRatePercent: 10,
        discountMinor: 100,
      }),
    ).toEqual({
      lineItems: [
        { id: 'one', quantity: 2, unitPriceMinor: 1250, lineTotalMinor: 2500 },
        { id: 'two', quantity: 1, unitPriceMinor: 500, lineTotalMinor: 500 },
      ],
      subtotalMinor: 3000,
      taxMinor: 300,
      discountMinor: 100,
      totalMinor: 3200,
    })
  })

  it('returns zero for invalid or over-discounted invoices', () => {
    expect(invoiceTotalMinor(null)).toBe(0)
    expect(
      invoiceTotalMinor({
        lineItems: [{ unitPriceMinor: 1000, quantity: 1 }],
        discountMinor: 2000,
      }),
    ).toBe(0)
  })

  it('clamps a negative discount to zero and rounds tax to a minor unit', () => {
    expect(
      calculateInvoiceTotals({
        lineItems: [{ quantity: 1, unitPriceMinor: 1 }],
        taxRatePercent: 50,
        discountMinor: -100,
      }),
    ).toMatchObject({ taxMinor: 1, discountMinor: 0, totalMinor: 2 })
  })
})

describe('filterTransactions', () => {
  it('matches search text across payee, description, account, and category', () => {
    expect(filterTransactions(transactions, { q: 'flight' }, categories)).toHaveLength(1)
    expect(filterTransactions(transactions, { q: 'credit card' }, categories)).toHaveLength(1)
    expect(filterTransactions(transactions, { q: 'client work' }, categories)).toHaveLength(1)
  })

  it('combines type, category, and inclusive date filters', () => {
    expect(filterTransactions(transactions, { type: 'expense' }, categories)).toHaveLength(2)
    expect(filterTransactions(transactions, { category: 'software' }, categories)).toHaveLength(1)
    expect(
      filterTransactions(
        transactions,
        { from: '2026-01-02', to: '2026-01-10', type: 'expense' },
        categories,
      ),
    ).toHaveLength(2)
  })

  it('returns no rows when a date is outside the range', () => {
    expect(filterTransactions(transactions, { from: '2026-02-01' }, categories)).toHaveLength(0)
  })
})

describe('sortTransactions', () => {
  it('sorts by date in both directions', () => {
    expect(sortTransactions(transactions, 'date', 'desc', categories).map((row) => row.id)).toEqual(
      ['txn-1', 'txn-2', 'txn-3'],
    )
    expect(sortTransactions(transactions, 'date', 'asc', categories).map((row) => row.id)).toEqual([
      'txn-3',
      'txn-2',
      'txn-1',
    ])
  })

  it('sorts amounts by their signed value', () => {
    expect(
      sortTransactions(transactions, 'amount', 'asc', categories).map((row) => row.id),
    ).toEqual(['txn-1', 'txn-2', 'txn-3'])
  })

  it('sorts by category name', () => {
    expect(
      sortTransactions(transactions, 'category', 'asc', categories).map((row) => row.id),
    ).toEqual(['txn-3', 'txn-2', 'txn-1'])
  })
})
