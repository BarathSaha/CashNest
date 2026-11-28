import { applyPercentage, multiplyMoney, sumMoney } from './money'

export function signedAmountMinor(transaction) {
  if (!transaction || !Number.isFinite(transaction.amountMinor)) return 0
  const amount = Math.abs(transaction.amountMinor)
  return transaction.type === 'expense' ? -amount : amount
}

export function sumSignedAmounts(transactions = []) {
  if (!Array.isArray(transactions)) return 0
  return sumMoney(transactions.map(signedAmountMinor))
}

export function summarizeTransactions(transactions = []) {
  const summary = {
    count: transactions.length,
    incomeMinor: 0,
    expenseMinor: 0,
    netMinor: 0,
  }

  for (const transaction of transactions) {
    const amount = Math.abs(transaction.amountMinor)
    if (transaction.type === 'income') summary.incomeMinor += amount
    else summary.expenseMinor += amount
  }

  summary.netMinor = summary.incomeMinor - summary.expenseMinor
  return summary
}

export function calculateInvoiceTotals({
  lineItems = [],
  taxRatePercent = 0,
  discountMinor = 0,
} = {}) {
  const calculatedLineItems = lineItems.map((item) => ({
    ...item,
    lineTotalMinor: multiplyMoney(
      item.unitPriceMinor,
      Number.isFinite(item.quantity) ? item.quantity : 0,
    ),
  }))
  const subtotalMinor = sumMoney(calculatedLineItems.map((item) => item.lineTotalMinor))
  const tax = applyPercentage(subtotalMinor, Number.isFinite(taxRatePercent) ? taxRatePercent : 0)
  const discount = Number.isFinite(discountMinor) ? Math.max(0, Math.trunc(discountMinor)) : 0
  const totalMinor = Math.max(0, subtotalMinor + tax - discount)

  return {
    lineItems: calculatedLineItems,
    subtotalMinor,
    taxMinor: tax,
    discountMinor: discount,
    totalMinor,
  }
}

export function invoiceTotalMinor(invoice) {
  if (!invoice || !Array.isArray(invoice.lineItems)) return 0
  return calculateInvoiceTotals(invoice).totalMinor
}

export function filterTransactions(transactions = [], filters = {}, categoriesById = new Map()) {
  const query = String(filters.q ?? '')
    .trim()
    .toLowerCase()
  const categoryId = filters.category ?? ''
  const type = filters.type ?? ''
  const from = filters.from ?? ''
  const to = filters.to ?? ''

  return transactions.filter((transaction) => {
    if (type && transaction.type !== type) return false
    if (categoryId && transaction.categoryId !== categoryId) return false
    if (from && transaction.date < from) return false
    if (to && transaction.date > to) return false

    if (!query) return true

    const category = categoriesById.get(transaction.categoryId)
    const haystack = [
      transaction.payee,
      transaction.description,
      transaction.account,
      category?.name,
    ]
      .filter(Boolean)
      .join(' ')
      .toLowerCase()

    return haystack.includes(query)
  })
}

export function sortTransactions(
  transactions = [],
  sortKey = 'date',
  direction = 'desc',
  categoriesById = new Map(),
) {
  const multiplier = direction === 'asc' ? 1 : -1
  const rows = transactions.map((transaction, index) => ({ transaction, index }))

  rows.sort((left, right) => {
    const a = left.transaction
    const b = right.transaction
    let comparison

    if (sortKey === 'payee') comparison = a.payee.localeCompare(b.payee)
    else if (sortKey === 'category') {
      comparison = (categoriesById.get(a.categoryId)?.name ?? '').localeCompare(
        categoriesById.get(b.categoryId)?.name ?? '',
      )
    } else if (sortKey === 'type') comparison = a.type.localeCompare(b.type)
    else if (sortKey === 'amount') comparison = signedAmountMinor(a) - signedAmountMinor(b)
    else if (sortKey === 'account') comparison = a.account.localeCompare(b.account)
    else comparison = a.date.localeCompare(b.date)

    if (comparison === 0) comparison = a.id.localeCompare(b.id)
    return comparison * multiplier || left.index - right.index
  })

  return rows.map((row) => row.transaction)
}
