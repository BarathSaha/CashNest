import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { AppProviders, ThemeProvider } from '../src/app/providers'
import { BudgetForm } from '../src/features/budgets/BudgetForm'
import { CurrencyPreference } from '../src/features/settings/CurrencyPreference'
import { ResetData } from '../src/features/settings/ResetData'
import { ThemePreference } from '../src/features/settings/ThemeToggle'
import SettingsPage from '../src/pages/SettingsPage'

vi.mock('../src/services/mockApi.js', () => ({
  getRates: vi.fn(),
}))

import * as mockApi from '../src/services/mockApi.js'

const rates = {
  base: 'USD',
  updatedAt: '2026-11-28',
  rates: { USD: 1, EUR: 0.92, INR: 83.2 },
}

describe('settings controls', () => {
  beforeEach(() => {
    window.localStorage.clear()
    vi.clearAllMocks()
    mockApi.getRates.mockResolvedValue(rates)
  })

  it('persists theme preference and applies the selected theme', async () => {
    const user = userEvent.setup()
    render(
      <ThemeProvider>
        <ThemePreference />
      </ThemeProvider>,
    )

    await user.click(screen.getByRole('button', { name: 'Dark' }))
    await waitFor(() => {
      expect(window.localStorage.getItem('ledgerlens:theme')).toBe('"dark"')
      expect(document.documentElement).toHaveClass('dark')
    })
  })

  it('omits the frontend badge and build details panel', () => {
    render(
      <AppProviders>
        <SettingsPage />
      </AppProviders>,
    )

    expect(screen.queryByText('Frontend only')).not.toBeInTheDocument()
    expect(screen.queryByRole('heading', { name: 'About this build' })).not.toBeInTheDocument()
    expect(screen.getByRole('tab', { name: 'Appearance' })).toBeInTheDocument()
  })

  it('loads static currencies and persists the display preference', async () => {
    const user = userEvent.setup()
    render(
      <AppProviders>
        <CurrencyPreference />
      </AppProviders>,
    )

    const currencySelect = await screen.findByLabelText('Currency')
    await waitFor(() => expect(currencySelect).toBeEnabled())
    await user.selectOptions(currencySelect, 'EUR')

    await waitFor(() => {
      expect(window.localStorage.getItem('ledgerlens:currency')).toBe('"EUR"')
    })
    expect(mockApi.getRates).toHaveBeenCalledOnce()
  })

  it('validates and saves a currency-aware budget amount', async () => {
    const user = userEvent.setup()
    const onSave = vi.fn().mockResolvedValue(undefined)
    const onClose = vi.fn()
    render(
      <AppProviders>
        <BudgetForm
          budget={{ id: 'budget-1', name: 'Software', amountMinor: 10000 }}
          open
          onClose={onClose}
          onSave={onSave}
        />
      </AppProviders>,
    )

    const amountInput = await screen.findByLabelText(/Monthly limit \(USD\)/)
    await waitFor(() => expect(amountInput).toHaveValue('$100.00'))

    await user.clear(amountInput)
    await user.type(amountInput, '0')
    await user.click(screen.getByRole('button', { name: 'Save limit' }))
    expect(await screen.findByText('Budget must be greater than zero.')).toBeInTheDocument()
    expect(onSave).not.toHaveBeenCalled()

    await user.clear(amountInput)
    await user.type(amountInput, '250.50')
    await user.click(screen.getByRole('button', { name: 'Save limit' }))

    await waitFor(() => expect(onSave).toHaveBeenCalledWith('budget-1', 25050))
    expect(onClose).toHaveBeenCalledOnce()
  })

  it('requires confirmation and clears only LedgerLens storage before reloading', async () => {
    const user = userEvent.setup()
    const onReset = vi.fn()
    window.localStorage.setItem('ledgerlens:currency', '"EUR"')
    window.localStorage.setItem('other-app:theme', '"dark"')
    render(<ResetData onReset={onReset} />)

    await user.click(screen.getByRole('button', { name: 'Reset demo data' }))
    expect(screen.getByRole('dialog', { name: 'Reset all demo data?' })).toBeInTheDocument()
    expect(onReset).not.toHaveBeenCalled()

    await user.click(screen.getByRole('button', { name: 'Reset and reload' }))
    expect(onReset).toHaveBeenCalledOnce()
    expect(window.localStorage.getItem('ledgerlens:currency')).toBeNull()
    expect(window.localStorage.getItem('other-app:theme')).toBe('"dark"')
  })
})
