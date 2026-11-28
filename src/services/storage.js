// Preserve the original storage namespace so the brand change does not orphan saved browser data.
const STORAGE_PREFIX = 'ledgerlens:'
const TRANSACTION_CATEGORY_KEY = 'transactions:category-overrides'

function resolveKey(key) {
  return key.startsWith(STORAGE_PREFIX) ? key : `${STORAGE_PREFIX}${key}`
}

const IMPORTED_TRANSACTIONS_KEY = 'transactions:imports'

export function readJson(key, fallback = null) {
  if (typeof window === 'undefined') return fallback
  try {
    const raw = window.localStorage.getItem(resolveKey(key))
    if (raw === null) return fallback
    return JSON.parse(raw)
  } catch {
    return fallback
  }
}

export function writeJson(key, value) {
  if (typeof window === 'undefined') return false
  try {
    window.localStorage.setItem(resolveKey(key), JSON.stringify(value))
    return true
  } catch {
    return false
  }
}

export function removeStored(key) {
  if (typeof window === 'undefined') return false
  try {
    window.localStorage.removeItem(resolveKey(key))
    return true
  } catch {
    return false
  }
}

export function readCategoryOverrides() {
  const stored = readJson(TRANSACTION_CATEGORY_KEY, {})
  if (!stored || typeof stored !== 'object' || Array.isArray(stored)) return {}

  return Object.fromEntries(
    Object.entries(stored).filter(
      ([transactionId, categoryId]) =>
        typeof transactionId === 'string' &&
        transactionId.length > 0 &&
        typeof categoryId === 'string' &&
        categoryId.length > 0,
    ),
  )
}

export function writeCategoryOverride(transactionId, categoryId) {
  if (typeof transactionId !== 'string' || typeof categoryId !== 'string') return false
  const overrides = readCategoryOverrides()
  overrides[transactionId] = categoryId
  return writeJson(TRANSACTION_CATEGORY_KEY, overrides)
}

function isInvoiceRecord(invoice) {
  return Boolean(
    invoice &&
    typeof invoice === 'object' &&
    typeof invoice.id === 'string' &&
    typeof invoice.number === 'string' &&
    /^\d{4}-\d{2}-\d{2}$/.test(invoice.issueDate) &&
    /^\d{4}-\d{2}-\d{2}$/.test(invoice.dueDate) &&
    ['draft', 'pending', 'overdue', 'paid'].includes(invoice.status) &&
    typeof invoice.currency === 'string' &&
    /^[A-Z]{3}$/.test(invoice.currency) &&
    Number.isFinite(invoice.taxRatePercent) &&
    invoice.taxRatePercent >= 0 &&
    invoice.taxRatePercent <= 100 &&
    Number.isInteger(invoice.discountMinor) &&
    invoice.discountMinor >= 0 &&
    invoice.client &&
    typeof invoice.client.name === 'string' &&
    typeof invoice.client.email === 'string' &&
    Array.isArray(invoice.lineItems) &&
    invoice.lineItems.every(
      (item) =>
        item &&
        typeof item.id === 'string' &&
        typeof item.description === 'string' &&
        Number.isInteger(item.quantity) &&
        item.quantity > 0 &&
        Number.isInteger(item.unitPriceMinor) &&
        item.unitPriceMinor >= 0,
    ),
  )
}

export function readInvoices(seedInvoices = []) {
  const stored = readJson('invoices', null)
  if (stored === null) return seedInvoices
  if (!Array.isArray(stored) || !stored.every(isInvoiceRecord)) return seedInvoices
  return stored
}

export function writeInvoices(invoices) {
  if (!Array.isArray(invoices) || !invoices.every(isInvoiceRecord)) return false
  return writeJson('invoices', invoices)
}

function isImportedTransaction(transaction) {
  return Boolean(
    transaction &&
    typeof transaction.id === 'string' &&
    /^\d{4}-\d{2}-\d{2}$/.test(transaction.date) &&
    typeof transaction.payee === 'string' &&
    typeof transaction.description === 'string' &&
    typeof transaction.categoryId === 'string' &&
    ['income', 'expense'].includes(transaction.type) &&
    Number.isInteger(transaction.amountMinor) &&
    transaction.amountMinor >= 0 &&
    typeof transaction.currency === 'string' &&
    typeof transaction.account === 'string',
  )
}

export function readImportedTransactions() {
  const stored = readJson(IMPORTED_TRANSACTIONS_KEY, [])
  if (!Array.isArray(stored) || !stored.every(isImportedTransaction)) return []
  return stored
}

export function writeImportedTransactions(transactions) {
  if (!Array.isArray(transactions) || !transactions.every(isImportedTransaction)) return false
  return writeJson(IMPORTED_TRANSACTIONS_KEY, transactions)
}

function isBudgetRecord(budget) {
  return Boolean(
    budget &&
    typeof budget.id === 'string' &&
    typeof budget.categoryId === 'string' &&
    Number.isInteger(budget.amountMinor) &&
    budget.amountMinor > 0 &&
    budget.period === 'monthly' &&
    Number.isFinite(budget.alertThreshold) &&
    budget.alertThreshold > 0 &&
    budget.alertThreshold <= 100,
  )
}

export function readBudgets(seedBudgets = []) {
  const stored = readJson('budgets', null)
  if (stored === null) return seedBudgets
  if (!Array.isArray(stored) || !stored.every(isBudgetRecord)) return seedBudgets
  return stored
}

export function writeBudgets(budgets) {
  if (!Array.isArray(budgets) || !budgets.every(isBudgetRecord)) return false
  return writeJson('budgets', budgets)
}

export function clearCategoryOverrides() {
  return removeStored(TRANSACTION_CATEGORY_KEY)
}

export function clearAppStorage() {
  if (typeof window === 'undefined') return false
  try {
    const keys = []
    for (let index = 0; index < window.localStorage.length; index += 1) {
      const key = window.localStorage.key(index)
      if (key?.startsWith(STORAGE_PREFIX)) keys.push(key)
    }
    keys.forEach((key) => window.localStorage.removeItem(key))
    return true
  } catch {
    return false
  }
}
