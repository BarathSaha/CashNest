import budgetsUrl from '../data/budgets.json?url'
import categoriesUrl from '../data/categories.json?url'
import invoicesUrl from '../data/invoices.json?url'
import ratesUrl from '../data/rates.json?url'
import transactionsUrl from '../data/transactions.json?url'
import {
  readCategoryOverrides,
  readBudgets,
  readImportedTransactions,
  readInvoices,
  writeBudgets,
  writeCategoryOverride,
  writeImportedTransactions,
  writeInvoices,
} from './storage'

const NETWORK_DELAY_MS = 260
const DATA_URLS = {
  budgets: budgetsUrl,
  categories: categoriesUrl,
  invoices: invoicesUrl,
  rates: ratesUrl,
  transactions: transactionsUrl,
}

let seedPromise = null
let seed = null

function wait(duration = NETWORK_DELAY_MS) {
  return new Promise((resolve) => {
    setTimeout(resolve, duration)
  })
}

async function fetchJson(url) {
  const response = await fetch(url)
  if (!response.ok) throw new Error(`Demo data request failed with status ${response.status}.`)
  return response.json()
}

async function loadSeed() {
  if (seed) return seed
  if (seedPromise) return seedPromise

  seedPromise = Promise.all([
    fetchJson(DATA_URLS.categories),
    fetchJson(DATA_URLS.transactions),
    fetchJson(DATA_URLS.invoices),
    fetchJson(DATA_URLS.budgets),
    fetchJson(DATA_URLS.rates),
  ])
    .then(([categories, transactions, invoices, budgets, rates]) => {
      if (!Array.isArray(categories) || categories.length === 0) {
        throw new Error('The demo categories could not be loaded.')
      }
      if (!Array.isArray(transactions) || transactions.length === 0) {
        throw new Error('The demo ledger could not be loaded.')
      }

      seed = {
        categories,
        transactions,
        invoices: Array.isArray(invoices) ? invoices : [],
        budgets: Array.isArray(budgets) ? budgets : [],
        rates,
        categoriesById: new Map(categories.map((category) => [category.id, category])),
      }
      return seed
    })
    .catch((error) => {
      seedPromise = null
      throw error
    })

  return seedPromise
}

function applyCategoryOverrides(rows, categoriesById) {
  const overrides = readCategoryOverrides()
  if (Object.keys(overrides).length === 0) return rows

  return rows.map((transaction) => {
    const categoryId = overrides[transaction.id]
    if (!categoryId || categoryId === transaction.categoryId) return transaction

    const category = categoriesById.get(categoryId)
    if (!category || category.type !== transaction.type) return transaction

    return { ...transaction, categoryId }
  })
}

export async function getCategories() {
  const data = await loadSeed()
  await wait()
  return data.categories
}

export async function getTransactions() {
  const data = await loadSeed()
  await wait()
  return applyCategoryOverrides(
    [...data.transactions, ...readImportedTransactions()],
    data.categoriesById,
  )
}

export async function getInvoices() {
  const data = await loadSeed()
  await wait()
  return readInvoices(data.invoices)
}

export async function createInvoice(invoiceDraft) {
  const data = await loadSeed()
  await wait(90)

  const invoices = readInvoices(data.invoices)
  const year = invoiceDraft.issueDate.slice(0, 4)
  const sequence =
    invoices.reduce((largest, invoice) => {
      const match = invoice.number.match(new RegExp(`^INV-${year}-(\\d+)$`))
      return match ? Math.max(largest, Number(match[1])) : largest
    }, 0) + 1
  const suffix = String(sequence).padStart(3, '0')
  const invoice = {
    ...invoiceDraft,
    id: `inv-${year}-${suffix}`,
    number: `INV-${year}-${suffix}`,
  }

  if (!writeInvoices([invoice, ...invoices])) {
    throw new Error('The invoice could not be saved in this browser.')
  }

  return invoice
}

export async function getBudgets() {
  const data = await loadSeed()
  await wait()
  return readBudgets(data.budgets)
}

export async function updateBudget(budgetId, amountMinor) {
  const data = await loadSeed()
  await wait(90)

  if (!Number.isInteger(amountMinor) || amountMinor <= 0) {
    throw new Error('Enter a budget amount greater than zero.')
  }

  const budgets = readBudgets(data.budgets)
  const target = budgets.find((budget) => budget.id === budgetId)
  if (!target) throw new Error('That budget no longer exists.')

  const updated = budgets.map((budget) =>
    budget.id === budgetId ? { ...budget, amountMinor } : budget,
  )
  if (!writeBudgets(updated)) throw new Error('The budget could not be saved in this browser.')
  return updated.find((budget) => budget.id === budgetId)
}

export async function importTransactions(rows) {
  const data = await loadSeed()
  await wait(90)

  if (!Array.isArray(rows) || rows.length === 0) {
    throw new Error('Choose at least one valid transaction to import.')
  }
  for (const row of rows) {
    const category = data.categoriesById.get(row.categoryId)
    if (!category || category.type !== row.type) {
      throw new Error(`Choose a valid ${row.type} category for ${row.payee}.`)
    }
    if (!/^\d{4}-\d{2}-\d{2}$/.test(row.date) || !Number.isInteger(row.amountMinor)) {
      throw new Error(`The transaction for ${row.payee} contains invalid data.`)
    }
  }

  const importId = globalThis.crypto?.randomUUID?.() ?? `${Date.now()}-${Math.random()}`
  const imported = rows.map((row, index) => ({
    ...row,
    id: `import-${importId}-${index + 1}`,
    currency: data.rates.base,
    account: row.account || 'Imported',
  }))
  const nextImports = [...readImportedTransactions(), ...imported]
  if (!writeImportedTransactions(nextImports)) {
    throw new Error('The imported transactions could not be saved in this browser.')
  }
  return imported
}

export async function getRates() {
  const data = await loadSeed()
  await wait()
  return data.rates
}

export async function updateTransactionCategory(transactionId, categoryId) {
  const data = await loadSeed()
  await wait(90)

  const transaction = data.transactions.find((row) => row.id === transactionId)
  const category = data.categoriesById.get(categoryId)

  if (!transaction) throw new Error('That transaction no longer exists.')
  if (!category) throw new Error('Choose a valid category.')
  if (category.type !== transaction.type) {
    throw new Error('The category must match the transaction type.')
  }

  if (!writeCategoryOverride(transactionId, categoryId)) {
    throw new Error('The category could not be saved in this browser.')
  }

  return { transactionId, categoryId }
}
