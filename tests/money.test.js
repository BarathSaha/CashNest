import { describe, expect, it } from 'vitest'
import {
  addMoney,
  applyPercentage,
  currencyDecimals,
  convertMoneyMinor,
  formatMoney,
  formatSignedMoney,
  fromMinor,
  multiplyMoney,
  parseMoneyInput,
  roundMoney,
  subtractMoney,
  sumMoney,
  toMinor,
} from '../src/utils/money.js'

describe('currencyDecimals', () => {
  it('reads the currency fraction digits', () => {
    expect(currencyDecimals('USD')).toBe(2)
    expect(currencyDecimals('JPY')).toBe(0)
    expect(currencyDecimals('KWD')).toBe(3)
  })

  it('falls back safely for unknown currencies', () => {
    expect(currencyDecimals('NOPE')).toBe(2)
  })
})

describe('toMinor', () => {
  it('converts decimal numbers to integer minor units', () => {
    expect(toMinor(12.34)).toBe(1234)
    expect(toMinor(0)).toBe(0)
    expect(toMinor(1234, 0)).toBe(1234)
  })

  it('rounds half away from zero', () => {
    expect(toMinor(1.005)).toBe(101)
    expect(toMinor(-1.005)).toBe(-101)
    expect(toMinor(12.345)).toBe(1235)
  })

  it('absorbs binary floating point noise', () => {
    expect(toMinor(0.1 + 0.2)).toBe(30)
  })

  it('parses formatted strings', () => {
    expect(toMinor('12.34')).toBe(1234)
    expect(toMinor('$1,234.56')).toBe(123456)
    expect(toMinor('($1,234.56)')).toBe(-123456)
    expect(toMinor('USD 99.99')).toBe(9999)
    expect(toMinor('\u221242.10')).toBe(-4210)
  })

  it('handles comma decimal and thousands formats', () => {
    expect(toMinor('1.234,56')).toBe(123456)
    expect(toMinor('12,50')).toBe(1250)
    expect(toMinor('12,345')).toBe(1234500)
    expect(toMinor('1.234.567')).toBe(123456700)
    expect(toMinor('1,234,567.89')).toBe(123456789)
  })

  it('returns null for malformed input', () => {
    expect(toMinor('')).toBeNull()
    expect(toMinor('   ')).toBeNull()
    expect(toMinor('abc')).toBeNull()
    expect(toMinor('1e3')).toBeNull()
    expect(toMinor('-')).toBeNull()
    expect(toMinor('()')).toBeNull()
    expect(toMinor(null)).toBeNull()
    expect(toMinor(undefined)).toBeNull()
    expect(toMinor(Number.NaN)).toBeNull()
    expect(toMinor(Number.POSITIVE_INFINITY)).toBeNull()
  })
})

describe('parseMoneyInput', () => {
  it('accepts a number and rounds it', () => {
    expect(parseMoneyInput(1.005)).toBe(101)
  })
})

describe('fromMinor', () => {
  it('converts minor units back to a decimal amount', () => {
    expect(fromMinor(123456)).toBe(1234.56)
    expect(fromMinor(-50)).toBe(-0.5)
    expect(fromMinor(1234, 0)).toBe(1234)
  })

  it('returns zero for invalid input', () => {
    expect(fromMinor('nope')).toBe(0)
    expect(fromMinor(undefined)).toBe(0)
  })
})

describe('formatMoney', () => {
  it('formats USD with two fraction digits', () => {
    expect(formatMoney(123456, { locale: 'en-US', currency: 'USD' })).toBe('$1,234.56')
  })

  it('formats accounting negatives in parentheses', () => {
    expect(formatMoney(-123456, { locale: 'en-US', currency: 'USD', accounting: true })).toBe(
      '($1,234.56)',
    )
  })

  it('respects currencies with zero fraction digits', () => {
    expect(formatMoney(1234, { locale: 'en-US', currency: 'JPY' })).toBe('\u00a51,234')
  })

  it('formats with a locale-specific separator', () => {
    expect(formatMoney(123456, { locale: 'de-DE', currency: 'EUR' })).toContain('1.234,56')
  })

  it('can force an explicit plus sign', () => {
    expect(formatMoney(123456, { locale: 'en-US', currency: 'USD', signDisplay: 'always' })).toBe(
      '+$1,234.56',
    )
  })

  it('returns a fallback for invalid amounts', () => {
    expect(formatMoney(Number.NaN)).toBe('\u2014')
    expect(formatMoney(Number.NaN, { fallback: 'n/a' })).toBe('n/a')
  })
})

describe('formatSignedMoney', () => {
  it('adds a sign without relying on colour', () => {
    expect(formatSignedMoney(123456, { locale: 'en-US' })).toBe('+$1,234.56')
    expect(formatSignedMoney(-123456, { locale: 'en-US' })).toBe('\u2212$1,234.56')
    expect(formatSignedMoney(0, { locale: 'en-US' })).toBe('$0.00')
  })

  describe('convertMoneyMinor', () => {
    const rates = { base: 'USD', rates: { USD: 1, EUR: 0.92, JPY: 149.5 } }

    it('converts between currencies with different minor-unit precision', () => {
      expect(convertMoneyMinor(10000, 'USD', 'EUR', rates)).toBe(9200)
      expect(convertMoneyMinor(10000, 'USD', 'JPY', rates)).toBe(14950)
      expect(convertMoneyMinor(9200, 'EUR', 'USD', rates)).toBe(10000)
    })

    it('returns null when the conversion rate is missing', () => {
      expect(convertMoneyMinor(100, 'USD', 'CAD', rates)).toBeNull()
    })
  })
})

describe('arithmetic', () => {
  it('sums integer minor units and ignores invalid values', () => {
    expect(sumMoney([100, 250, -50])).toBe(300)
    expect(sumMoney([100, null, Number.NaN, '50', undefined])).toBe(100)
    expect(sumMoney()).toBe(0)
    expect(addMoney(100, 200, 300)).toBe(600)
  })

  it('subtracts minor units', () => {
    expect(subtractMoney(500, 125)).toBe(375)
    expect(subtractMoney(null, 50)).toBe(-50)
  })

  it('multiplies and rounds to whole minor units', () => {
    expect(multiplyMoney(10000, 0.075)).toBe(750)
    expect(multiplyMoney(105, 1.5)).toBe(158)
    expect(multiplyMoney(100, Number.NaN)).toBe(0)
  })

  it('applies percentages with half-away-from-zero rounding', () => {
    expect(applyPercentage(10000, 8.25)).toBe(825)
    expect(applyPercentage(999, 8.25)).toBe(82)
    expect(applyPercentage(-999, 8.25)).toBe(-82)
    expect(applyPercentage(100, 2.5)).toBe(3)
  })

  it('rounds money symmetrically', () => {
    expect(roundMoney(2.5)).toBe(3)
    expect(roundMoney(-2.5)).toBe(-3)
    expect(roundMoney(0.4)).toBe(0)
    expect(roundMoney(Number.NaN)).toBe(0)
  })
})
