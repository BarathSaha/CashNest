import { fireEvent, render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { MemoryRouter, Route, Routes } from 'react-router-dom'
import NewInvoicePage from '../src/pages/NewInvoicePage.jsx'

vi.mock('../src/services/mockApi.js', () => ({
  createInvoice: vi.fn(),
}))

import * as mockApi from '../src/services/mockApi.js'

describe('NewInvoicePage', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    mockApi.createInvoice.mockResolvedValue({
      id: 'inv-2026-061',
      number: 'INV-2026-061',
    })
  })

  it('shows Zod errors, creates a draft from reducer state, and navigates to it', async () => {
    const user = userEvent.setup()
    render(
      <MemoryRouter initialEntries={['/invoices/new']}>
        <Routes>
          <Route path="/invoices/new" element={<NewInvoicePage />} />
          <Route path="/invoices/:id" element={<p>Saved invoice detail</p>} />
        </Routes>
      </MemoryRouter>,
    )

    await user.click(screen.getByRole('button', { name: /save draft/i }))
    expect(await screen.findByText('Enter the client name.')).toBeInTheDocument()
    expect(mockApi.createInvoice).not.toHaveBeenCalled()

    await user.type(screen.getByLabelText(/Client name/), 'Northwind Studio')
    await user.type(screen.getByLabelText(/Client email/), 'billing@northwind.studio')
    await user.type(screen.getByLabelText(/Description 1/), 'Brand design')
    await user.type(screen.getByLabelText(/Unit price 1/), '125.50')
    fireEvent.change(screen.getByLabelText(/Quantity 1/), { target: { value: '2' } })
    expect(screen.getAllByText('$251.00').length).toBeGreaterThanOrEqual(2)

    await user.click(screen.getByRole('button', { name: /save draft/i }))
    expect(await screen.findByText('Saved invoice detail')).toBeInTheDocument()

    await waitFor(() => {
      expect(mockApi.createInvoice).toHaveBeenCalledWith(
        expect.objectContaining({
          status: 'draft',
          client: { name: 'Northwind Studio', email: 'billing@northwind.studio' },
          taxRatePercent: 0,
          discountMinor: 0,
          lineItems: [
            expect.objectContaining({
              description: 'Brand design',
              quantity: 2,
              unitPriceMinor: 12550,
            }),
          ],
        }),
      )
    })
  })
})
