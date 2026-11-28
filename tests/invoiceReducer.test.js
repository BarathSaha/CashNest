import { describe, expect, it } from 'vitest'
import {
  createInitialInvoiceState,
  invoiceReducer,
} from '../src/features/invoices/invoiceReducer.js'

describe('invoiceReducer', () => {
  it('adds and updates line items without changing prior state', () => {
    const initial = createInitialInvoiceState()
    const withSecondLine = invoiceReducer(initial, { type: 'ADD_LINE' })
    const updated = invoiceReducer(withSecondLine, {
      type: 'UPDATE_LINE',
      lineId: 'line-new-2',
      field: 'unitPriceInput',
      value: '45.50',
    })

    expect(initial.lineItems).toHaveLength(1)
    expect(withSecondLine.lineItems).toHaveLength(2)
    expect(updated.lineItems[1].unitPriceInput).toBe('45.50')
    expect(updated.lineItems[0]).toEqual(initial.lineItems[0])
  })

  it('removes a line while preserving one editable row', () => {
    const initial = createInitialInvoiceState()
    expect(invoiceReducer(initial, { type: 'REMOVE_LINE', lineId: 'line-new-1' })).toBe(initial)

    const withSecondLine = invoiceReducer(initial, { type: 'ADD_LINE' })
    expect(
      invoiceReducer(withSecondLine, { type: 'REMOVE_LINE', lineId: 'line-new-2' }).lineItems,
    ).toHaveLength(1)
  })

  it('updates tax and discount state and ignores unknown line fields', () => {
    const initial = createInitialInvoiceState()
    const withTax = invoiceReducer(initial, { type: 'SET_TAX_RATE', value: '8.5' })
    const withDiscount = invoiceReducer(withTax, { type: 'SET_DISCOUNT', value: '12.00' })
    expect(withDiscount).toMatchObject({ taxRateInput: '8.5', discountInput: '12.00' })
    expect(
      invoiceReducer(withDiscount, {
        type: 'UPDATE_LINE',
        lineId: 'line-new-1',
        field: 'id',
        value: 'changed',
      }),
    ).toBe(withDiscount)
  })
})
