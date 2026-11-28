import { mkdirSync, writeFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'

const scriptDir = dirname(fileURLToPath(import.meta.url))
const dataDir = join(scriptDir, '..', 'src', 'data')

const CATEGORIES = [
  { id: 'client-work', name: 'Client Work', type: 'income', color: '#1D6A45' },
  { id: 'consulting', name: 'Consulting', type: 'income', color: '#2F7D5B' },
  { id: 'product-sales', name: 'Product Sales', type: 'income', color: '#3C8D6A' },
  { id: 'royalties', name: 'Royalties', type: 'income', color: '#4A9C78' },
  { id: 'other-income', name: 'Other Income', type: 'income', color: '#5AAB86' },
  { id: 'software', name: 'Software', type: 'expense', color: '#1C4B66' },
  { id: 'office', name: 'Office', type: 'expense', color: '#285C77' },
  { id: 'travel', name: 'Travel', type: 'expense', color: '#346D88' },
  { id: 'meals', name: 'Meals', type: 'expense', color: '#407E99' },
  { id: 'marketing', name: 'Marketing', type: 'expense', color: '#4C8FAA' },
  { id: 'contractors', name: 'Contractors', type: 'expense', color: '#58A0BB' },
  { id: 'equipment', name: 'Equipment', type: 'expense', color: '#64B1CC' },
  { id: 'utilities', name: 'Utilities', type: 'expense', color: '#7C5306' },
  { id: 'insurance', name: 'Insurance', type: 'expense', color: '#8F6412' },
  { id: 'education', name: 'Education', type: 'expense', color: '#A2751E' },
  { id: 'bank-fees', name: 'Bank Fees', type: 'expense', color: '#B5862A' },
  { id: 'subscriptions', name: 'Subscriptions', type: 'expense', color: '#C89736' },
  { id: 'rent', name: 'Rent', type: 'expense', color: '#A6382C' },
]

const PAYEES = {
  'client-work': [
    'Northwind Studio',
    'Cedar & Co',
    'Harbor Labs',
    'Brightline Media',
    'Fieldwork Design',
    'Juniper Works',
    'Atlas Supply',
    'Marrow Creative',
  ],
  consulting: [
    'Alder Strategy',
    'Beacon Advisory',
    'Cairn Partners',
    'Dovetail Research',
    'Elm Street Group',
    'Foundry Consulting',
  ],
  'product-sales': [
    'Gumroad',
    'Lemon Squeezy',
    'Etsy',
    'Creative Market',
    'Podia',
    'Payhip',
  ],
  royalties: ['Bookshop Affiliate', 'Audio Stock', 'Font Foundry', 'Photo Archive'],
  'other-income': ['Workspace Credit', 'Referral Bonus', 'Grant Payment', 'Cashback'],
  software: [
    'Figma',
    'Adobe',
    'Notion',
    'GitHub',
    'Linear',
    'Vercel',
    'Framer',
    'Raycast',
  ],
  office: ['Staples', 'Muji', 'IKEA', 'Paper Source', 'Local Print Shop'],
  travel: ['Delta Air Lines', 'Airbnb', 'Amtrak', 'Hertz', 'Hyatt Place', 'Uber'],
  meals: [
    'Blue Bottle Coffee',
    'Sweetgreen',
    'Tartine Bakery',
    'Local Deli',
    'Pizzeria Vera',
    'Tea House',
  ],
  marketing: ['Google Ads', 'Meta Ads', 'Mailchimp', 'Buffer', 'Substack', 'Canva'],
  contractors: [
    'Rae Motion',
    'Studio Kite',
    'Pavel Dev',
    'Mina Copy',
    'Owen Photo',
    'Sable Sound',
  ],
  equipment: ['Apple Store', 'B&H Photo', 'Logitech', 'Dell', 'Audio-Technica', 'Herman Miller'],
  utilities: ['City Power', 'Metro Water', 'Fiber Internet', 'Mobile Plan', 'Waste Service'],
  insurance: ['Hiscox', 'Next Insurance', 'Lemonade', 'Travelers'],
  education: ['Skillshare', 'Domestika', 'Coursera', 'Design Week', 'Local Workshop'],
  'bank-fees': ['Mercury Fee', 'Stripe Fee', 'Wise Fee', 'PayPal Fee', 'Bank Service Charge'],
  subscriptions: ['Spotify', 'NYTimes', 'Readwise', 'iCloud', 'Dropbox', 'Setapp'],
  rent: ['Fulton Studio', 'Bridge Workspace', 'The Annex', 'Warehouse 9'],
}

const DESCRIPTIONS = {
  'client-work': [
    'Brand identity milestone',
    'Website redesign invoice',
    'Monthly retainer',
    'Campaign strategy sprint',
    'Product design engagement',
    'Launch support invoice',
  ],
  consulting: [
    'Strategy workshop',
    'Research synthesis',
    'Fractional design lead',
    'Operations review',
    'Positioning advisory',
  ],
  'product-sales': [
    'Template bundle sale',
    'Digital product order',
    'Preset pack sale',
    'Course preorder',
    'Type license sale',
  ],
  royalties: ['Royalty payout', 'License distribution', 'Archive licensing', 'Affiliate payout'],
  'other-income': ['Account credit', 'Referral reward', 'Small business grant', 'Card cashback'],
  software: ['Monthly subscription', 'Annual plan renewal', 'Seat upgrade', 'Team plan'],
  office: ['Printer paper and toner', 'Desk supplies', 'Storage boxes', 'Notebook restock'],
  travel: ['Client visit flight', 'Conference hotel', 'Rail ticket', 'Airport transfer'],
  meals: ['Working lunch', 'Client coffee', 'Team breakfast', 'Studio dinner'],
  marketing: ['Search campaign', 'Social ads', 'Email platform', 'Creative assets'],
  contractors: ['Motion design invoice', 'Development sprint', 'Copywriting invoice', 'Photo retouch'],
  equipment: ['Monitor purchase', 'Microphone upgrade', 'Desk lamp', 'External drive'],
  utilities: ['Electricity bill', 'Water bill', 'Internet service', 'Phone plan'],
  insurance: ['Business policy premium', 'Liability coverage', 'Equipment insurance'],
  education: ['Online course', 'Design conference', 'Workshop ticket', 'Reference book'],
  'bank-fees': ['Processing fee', 'Transfer fee', 'Monthly account fee', 'Payment fee'],
  subscriptions: ['Monthly plan', 'Annual renewal', 'Storage plan', 'Reading subscription'],
  rent: ['Studio rent', 'Workspace membership', 'Storage unit rent'],
}

const AMOUNT_RANGES = {
  'client-work': [150000, 850000],
  consulting: [80000, 400000],
  'product-sales': [20000, 180000],
  royalties: [5000, 50000],
  'other-income': [10000, 90000],
  software: [1200, 25000],
  office: [1500, 35000],
  travel: [5000, 90000],
  meals: [800, 15000],
  marketing: [5000, 120000],
  contractors: [20000, 250000],
  equipment: [8000, 180000],
  utilities: [3000, 25000],
  insurance: [8000, 45000],
  education: [3000, 60000],
  'bank-fees': [500, 8000],
  subscriptions: [999, 12000],
  rent: [90000, 220000],
}

const EXPENSE_WEIGHTS = [
  ['software', 14],
  ['office', 7],
  ['travel', 8],
  ['meals', 15],
  ['marketing', 9],
  ['contractors', 8],
  ['equipment', 5],
  ['utilities', 7],
  ['insurance', 3],
  ['education', 4],
  ['bank-fees', 6],
  ['subscriptions', 9],
  ['rent', 5],
]

const INCOME_WEIGHTS = [
  ['client-work', 55],
  ['consulting', 20],
  ['product-sales', 12],
  ['royalties', 6],
  ['other-income', 7],
]

const BUDGETS = [
  ['software', 45000],
  ['office', 60000],
  ['travel', 120000],
  ['meals', 45000],
  ['marketing', 150000],
  ['contractors', 250000],
  ['equipment', 100000],
  ['utilities', 35000],
  ['insurance', 60000],
  ['education', 75000],
  ['bank-fees', 10000],
  ['subscriptions', 30000],
  ['rent', 220000],
]

const CLIENTS = [
  ['Northwind Studio', 'hello@northwind.studio'],
  ['Cedar & Co', 'accounts@cedarandco.com'],
  ['Harbor Labs', 'billing@harborlabs.io'],
  ['Brightline Media', 'finance@brightline.media'],
  ['Fieldwork Design', 'studio@fieldwork.design'],
  ['Juniper Works', 'hello@juniperworks.co'],
  ['Atlas Supply', 'ap@atlassupply.com'],
  ['Marrow Creative', 'invoices@marrowcreative.com'],
]

const INVOICE_ITEMS = [
  ['Brand identity system', 1, 480000],
  ['Website design and build', 1, 720000],
  ['Product design sprint', 2, 240000],
  ['Monthly design retainer', 1, 320000],
  ['Campaign art direction', 1, 285000],
  ['Research and synthesis', 1, 195000],
  ['Landing page design', 1, 165000],
  ['Motion design package', 1, 240000],
  ['Design system audit', 1, 210000],
  ['Packaging concept', 2, 145000],
]

function mulberry32(seed) {
  let value = seed
  return function random() {
    value |= 0
    value = (value + 0x6d2b79f5) | 0
    let result = Math.imul(value ^ (value >>> 15), 1 | value)
    result = (result + Math.imul(result ^ (result >>> 7), 61 | result)) ^ result
    return ((result ^ (result >>> 14)) >>> 0) / 4294967296
  }
}

const random = mulberry32(0x1ed6e12)

function randInt(min, max) {
  return Math.floor(random() * (max - min + 1)) + min
}

function pick(items) {
  return items[Math.floor(random() * items.length)]
}

function weightedPick(items) {
  const total = items.reduce((sum, item) => sum + item[1], 0)
  let target = random() * total
  for (const [value, weight] of items) {
    target -= weight
    if (target <= 0) return value
  }
  return items[items.length - 1][0]
}

function pad(value, length = 5) {
  return String(value).padStart(length, '0')
}

function toIsoDate(date) {
  return date.toISOString().slice(0, 10)
}

function addDays(date, days) {
  const next = new Date(date)
  next.setUTCDate(next.getUTCDate() + days)
  return next
}

function createTransaction(type, categoryId, date, index) {
  const [min, max] = AMOUNT_RANGES[categoryId]
  const accountRoll = random()
  const account =
    type === 'income'
      ? accountRoll < 0.82
        ? 'Operating'
        : 'Savings'
      : accountRoll < 0.58
        ? 'Operating'
        : accountRoll < 0.86
          ? 'Credit Card'
          : 'Savings'

  return {
    id: `txn-${pad(index)}`,
    date: toIsoDate(date),
    payee: pick(PAYEES[categoryId]),
    description: pick(DESCRIPTIONS[categoryId]),
    categoryId,
    type,
    amountMinor: randInt(min, max),
    currency: 'USD',
    account,
  }
}

function buildTransactions(today) {
  const firstMonth = new Date(Date.UTC(today.getUTCFullYear(), today.getUTCMonth() - 23, 1))
  const rows = []

  for (let monthOffset = 0; monthOffset < 24; monthOffset += 1) {
    const monthStart = new Date(
      Date.UTC(firstMonth.getUTCFullYear(), firstMonth.getUTCMonth() + monthOffset, 1),
    )
    const year = monthStart.getUTCFullYear()
    const month = monthStart.getUTCMonth()
    const isCurrentMonth = year === today.getUTCFullYear() && month === today.getUTCMonth()
    const lastDay = isCurrentMonth
      ? today.getUTCDate()
      : new Date(Date.UTC(year, month + 1, 0)).getUTCDate()

    const expenseCount = randInt(205, 228)
    const incomeCount = randInt(28, 36)

    for (let index = 0; index < expenseCount; index += 1) {
      const day = randInt(1, lastDay)
      const categoryId = weightedPick(EXPENSE_WEIGHTS)
      rows.push(
        createTransaction('expense', categoryId, new Date(Date.UTC(year, month, day)), rows.length),
      )
    }

    for (let index = 0; index < incomeCount; index += 1) {
      const day = randInt(1, lastDay)
      const categoryId = weightedPick(INCOME_WEIGHTS)
      rows.push(
        createTransaction('income', categoryId, new Date(Date.UTC(year, month, day)), rows.length),
      )
    }
  }

  rows.sort((left, right) => {
    if (left.date !== right.date) return left.date < right.date ? 1 : -1
    return left.id.localeCompare(right.id)
  })

  return rows.map((row, index) => ({ ...row, id: `txn-${pad(index + 1)}` }))
}

function buildInvoices(today) {
  const invoices = []

  for (let index = 0; index < 60; index += 1) {
    const status =
      index < 30 ? 'paid' : index < 42 ? 'pending' : index < 54 ? 'overdue' : 'draft'
    const ageDays =
      status === 'paid'
        ? randInt(60, 330)
        : status === 'pending'
          ? randInt(1, 10)
          : status === 'overdue'
            ? randInt(40, 120)
            : randInt(0, 8)
    const issueDate = addDays(today, -ageDays)
    const dueDate = addDays(issueDate, index % 3 === 0 ? 30 : 14)
    const [clientName, clientEmail] = CLIENTS[index % CLIENTS.length]
    const lineCount = randInt(1, 3)
    const lineItems = []

    for (let lineIndex = 0; lineIndex < lineCount; lineIndex += 1) {
      const [description, quantity, unitPriceMinor] = pick(INVOICE_ITEMS)
      lineItems.push({
        id: `line-${index + 1}-${lineIndex + 1}`,
        description,
        quantity,
        unitPriceMinor,
      })
    }

    invoices.push({
      id: `inv-${pad(index + 1, 3)}`,
      number: `INV-${issueDate.getUTCFullYear()}-${pad(index + 1, 3)}`,
      client: { name: clientName, email: clientEmail },
      issueDate: toIsoDate(issueDate),
      dueDate: toIsoDate(dueDate),
      status,
      currency: 'USD',
      lineItems,
      taxRatePercent: pick([0, 0, 0, 8.5, 10]),
      discountMinor: random() < 0.2 ? randInt(1000, 15000) : 0,
      notes: 'Thank you for your business.',
    })
  }

  return invoices
}

mkdirSync(dataDir, { recursive: true })

const today = new Date()
const todayUtc = new Date(Date.UTC(today.getFullYear(), today.getMonth(), today.getDate()))
const transactions = buildTransactions(todayUtc)
const invoices = buildInvoices(todayUtc)

const budgets = BUDGETS.map(([categoryId, amountMinor], index) => ({
  id: `bud-${pad(index + 1, 2)}`,
  categoryId,
  amountMinor,
  period: 'monthly',
  alertThreshold: 80,
}))

const rates = {
  base: 'USD',
  updatedAt: toIsoDate(todayUtc),
  rates: {
    USD: 1,
    EUR: 0.92,
    GBP: 0.79,
    CAD: 1.36,
    AUD: 1.52,
    INR: 83.2,
    JPY: 149.5,
    SGD: 1.34,
  },
}

writeFileSync(join(dataDir, 'categories.json'), `${JSON.stringify(CATEGORIES, null, 2)}\n`)
writeFileSync(join(dataDir, 'transactions.json'), `${JSON.stringify(transactions)}\n`)
writeFileSync(join(dataDir, 'invoices.json'), `${JSON.stringify(invoices, null, 2)}\n`)
writeFileSync(join(dataDir, 'budgets.json'), `${JSON.stringify(budgets, null, 2)}\n`)
writeFileSync(join(dataDir, 'rates.json'), `${JSON.stringify(rates, null, 2)}\n`)

process.stdout.write(
  `Generated ${transactions.length} transactions, ${invoices.length} invoices, ${budgets.length} budgets, and ${CATEGORIES.length} categories.\n`,
)
