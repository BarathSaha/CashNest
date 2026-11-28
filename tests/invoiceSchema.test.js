import { describe, expect, it } from 'vitest'
import { invoiceSchema } from '../src/features/invoices/invoiceSchema.js'

const validDraft = {
  clientName: 'Northwind Studio',
  clientEmail: 'billing@northwind.studio',
  issueDate: '2026-11-28',
  dueDate: '2026-12-12',
  notes: '',
  lineItems: [
    { id: 'line-new-1', description: 'Design work', quantity: '2', unitPriceInput: '125.50' },
  ],
  taxRateInput: '8.5',
  discountInput: '10.00',
}

describe('invoiceSchema', () => {
  it('validates form data and converts amounts to integer minor units', () => {
    expect(invoiceSchema.parse(validDraft)).toMatchObject({
      client: { name: 'Northwind Studio', email: 'billing@northwind.studio' },
      taxRatePercent: 8.5,
      discountMinor: 1000,
      lineItems: [
        {
          id: 'line-new-1',
          description: 'Design work',
          quantity: 2,
          unitPriceMinor: 12550,
        },
      ],
    })
  })

  it('rejects invalid client, amount, tax, and reversed dates', () => {
    const result = invoiceSchema.safeParse({
      ...validDraft,
      clientEmail: 'bad email',
      issueDate: '2026-12-10',
      dueDate: '2026-12-01',
      taxRateInput: '101',
      discountInput: '-1',
      lineItems: [{ ...validDraft.lineItems[0], unitPriceInput: 'not-money' }],
    })

    expect(result.success).toBe(false)
    if (!result.success) {
      const paths = result.error.issues.map((issue) => issue.path.join('.'))
      expect(paths).toContain('clientEmail')
      expect(paths).toContain('dueDate')
      expect(paths).toContain('taxRateInput')
      expect(paths).toContain('discountInput')
      expect(paths).toContain('lineItems.0.unitPriceInput')
    }
  })
})
