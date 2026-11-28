import { Plus, Trash2 } from 'lucide-react'
import { Button } from '../../components/ui/Button'
import { Input } from '../../components/ui/Input'

export function LineItemEditor({ lineItems, errors, onAdd, onRemove, onUpdate }) {
  return (
    <section aria-labelledby="line-items-heading" className="border border-rule bg-sheet">
      <div className="flex items-center justify-between gap-3 border-b border-rule px-4 py-4 sm:px-5">
        <div>
          <h2 id="line-items-heading" className="font-display text-lg font-semibold text-ink">
            Line items
          </h2>
          <p className="mt-1 text-xs text-ink-muted">Amounts are entered in USD.</p>
        </div>
        <Button type="button" variant="secondary" size="sm" onClick={onAdd}>
          <Plus aria-hidden="true" className="size-4" />
          Add item
        </Button>
      </div>

      <div className="space-y-4 p-4 sm:p-5">
        {lineItems.map((item, index) => {
          const itemErrors = errors?.[index]
          return (
            <div
              key={item.id}
              aria-label={`Line item ${index + 1}`}
              className="grid gap-3 border-b border-rule pb-4 last:border-b-0 last:pb-0 sm:grid-cols-[minmax(0,1.8fr)_7rem_minmax(8rem,1fr)_2.75rem] sm:items-end"
            >
              <Input
                label={`Description ${index + 1}`}
                value={item.description}
                onChange={(event) => onUpdate(item.id, 'description', event.target.value)}
                error={itemErrors?.description?.message}
                required
                maxLength={120}
              />
              <Input
                label={`Quantity ${index + 1}`}
                type="number"
                min="1"
                step="1"
                inputMode="numeric"
                value={item.quantity}
                onChange={(event) => onUpdate(item.id, 'quantity', event.target.value)}
                error={itemErrors?.quantity?.message}
                required
              />
              <Input
                label={`Unit price ${index + 1}`}
                type="text"
                inputMode="decimal"
                placeholder="0.00"
                value={item.unitPriceInput}
                onChange={(event) => onUpdate(item.id, 'unitPriceInput', event.target.value)}
                error={itemErrors?.unitPriceInput?.message}
                required
              />
              <Button
                type="button"
                variant="ghost"
                size="icon"
                aria-label={`Remove line item ${index + 1}`}
                disabled={lineItems.length === 1}
                onClick={() => onRemove(item.id)}
              >
                <Trash2 aria-hidden="true" className="size-4" />
              </Button>
            </div>
          )
        })}
        {typeof errors?.message === 'string' ? (
          <p role="alert" className="text-sm font-medium text-negative">
            {errors.message}
          </p>
        ) : null}
      </div>
    </section>
  )
}
