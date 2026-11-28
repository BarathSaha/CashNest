import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react'
import { useLocalStorage } from '../hooks/useLocalStorage'
import { useMediaQuery } from '../hooks/useMediaQuery'
import * as mockApi from '../services/mockApi'
import { convertMoneyMinor, formatMoney, formatSignedMoney } from '../utils/money'

const ThemeContext = createContext(null)
const CurrencyContext = createContext(null)

const THEME_STORAGE_KEY = 'theme'
const THEME_COLORS = { light: '#eef2f4', dark: '#0d151c' }

export function ThemeProvider({ children }) {
  const [theme, setTheme] = useLocalStorage(THEME_STORAGE_KEY, 'system')
  const prefersDark = useMediaQuery('(prefers-color-scheme: dark)')
  const resolvedTheme =
    theme === 'system' ? (prefersDark ? 'dark' : 'light') : theme === 'dark' ? 'dark' : 'light'

  useEffect(() => {
    const root = document.documentElement
    root.classList.toggle('dark', resolvedTheme === 'dark')
    root.dataset.theme = resolvedTheme
    root.style.colorScheme = resolvedTheme

    const meta = document.querySelector('meta[name="theme-color"]')
    if (meta) meta.setAttribute('content', THEME_COLORS[resolvedTheme])
  }, [resolvedTheme])

  const toggleTheme = useCallback(() => {
    setTheme(resolvedTheme === 'dark' ? 'light' : 'dark')
  }, [resolvedTheme, setTheme])

  const value = useMemo(
    () => ({ theme, resolvedTheme, setTheme, toggleTheme }),
    [theme, resolvedTheme, setTheme, toggleTheme],
  )

  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>
}

export function useTheme() {
  const context = useContext(ThemeContext)
  if (!context) throw new Error('useTheme must be used inside ThemeProvider')
  return context
}

function CurrencyProvider({ children }) {
  const [currencyPreference, setCurrencyPreference] = useLocalStorage('currency', 'USD')
  const [rateTable, setRateTable] = useState(null)
  const [status, setStatus] = useState('loading')
  const [error, setError] = useState(null)

  useEffect(() => {
    let active = true
    mockApi
      .getRates()
      .then((rates) => {
        if (active) {
          setRateTable(rates)
          setStatus('ready')
        }
      })
      .catch((loadError) => {
        if (active) {
          setError(loadError instanceof Error ? loadError.message : 'Static currency rates failed to load.')
          setStatus('error')
        }
      })

    return () => {
      active = false
    }
  }, [])

  const availableCurrencies = useMemo(
    () => Object.keys(rateTable?.rates ?? {}),
    [rateTable],
  )
  const currency = availableCurrencies.includes(currencyPreference)
    ? currencyPreference
    : rateTable?.base ?? 'USD'

  useEffect(() => {
    if (status === 'ready' && currencyPreference !== currency) {
      setCurrencyPreference(currency)
    }
  }, [currency, currencyPreference, setCurrencyPreference, status])

  const setCurrency = useCallback(
    (nextCurrency) => {
      if (availableCurrencies.includes(nextCurrency)) setCurrencyPreference(nextCurrency)
    },
    [availableCurrencies, setCurrencyPreference],
  )
  const convertAmount = useCallback(
    (amountMinor, sourceCurrency = 'USD', targetCurrency = currency) =>
      convertMoneyMinor(amountMinor, sourceCurrency, targetCurrency, rateTable),
    [currency, rateTable],
  )
  const formatAmount = useCallback(
    (amountMinor, { sourceCurrency = 'USD', signed = false } = {}) => {
      const converted = convertAmount(amountMinor, sourceCurrency)
      if (converted === null) return '—'
      const options = { currency }
      return signed ? formatSignedMoney(converted, options) : formatMoney(converted, options)
    },
    [convertAmount, currency],
  )
  const value = useMemo(
    () => ({
      currency,
      setCurrency,
      availableCurrencies,
      rateTable,
      status,
      error,
      convertAmount,
      formatAmount,
    }),
    [currency, setCurrency, availableCurrencies, rateTable, status, error, convertAmount, formatAmount],
  )

  return <CurrencyContext.Provider value={value}>{children}</CurrencyContext.Provider>
}

export function useCurrency() {
  const context = useContext(CurrencyContext)
  if (!context) throw new Error('useCurrency must be used inside CurrencyProvider')
  return context
}

export function AppProviders({ children }) {
  return (
    <ThemeProvider>
      <CurrencyProvider>{children}</CurrencyProvider>
    </ThemeProvider>
  )
}
