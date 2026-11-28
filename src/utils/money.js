const DEFAULT_DECIMALS = 2

const FALLBACK_CURRENCY_DECIMALS = {
  BHD: 3,
  CLP: 0,
  ISK: 0,
  JPY: 0,
  KRW: 0,
  KWD: 3,
  OMR: 3,
  TND: 3,
  VND: 0,
}

const CURRENCY_SYMBOLS = /[$€£¥₹₩₽₺₫₴₦₱฿\s]/g

function roundHalfAwayFromZero(value) {
  if (!Number.isFinite(value)) return 0
  return Math.sign(value) * Math.round(Math.abs(value)) || 0
}

function scaleAndRound(value, decimals) {
  const factor = 10 ** decimals
  const scaled = Number((value * factor).toPrecision(15))
  return roundHalfAwayFromZero(scaled)
}

export function currencyDecimals(currency = 'USD', locale = 'en-US') {
  try {
    const options = new Intl.NumberFormat(locale, {
      style: 'currency',
      currency,
    }).resolvedOptions()
    return Number.isInteger(options.maximumFractionDigits)
      ? options.maximumFractionDigits
      : DEFAULT_DECIMALS
  } catch {
    return FALLBACK_CURRENCY_DECIMALS[String(currency).toUpperCase()] ?? DEFAULT_DECIMALS
  }
}

export function parseMoneyInput(input, decimals = DEFAULT_DECIMALS) {
  if (typeof input === 'number') {
    if (!Number.isFinite(input)) return null
    return scaleAndRound(input, decimals)
  }

  if (typeof input !== 'string') return null

  let text = input
    .trim()
    .replace(/\u2212/g, '-')
    .replace(/\u00a0/g, ' ')
  if (!text) return null

  let negative = false

  const parenthesised = text.match(/^\((.*)\)$/)
  if (parenthesised) {
    negative = true
    text = parenthesised[1].trim()
  }

  if (text.startsWith('-')) {
    negative = true
    text = text.slice(1).trim()
  } else if (text.startsWith('+')) {
    text = text.slice(1).trim()
  }

  text = text.replace(/^[A-Za-z]{2,3}\s*/, '').replace(/\s*[A-Za-z]{2,3}$/, '')
  text = text.replace(CURRENCY_SYMBOLS, '')

  if (!text || !/^[\d.,]+$/.test(text)) return null

  const lastComma = text.lastIndexOf(',')
  const lastDot = text.lastIndexOf('.')

  if (lastComma !== -1 && lastDot !== -1) {
    if (lastComma > lastDot) {
      text = text.replace(/\./g, '').replace(',', '.')
    } else {
      text = text.replace(/,/g, '')
    }
  } else if (lastComma !== -1) {
    const commaCount = (text.match(/,/g) || []).length
    const decimalsAfterComma = text.length - lastComma - 1
    if (commaCount === 1 && decimalsAfterComma > 0 && decimalsAfterComma <= decimals) {
      text = text.replace(',', '.')
    } else {
      text = text.replace(/,/g, '')
    }
  } else {
    const dotCount = (text.match(/\./g) || []).length
    if (dotCount > 1) {
      text = text.replace(/\./g, '')
    }
  }

  if (text === '.' || !/^\d*\.?\d*$/.test(text)) return null

  const value = Number(text)
  if (!Number.isFinite(value)) return null

  const minor = scaleAndRound(value, decimals)
  return negative ? -Math.abs(minor) : minor
}

export function toMinor(value, decimals = DEFAULT_DECIMALS) {
  if (typeof value === 'string') return parseMoneyInput(value, decimals)
  if (typeof value !== 'number' || !Number.isFinite(value)) return null
  return scaleAndRound(value, decimals)
}

export function fromMinor(minor, decimals = DEFAULT_DECIMALS) {
  if (!Number.isFinite(minor)) return 0
  return Math.round(minor) / 10 ** decimals
}

export function convertMoneyMinor(minor, sourceCurrency, targetCurrency, rateTable) {
  if (!Number.isFinite(minor) || !sourceCurrency || !targetCurrency || !rateTable?.rates) {
    return null
  }
  if (sourceCurrency === targetCurrency) return Math.trunc(minor)

  const rates = rateTable.rates
  const sourceRate = sourceCurrency === rateTable.base ? 1 : rates[sourceCurrency]
  const targetRate = targetCurrency === rateTable.base ? 1 : rates[targetCurrency]
  if (
    !Number.isFinite(sourceRate) ||
    sourceRate <= 0 ||
    !Number.isFinite(targetRate) ||
    targetRate <= 0
  ) {
    return null
  }

  const baseAmount = fromMinor(minor, currencyDecimals(sourceCurrency)) / sourceRate
  return toMinor(baseAmount * targetRate, currencyDecimals(targetCurrency))
}

export function roundMoney(value) {
  return roundHalfAwayFromZero(value)
}

export function sumMoney(amounts = []) {
  if (!Array.isArray(amounts)) return 0
  return amounts.reduce(
    (total, amount) => total + (Number.isFinite(amount) ? Math.trunc(amount) : 0),
    0,
  )
}

export function addMoney(...amounts) {
  return sumMoney(amounts)
}

export function subtractMoney(left, right) {
  const a = Number.isFinite(left) ? Math.trunc(left) : 0
  const b = Number.isFinite(right) ? Math.trunc(right) : 0
  return a - b
}

export function multiplyMoney(minor, multiplier) {
  if (!Number.isFinite(minor) || !Number.isFinite(multiplier)) return 0
  return roundMoney(minor * multiplier)
}

export function applyPercentage(minor, percentage) {
  if (!Number.isFinite(minor) || !Number.isFinite(percentage)) return 0
  return roundMoney((minor * percentage) / 100)
}

export function formatMoney(minor, options = {}) {
  const {
    currency = 'USD',
    locale = undefined,
    decimals,
    accounting = false,
    signDisplay = 'auto',
    fallback = '—',
  } = options

  if (!Number.isFinite(minor)) return fallback

  const digits = decimals ?? currencyDecimals(currency, locale)
  const value = minor / 10 ** digits

  try {
    return new Intl.NumberFormat(locale, {
      style: 'currency',
      currency,
      minimumFractionDigits: digits,
      maximumFractionDigits: digits,
      currencySign: accounting ? 'accounting' : 'standard',
      signDisplay,
    }).format(value)
  } catch {
    const amount = new Intl.NumberFormat(locale, {
      minimumFractionDigits: digits,
      maximumFractionDigits: digits,
    }).format(value)
    return `${currency} ${amount}`
  }
}

export function formatSignedMoney(minor, options = {}) {
  if (!Number.isFinite(minor)) return options.fallback ?? '—'

  const absolute = formatMoney(Math.abs(minor), {
    ...options,
    accounting: false,
    signDisplay: 'never',
  })

  if (minor > 0) return `+${absolute}`
  if (minor < 0) return `\u2212${absolute}`
  return absolute
}
