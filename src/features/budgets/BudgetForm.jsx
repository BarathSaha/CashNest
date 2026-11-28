import { useEffect, useMemo, useState } from 'react'
import { zodResolver } from '@hookform/resolvers/zod'
import { useForm } from 'react-hook-form'
import { toast } from 'sonner'
import { Button } from '../../components/ui/Button'
import { Input } from '../../components/ui/Input'
import { Modal } from '../../components/ui/Modal'
import { useCurrency } from '../../app/providers'
import { formatMoney } from '../../utils/money'
import { createBudgetAmountSchema } from './budgetSchema'

export function BudgetForm({ budget, open, onClose, onSave }) {
  const { currency, convertAmount } = useCurrency()
  const [saveError, setSaveError] = useState(null)
  const schema = useMemo(() => createBudgetAmountSchema(currency), [currency])
  const {
    register,
    handleSubmit,
    reset,
    setError,
    formState: { errors, isSubmitting },
  } = useForm({ resolver: zodResolver(schema), defaultValues: { amount: '' } })

  useEffect(() => {
    if (!open || !budget) return
    setSaveError(null)
    const displayMinor = convertAmount(budget.amountMinor, 'USD')
    reset({
      amount:
        displayMinor === null
          ? ''
          : formatMoney(displayMinor, { currency, signDisplay: 'never' }),
    })
  }, [budget, convertAmount, currency, open, reset])

  async function saveLimit(values) {
    const amountMinor = convertAmount(values.amount, currency, 'USD')
    if (amountMinor === null) {
      setError('amount', { message: 'A static conversion rate is not available for this currency.' })
      return
    }

    try {
      await onSave(budget.id, amountMinor)
      toast.success(`${budget.name} budget updated.`)
      onClose()
    } catch (error) {
      const message = error instanceof Error ? error.message : 'The budget could not be saved.'
      setSaveError(message)
      toast.error(message)
    }
  }

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={`Adjust ${budget?.name ?? ''} budget`}
      description="Set a monthly limit. Your expenses stay stored in the ledger's base currency."
      footer={
        <>
          <Button variant="secondary" onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit" form="budget-limit-form" loading={isSubmitting}>
            Save limit
          </Button>
        </>
      }
    >
      <form id="budget-limit-form" noValidate onSubmit={handleSubmit(saveLimit)} className="space-y-4">
        <Input
          label={`Monthly limit (${currency})`}
          required
          inputMode="decimal"
          {...register('amount')}
          error={errors.amount?.message}
          hint="Enter a positive amount."
        />
        {saveError ? <p role="alert" className="text-sm text-negative">{saveError}</p> : null}
      </form>
    </Modal>
  )
}
