import { z } from 'zod'
import { parseMoneyInput } from '../../utils/money'

const moneyInput = z
  .string()
  .trim()
  .min(1, 'Enter an amount.')
  .refine((value) => parseMoneyInput(value) !== null, 'Enter a valid amount.')
  .refine((value) => parseMoneyInput(value) >= 0, 'Amount cannot be negative.')
  .transform((value) => parseMoneyInput(value))

const lineItemSchema = z
  .object({
    id: z.string(),
    description: z.string().trim().min(1, 'Add a description.').max(120),
    quantity: z.coerce.number().int('Use a whole number.').min(1, 'Quantity must be at least 1.'),
    unitPriceInput: moneyInput,
  })
  .transform(({ unitPriceInput, ...item }) => ({
    ...item,
    unitPriceMinor: unitPriceInput,
  }))

const taxRateInput = z
  .string()
  .trim()
  .min(1, 'Enter a tax rate.')
  .refine((value) => Number.isFinite(Number(value)), 'Enter a valid tax rate.')
  .refine(
    (value) => Number(value) >= 0 && Number(value) <= 100,
    'Tax rate must be between 0 and 100.',
  )
  .transform(Number)

export const invoiceSchema = z
  .object({
    clientName: z.string().trim().min(1, 'Enter the client name.').max(120),
    clientEmail: z.string().trim().email('Enter a valid email address.'),
    issueDate: z.string().date('Enter a valid issue date.'),
    dueDate: z.string().date('Enter a valid due date.'),
    notes: z.string().trim().max(500, 'Notes must be 500 characters or fewer.'),
    lineItems: z.array(lineItemSchema).min(1, 'Add at least one line item.'),
    taxRateInput,
    discountInput: moneyInput,
  })
  .refine((invoice) => invoice.dueDate >= invoice.issueDate, {
    path: ['dueDate'],
    message: 'Due date must be on or after the issue date.',
  })
  .transform(({ clientName, clientEmail, discountInput, taxRateInput, lineItems, ...invoice }) => ({
    ...invoice,
    client: { name: clientName, email: clientEmail },
    taxRatePercent: taxRateInput,
    discountMinor: discountInput,
    lineItems,
  }))
