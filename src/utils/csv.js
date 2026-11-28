import Papa from 'papaparse'
import { convertMoneyMinor, currencyDecimals, parseMoneyInput } from './money'

const REQUIRED_HEADERS = ['date', 'payee', 'amount', 'type', 'category']
const EXPORT_HEADERS = [
  'date',
  'payee',
  'description',
  'amount',
  'type',
  'category',
  'account',
  'currency',
]

function normalizeHeader(header) {
  const normalized = String(header)
    .trim()
    .toLowerCase()
    .replace(/[\s_-]+/g, '')
  return normalized === 'categoryid' ? 'category' : normalized
}

function isIsoDate(value) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false
  const date = new Date(`${value}T00:00:00.000Z`)
  return Number.isFinite(date.getTime()) && date.toISOString().slice(0, 10) === value
}

function resolveCategory(value, categories) {
  const normalized = value.trim().toLowerCase()
  return categories.find(
    (category) =>
      category.id.toLowerCase() === normalized || category.name.toLowerCase() === normalized,
  )
}

export function parseTransactionsCsv(text, categories, rateTable) {
  const parsed = Papa.parse(text, {
    header: true,
    skipEmptyLines: 'greedy',
    transformHeader: normalizeHeader,
  })
  const headers = parsed.meta.fields ?? []
  const missingHeaders = REQUIRED_HEADERS.filter((header) => !headers.includes(header))
  const errors = []

  if (missingHeaders.length > 0) {
    return {
      headers,
      rows: [],
      errors: [
        {
          row: null,
          message: `Missing required columns: ${missingHeaders.join(', ')}.`,
        },
      ],
    }
  }

  const parseErrorsByRow = new Map()
  for (const parseError of parsed.errors) {
    if (Number.isInteger(parseError.row)) {
      const rowErrors = parseErrorsByRow.get(parseError.row) ?? []
      rowErrors.push(parseError.message)
      parseErrorsByRow.set(parseError.row, rowErrors)
    } else {
      errors.push({ row: null, message: parseError.message })
    }
  }

  const rows = []
  parsed.data.forEach((source, index) => {
    const rowNumber = index + 2
    const rowErrors = [...(parseErrorsByRow.get(index) ?? [])]
    const date = String(source.date ?? '').trim()
    const payee = String(source.payee ?? '').trim()
    const type = String(source.type ?? '')
      .trim()
      .toLowerCase()
    const category = resolveCategory(String(source.category ?? ''), categories)
    const currency = String(source.currency ?? rateTable?.base ?? '')
      .trim()
      .toUpperCase()
    const decimals = currencyDecimals(currency)
    const parsedAmount = parseMoneyInput(String(source.amount ?? ''), decimals)

    if (!isIsoDate(date)) rowErrors.push('Date must be a real date in YYYY-MM-DD format.')
    if (!payee) rowErrors.push('Payee is required.')
    if (type !== 'income' && type !== 'expense') rowErrors.push('Type must be income or expense.')
    if (!category) rowErrors.push('Category must match a known category name or ID.')
    else if (category.type !== type) rowErrors.push('Category type must match transaction type.')
    if (parsedAmount === null || parsedAmount === 0) {
      rowErrors.push('Amount must be a valid non-zero value.')
    }

    const baseAmount =
      parsedAmount === null || !rateTable
        ? null
        : convertMoneyMinor(Math.abs(parsedAmount), currency, rateTable.base, rateTable)
    if (baseAmount === null)
      rowErrors.push(`No static conversion rate is available for ${currency}.`)

    if (rowErrors.length > 0) {
      errors.push({ row: rowNumber, message: rowErrors.join(' ') })
      return
    }

    rows.push({
      date,
      payee,
      description: String(source.description ?? '').trim(),
      categoryId: category.id,
      type,
      amountMinor: baseAmount,
      currency: rateTable.base,
      account: String(source.account ?? '').trim() || 'Imported',
    })
  })

  for (const [rowIndex, parseErrors] of parseErrorsByRow) {
    if (rowIndex >= parsed.data.length) {
      errors.push({ row: rowIndex + 2, message: parseErrors.join(' ') })
    }
  }

  return { headers, rows, errors }
}

function minorToDecimalString(amountMinor, currency) {
  const decimals = currencyDecimals(currency)
  const factor = 10 ** decimals
  const amount = Math.abs(Math.trunc(amountMinor))
  const whole = Math.floor(amount / factor)
  if (decimals === 0) return `${amountMinor < 0 ? '-' : ''}${whole}`
  const fraction = String(amount % factor).padStart(decimals, '0')
  return `${amountMinor < 0 ? '-' : ''}${whole}.${fraction}`
}

export function exportTransactionsCsv(transactions, categoriesById) {
  const data = transactions.map((transaction) => [
    transaction.date,
    transaction.payee,
    transaction.description,
    minorToDecimalString(transaction.amountMinor, transaction.currency),
    transaction.type,
    categoriesById.get(transaction.categoryId)?.name ?? transaction.categoryId,
    transaction.account,
    transaction.currency,
  ])
  return Papa.unparse({ fields: EXPORT_HEADERS, data })
}

export function exportReportCsv(report) {
  const fields = ['record_type', 'period', 'category', 'income', 'expenses', 'net', 'currency']
  const data = [
    ...report.periods.map((item) => [
      'period',
      item.label,
      '',
      minorToDecimalString(item.incomeMinor, 'USD'),
      minorToDecimalString(item.expenseMinor, 'USD'),
      minorToDecimalString(item.netMinor, 'USD'),
      'USD',
    ]),
    ...report.categories.map((item) => [
      'category',
      '',
      item.name,
      '',
      '',
      minorToDecimalString(-item.amountMinor, 'USD'),
      'USD',
    ]),
  ]
  return Papa.unparse({ fields, data })
}

export function downloadCsv(content, filename) {
  const blob = new Blob([content], { type: 'text/csv;charset=utf-8' })
  const url = URL.createObjectURL(blob)
  const link = document.createElement('a')
  link.href = url
  link.download = filename
  document.body.append(link)
  link.click()
  link.remove()
  URL.revokeObjectURL(url)
}
