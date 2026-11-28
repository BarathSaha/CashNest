import { describe, expect, it } from 'vitest'
import { selectBudgetProgress, summarizeBudgetAlerts } from '../src/features/budgets/selectors.js'
import { selectReportData } from '../src/features/reports/reportSelectors.js'
import { exportReportCsv, exportTransactionsCsv, parseTransactionsCsv } from '../src/utils/csv.js'
import { createBudgetAmountSchema } from '../src/features/budgets/budgetSchema.js'

const categories = [
  { id: 'food', name: 'Food', type: 'expense', color: '#123456' },
  { id: 'services', name: 'Services', type: 'income', color: '#654321' },
]
const categoryById = new Map(categories.map((category) => [category.id, category]))
const rates = { base: 'USD', rates: { USD: 1, EUR: 0.92 } }

describe('CSV transactions', () => {
  it('validates required headers and returns errors for malformed rows', () => {
    const missing = parseTransactionsCsv('date,payee\n2026-11-02,Shop', categories, rates)
    expect(missing.errors[0].row).toBeNull()
    expect(missing.errors[0].message).toContain('amount')

    const result = parseTransactionsCsv(
      'date,payee,amount,type,category,currency\n2026-11-02,Shop,12.50,expense,Food,EUR\n2026-02-30,Wrong,5,income,Food,USD',
      categories,
      rates,
    )
    expect(result.rows).toHaveLength(1)
    expect(result.rows[0]).toMatchObject({
      date: '2026-11-02',
      payee: 'Shop',
      categoryId: 'food',
      amountMinor: 1359,
      currency: 'USD',
    })
    expect(result.errors).toHaveLength(1)
    expect(result.errors[0].row).toBe(3)
    expect(result.errors[0].message).toContain('real date')
    expect(result.errors[0].message).toContain('Category type')
  })

  it('exports selected transactions with escaped values and their original currency', () => {
    const csv = exportTransactionsCsv(
      [
        {
          date: '2026-11-02',
          payee: 'Shop, Inc.',
          description: 'Lunch',
          amountMinor: 1250,
          type: 'expense',
          categoryId: 'food',
          account: 'Card',
          currency: 'USD',
        },
      ],
      categoryById,
    )
    expect(csv).toContain('"Shop, Inc."')
    expect(csv).toContain('12.50')
    expect(csv).toContain('Food')
    expect(csv).toContain('USD')
  })
})

describe('budget progress', () => {
  const budgets = [
    {
      id: 'food-budget',
      categoryId: 'food',
      amountMinor: 10000,
      period: 'monthly',
      alertThreshold: 80,
    },
    {
      id: 'services-budget',
      categoryId: 'services',
      amountMinor: 5000,
      period: 'monthly',
      alertThreshold: 80,
    },
  ]

  it('classifies exact threshold and limit values and counts alerts', () => {
    const transactions = [
      { date: '2026-11-01', type: 'expense', categoryId: 'food', amountMinor: 8000 },
      { date: '2026-11-03', type: 'expense', categoryId: 'services', amountMinor: 5500 },
      { date: '2026-10-30', type: 'expense', categoryId: 'food', amountMinor: 4000 },
      { date: '2026-11-04', type: 'income', categoryId: 'services', amountMinor: 2000 },
    ]
    const selected = selectBudgetProgress(
      budgets,
      transactions,
      categoryById,
      new Date(2026, 10, 15),
    )

    expect(selected.map((item) => item.alertLevel)).toEqual(['limit', 'warning'])
    expect(selected[0].overByMinor).toBe(500)
    expect(summarizeBudgetAlerts(selected)).toEqual({ approaching: 1, reached: 1, count: 2 })
  })

  it('validates display-currency budget input into integer minor units', () => {
    const schema = createBudgetAmountSchema('JPY')
    expect(schema.parse({ amount: '1250' })).toEqual({ amount: 1250 })
    expect(schema.safeParse({ amount: '0' }).success).toBe(false)
  })
})

describe('report selectors and export', () => {
  const transactions = [
    { date: '2026-11-05', type: 'income', categoryId: 'services', amountMinor: 10000 },
    { date: '2026-11-06', type: 'expense', categoryId: 'food', amountMinor: 2500 },
    { date: '2026-08-03', type: 'expense', categoryId: 'food', amountMinor: 5000 },
    { date: '2025-11-03', type: 'expense', categoryId: 'food', amountMinor: 9000 },
  ]

  it('aggregates six recent months without including older transactions', () => {
    const report = selectReportData(transactions, categoryById, 'monthly', new Date(2026, 10, 15))
    expect(report.periods).toHaveLength(6)
    expect(report.totalIncomeMinor).toBe(10000)
    expect(report.totalExpenseMinor).toBe(7500)
    expect(report.netMinor).toBe(2500)
    expect(report.categories).toEqual([
      { categoryId: 'food', name: 'Food', color: '#123456', amountMinor: 7500 },
    ])
    expect(exportReportCsv(report)).toContain('Nov 2026')
  })

  it('returns the last four quarters when quarterly mode is selected', () => {
    const report = selectReportData(transactions, categoryById, 'quarterly', new Date(2026, 10, 15))
    expect(report.periods).toHaveLength(4)
    expect(report.periods.map((item) => item.label)).toEqual([
      'Q1 2026',
      'Q2 2026',
      'Q3 2026',
      'Q4 2026',
    ])
    expect(report.totalExpenseMinor).toBe(7500)
  })
})
