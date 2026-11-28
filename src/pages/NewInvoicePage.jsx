import { useEffect, useMemo, useReducer, useState } from 'react'
import { zodResolver } from '@hookform/resolvers/zod'
import { addDays, format } from 'date-fns'
import { ArrowLeft, Printer, Save } from 'lucide-react'
import { useForm } from 'react-hook-form'
import { useNavigate } from 'react-router-dom'
import { toast } from 'sonner'
import { PageHeader } from '../components/layout/PageHeader'
import { Button } from '../components/ui/Button'
import { Input } from '../components/ui/Input'
import { InvoicePreview } from '../features/invoices/InvoicePreview'
import { LineItemEditor } from '../features/invoices/LineItemEditor'
import { createInitialInvoiceState, invoiceReducer } from '../features/invoices/invoiceReducer'
import { invoiceSchema } from '../features/invoices/invoiceSchema'
import * as mockApi from '../services/mockApi'
import { calculateInvoiceTotals } from '../utils/calculations'
import { parseMoneyInput } from '../utils/money'
import '../features/invoices/print.css'

export default function NewInvoicePage() {
  const navigate = useNavigate()
  const [invoiceState, dispatch] = useReducer(invoiceReducer, undefined, createInitialInvoiceState)
  const [saveError, setSaveError] = useState(null)
  const {
    register,
    handleSubmit,
    setValue,
    watch,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: zodResolver(invoiceSchema),
    mode: 'onBlur',
    defaultValues: {
      clientName: '',
      clientEmail: '',
      issueDate: format(new Date(), 'yyyy-MM-dd'),
      dueDate: format(addDays(new Date(), 14), 'yyyy-MM-dd'),
      notes: '',
      lineItems: invoiceState.lineItems,
      taxRateInput: invoiceState.taxRateInput,
      discountInput: invoiceState.discountInput,
    },
  })

  useEffect(() => {
    setValue('lineItems', invoiceState.lineItems, { shouldDirty: true })
    setValue('taxRateInput', invoiceState.taxRateInput, { shouldDirty: true })
    setValue('discountInput', invoiceState.discountInput, { shouldDirty: true })
  }, [invoiceState, setValue])

  const formValues = watch()
  const parsedLineItems = useMemo(
    () =>
      invoiceState.lineItems.map((item) => ({
        id: item.id,
        description: item.description,
        quantity: Number(item.quantity) || 0,
        unitPriceMinor: parseMoneyInput(item.unitPriceInput) ?? 0,
      })),
    [invoiceState.lineItems],
  )
  const taxRatePercent = Number(invoiceState.taxRateInput) || 0
  const discountMinor = parseMoneyInput(invoiceState.discountInput) ?? 0
  const totals = useMemo(
    () => calculateInvoiceTotals({ lineItems: parsedLineItems, taxRatePercent, discountMinor }),
    [parsedLineItems, taxRatePercent, discountMinor],
  )
  const previewInvoice = {
    client: { name: formValues.clientName, email: formValues.clientEmail },
    issueDate: formValues.issueDate,
    dueDate: formValues.dueDate,
    notes: formValues.notes,
    currency: 'USD',
    taxRatePercent,
  }

  async function saveDraft(values) {
    setSaveError(null)
    try {
      const invoice = await mockApi.createInvoice({
        ...values,
        status: 'draft',
        currency: 'USD',
      })
      toast.success(`${invoice.number} saved as a draft.`)
      navigate(`/invoices/${invoice.id}`)
    } catch (error) {
      const message =
        error instanceof Error ? error.message : 'The invoice could not be saved in this browser.'
      setSaveError(message)
      toast.error(message)
    }
  }

  return (
    <div className="invoice-print-root">
      <PageHeader
        title="New invoice"
        description="Add the client and line items; the preview updates as you work."
        actions={
          <>
            <Button variant="secondary" onClick={() => window.print()} className="print-hide">
              <Printer aria-hidden="true" className="size-4" />
              Print preview
            </Button>
            <Button variant="outline" onClick={() => navigate('/invoices')}>
              <ArrowLeft aria-hidden="true" className="size-4" />
              Invoices
            </Button>
          </>
        }
      />

      <div className="grid items-start gap-5 lg:grid-cols-[minmax(0,1.05fr)_minmax(0,0.95fr)]">
        <form noValidate onSubmit={handleSubmit(saveDraft)} className="space-y-5 print-hide">
          <section className="border border-rule bg-sheet p-4 sm:p-5">
            <h2 className="font-display text-lg font-semibold text-ink">Client and dates</h2>
            <div className="mt-4 grid gap-4 sm:grid-cols-2">
              <Input
                label="Client name"
                required
                autoComplete="organization"
                {...register('clientName')}
                error={errors.clientName?.message}
              />
              <Input
                label="Client email"
                type="email"
                required
                autoComplete="email"
                {...register('clientEmail')}
                error={errors.clientEmail?.message}
              />
              <Input
                label="Issue date"
                type="date"
                required
                {...register('issueDate')}
                error={errors.issueDate?.message}
              />
              <Input
                label="Due date"
                type="date"
                required
                {...register('dueDate')}
                error={errors.dueDate?.message}
              />
            </div>
          </section>

          <LineItemEditor
            lineItems={invoiceState.lineItems}
            errors={errors.lineItems}
            onAdd={() => dispatch({ type: 'ADD_LINE' })}
            onRemove={(lineId) => dispatch({ type: 'REMOVE_LINE', lineId })}
            onUpdate={(lineId, field, value) =>
              dispatch({ type: 'UPDATE_LINE', lineId, field, value })
            }
          />

          <section className="border border-rule bg-sheet p-4 sm:p-5">
            <h2 className="font-display text-lg font-semibold text-ink">Tax and discount</h2>
            <div className="mt-4 grid gap-4 sm:grid-cols-2">
              <Input
                label="Tax rate"
                type="number"
                min="0"
                max="100"
                step="0.01"
                inputMode="decimal"
                value={invoiceState.taxRateInput}
                onChange={(event) => dispatch({ type: 'SET_TAX_RATE', value: event.target.value })}
                error={errors.taxRateInput?.message}
              />
              <Input
                label="Discount"
                type="text"
                inputMode="decimal"
                value={invoiceState.discountInput}
                onChange={(event) => dispatch({ type: 'SET_DISCOUNT', value: event.target.value })}
                error={errors.discountInput?.message}
              />
            </div>
            <Input
              label="Notes"
              {...register('notes')}
              error={errors.notes?.message}
              className="mt-4"
              maxLength={500}
            />
          </section>

          {saveError ? (
            <p
              role="alert"
              className="border border-negative/35 bg-negative-soft/45 p-3 text-sm text-negative"
            >
              {saveError}
            </p>
          ) : null}
          <Button type="submit" loading={isSubmitting} className="w-full sm:w-auto">
            {isSubmitting ? null : <Save aria-hidden="true" className="size-4" />}
            Save draft
          </Button>
        </form>

        <section aria-label="Live invoice preview" className="min-w-0">
          <InvoicePreview invoice={previewInvoice} totals={totals} />
        </section>
      </div>
    </div>
  )
}
