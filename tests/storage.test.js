import { beforeEach, describe, expect, it } from 'vitest'
import {
  clearCategoryOverrides,
  readBudgets,
  readImportedTransactions,
  readInvoices,
  readCategoryOverrides,
  writeBudgets,
  writeCategoryOverride,
  writeImportedTransactions,
  writeInvoices,
} from '../src/services/storage.js'

const STORAGE_KEY = 'ledgerlens:transactions:category-overrides'
const INVOICE_KEY = 'ledgerlens:invoices'
const IMPORTS_KEY = 'ledgerlens:transactions:imports'
const BUDGETS_KEY = 'ledgerlens:budgets'
const seedInvoices = [
  {
    id: 'inv-1',
    number: 'INV-2026-001',
    issueDate: '2026-11-28',
    dueDate: '2026-12-12',
    status: 'draft',
    currency: 'USD',
    taxRatePercent: 0,
    discountMinor: 0,
    client: { name: 'Client', email: 'client@example.com' },
    lineItems: [{ id: 'line-1', description: 'Design', quantity: 1, unitPriceMinor: 1000 }],
  },
]

describe('category override storage', () => {
  beforeEach(() => {
    window.localStorage.clear()
  })

  describe('invoice storage', () => {
    beforeEach(() => {
      window.localStorage.clear()
    })

    it('uses the seed when no saved invoice list exists', () => {
      expect(readInvoices(seedInvoices)).toEqual(seedInvoices)
    })

    it('persists valid invoices and falls back to seed data for malformed storage', () => {
      expect(writeInvoices(seedInvoices)).toBe(true)
      expect(readInvoices([])).toEqual(seedInvoices)

      window.localStorage.setItem(INVOICE_KEY, JSON.stringify([{ id: 'broken' }]))
      expect(readInvoices(seedInvoices)).toEqual(seedInvoices)

      window.localStorage.setItem(
        INVOICE_KEY,
        JSON.stringify([{ ...seedInvoices[0], taxRatePercent: '8.5' }]),
      )
      expect(readInvoices(seedInvoices)).toEqual(seedInvoices)

      window.localStorage.setItem(INVOICE_KEY, 'not-json')
      expect(readInvoices(seedInvoices)).toEqual(seedInvoices)
    })
  })

  it('persists valid imported ledger rows and ignores corrupt import storage', () => {
    const rows = [
      {
        id: 'import-1',
        date: '2026-11-02',
        payee: 'Studio',
        description: 'Invoice payment',
        categoryId: 'services',
        type: 'income',
        amountMinor: 12500,
        currency: 'USD',
        account: 'Imported',
      },
    ]
    expect(writeImportedTransactions(rows)).toBe(true)
    expect(readImportedTransactions()).toEqual(rows)

    window.localStorage.setItem(IMPORTS_KEY, JSON.stringify([{ ...rows[0], amountMinor: -1 }]))
    expect(readImportedTransactions()).toEqual([])
  })

  it('falls back to seed budgets when saved data is malformed', () => {
    const seed = [
      {
        id: 'budget-1',
        categoryId: 'food',
        amountMinor: 10000,
        period: 'monthly',
        alertThreshold: 80,
      },
    ]
    expect(readBudgets(seed)).toEqual(seed)
    expect(writeBudgets(seed)).toBe(true)
    window.localStorage.setItem(BUDGETS_KEY, JSON.stringify([{ ...seed[0], amountMinor: 0 }]))
    expect(readBudgets(seed)).toEqual(seed)
  })

  it('persists and reads valid overrides', () => {
    expect(writeCategoryOverride('txn-1', 'travel')).toBe(true)
    expect(readCategoryOverrides()).toEqual({ 'txn-1': 'travel' })
  })

  it('drops malformed stored values', () => {
    window.localStorage.setItem(STORAGE_KEY, 'not-json')
    expect(readCategoryOverrides()).toEqual({})

    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(['txn-1']))
    expect(readCategoryOverrides()).toEqual({})

    window.localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify({ 'txn-1': 'travel', 'txn-2': null, '': 'software' }),
    )
    expect(readCategoryOverrides()).toEqual({ 'txn-1': 'travel' })
  })

  it('clears overrides', () => {
    writeCategoryOverride('txn-1', 'travel')
    expect(clearCategoryOverrides()).toBe(true)
    expect(readCategoryOverrides()).toEqual({})
  })
})
