import { z } from 'zod'
import { currencyDecimals, parseMoneyInput } from '../../utils/money'

export function createBudgetAmountSchema(currency) {
  const decimals = currencyDecimals(currency)
  return z.object({
    amount: z
      .string()
      .trim()
      .min(1, 'Enter a monthly limit.')
      .refine((value) => parseMoneyInput(value, decimals) !== null, 'Enter a valid amount.')
      .refine((value) => parseMoneyInput(value, decimals) > 0, 'Budget must be greater than zero.')
      .transform((value) => parseMoneyInput(value, decimals)),
  })
}
