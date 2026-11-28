import { format } from 'date-fns'
import { invoiceTotalMinor, summarizeTransactions } from '../../utils/calculations'
import { convertMoneyMinor, sumMoney } from '../../utils/money'

function monthKey(date) {
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`
}

function getMonthRange(today, monthCount) {
  const firstMonth = new Date(today.getFullYear(), today.getMonth() - monthCount + 1, 1)
  return Array.from({ length: monthCount }, (_, index) => {
    const date = new Date(firstMonth.getFullYear(), firstMonth.getMonth() + index, 1)
    return { key: monthKey(date), label: format(date, 'MMM') }
  })
}

function convertInvoiceTotal(invoice, amountMinor, rateTable) {
  const sourceCurrency = invoice.currency ?? 'USD'
  const baseCurrency = rateTable?.base ?? 'USD'
  return (
    convertMoneyMinor(amountMinor, sourceCurrency, baseCurrency, rateTable) ??
    (sourceCurrency === baseCurrency ? amountMinor : 0)
  )
}

export function selectOverviewMetrics(transactions, invoices, today = new Date(), rateTable) {
  const currentMonth = monthKey(today)
  const monthTransactions = transactions.filter((transaction) =>
    transaction.date.startsWith(currentMonth),
  )
  const summary = summarizeTransactions(monthTransactions)
  const outstandingInvoices = invoices.filter(
    (invoice) => invoice.status !== 'paid' && invoice.status !== 'draft',
  )
  const overdueInvoices = selectOverdueInvoices(invoices, today)

  return {
    ...summary,
    outstandingMinor: sumMoney(
      outstandingInvoices.map((invoice) =>
        convertInvoiceTotal(invoice, invoiceTotalMinor(invoice), rateTable),
      ),
    ),
    overdueMinor: sumMoney(
      overdueInvoices.map((invoice) =>
        convertInvoiceTotal(invoice, invoice.amountMinor, rateTable),
      ),
    ),
    overdueCount: overdueInvoices.length,
  }
}

export function selectCashFlowByMonth(transactions, today = new Date(), monthCount = 6) {
  const months = getMonthRange(today, monthCount)
  const totalsByMonth = new Map(
    months.map((month) => [month.key, { ...month, incomeMinor: 0, expenseMinor: 0 }]),
  )

  for (const transaction of transactions) {
    const month = totalsByMonth.get(transaction.date.slice(0, 7))
    if (!month) continue

    if (transaction.type === 'income') month.incomeMinor += Math.abs(transaction.amountMinor)
    else month.expenseMinor += Math.abs(transaction.amountMinor)
  }

  return months.map((month) => totalsByMonth.get(month.key))
}

export function selectCashFlowTotals(months) {
  return {
    incomeMinor: sumMoney(months.map((month) => month.incomeMinor)),
    expenseMinor: sumMoney(months.map((month) => month.expenseMinor)),
  }
}

export function selectExpenseBreakdown(transactions, categoriesById, today = new Date()) {
  const monthKeys = new Set(getMonthRange(today, 6).map((month) => month.key))
  const totalsByCategory = new Map()

  for (const transaction of transactions) {
    if (transaction.type !== 'expense' || !monthKeys.has(transaction.date.slice(0, 7))) continue
    totalsByCategory.set(
      transaction.categoryId,
      (totalsByCategory.get(transaction.categoryId) ?? 0) + Math.abs(transaction.amountMinor),
    )
  }

  const categories = [...totalsByCategory.entries()]
    .map(([categoryId, amountMinor]) => {
      const category = categoriesById.get(categoryId)
      return {
        categoryId,
        name: category?.name ?? 'Uncategorized',
        color: category?.color ?? '#1C4B66',
        amountMinor,
      }
    })
    .sort((left, right) => right.amountMinor - left.amountMinor)

  return {
    categories,
    totalMinor: sumMoney(categories.map((category) => category.amountMinor)),
  }
}

export function selectTopCategories(transactions, categoriesById, today = new Date(), limit = 5) {
  const currentMonth = monthKey(today)
  const totalsByCategory = new Map()

  for (const transaction of transactions) {
    if (transaction.type !== 'expense' || !transaction.date.startsWith(currentMonth)) {
      continue
    }
    totalsByCategory.set(
      transaction.categoryId,
      (totalsByCategory.get(transaction.categoryId) ?? 0) + Math.abs(transaction.amountMinor),
    )
  }

  const categories = [...totalsByCategory.entries()]
    .map(([categoryId, amountMinor]) => {
      const category = categoriesById.get(categoryId)
      return {
        categoryId,
        name: category?.name ?? 'Uncategorized',
        color: category?.color ?? '#1C4B66',
        amountMinor,
      }
    })
    .sort((left, right) => right.amountMinor - left.amountMinor)
    .slice(0, limit)

  const largest = categories[0]?.amountMinor ?? 0
  return categories.map((category) => ({
    ...category,
    sharePercent: largest ? Math.round((category.amountMinor / largest) * 100) : 0,
  }))
}

export function selectOverdueInvoices(invoices, today = new Date(), limit = Infinity) {
  const todayIso = [
    today.getFullYear(),
    String(today.getMonth() + 1).padStart(2, '0'),
    String(today.getDate()).padStart(2, '0'),
  ].join('-')

  return invoices
    .filter(
      (invoice) =>
        invoice.status !== 'paid' &&
        invoice.status !== 'draft' &&
        (invoice.status === 'overdue' || invoice.dueDate < todayIso),
    )
    .map((invoice) => ({ ...invoice, amountMinor: invoiceTotalMinor(invoice) }))
    .sort((left, right) => left.dueDate.localeCompare(right.dueDate))
    .slice(0, limit)
}
