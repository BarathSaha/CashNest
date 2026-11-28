import { useId, useState } from 'react'
import { ChevronDown, Loader2 } from 'lucide-react'
import { toast } from 'sonner'
import { formatDate } from '../../utils/formatters'

export function CategoryCell({ transaction, categories, onUpdate }) {
  const selectId = useId()
  const [saving, setSaving] = useState(false)
  const options = categories.filter((category) => category.type === transaction.type)
  const activeCategory = options.find((category) => category.id === transaction.categoryId)
  const label = `Category for ${transaction.payee} on ${formatDate(transaction.date)}`

  async function handleChange(event) {
    const nextCategoryId = event.target.value
    const previousCategoryId = transaction.categoryId
    if (nextCategoryId === previousCategoryId || !onUpdate) return

    const nextCategory = options.find((category) => category.id === nextCategoryId)
    setSaving(true)

    try {
      await onUpdate(transaction.id, nextCategoryId)
      toast.success(`Category set to ${nextCategory?.name ?? 'the new category'}`, {
        action: {
          label: 'Undo',
          onClick: async () => {
            try {
              await onUpdate(transaction.id, previousCategoryId)
              toast.success('Category restored')
            } catch (error) {
              toast.error(error instanceof Error ? error.message : 'Could not undo the change.')
            }
          },
        },
      })
    } catch (error) {
      toast.error(error instanceof Error ? error.message : 'Could not update the category.')
    } finally {
      setSaving(false)
    }
  }

  return (
    <div className="relative inline-flex items-center">
      <span
        aria-hidden="true"
        className="pointer-events-none absolute left-2.5 size-2 rounded-full"
        style={{ backgroundColor: activeCategory?.color ?? 'var(--ll-rule-strong)' }}
      />
      <label htmlFor={selectId} className="sr-only">
        {label}
      </label>
      <select
        id={selectId}
        value={transaction.categoryId}
        onChange={handleChange}
        disabled={saving}
        aria-busy={saving || undefined}
        className="min-h-11 max-w-[11rem] appearance-none rounded-[2px] border border-transparent bg-transparent py-2 pr-7 pl-7 text-sm text-ink transition-colors hover:border-rule-strong hover:bg-surface-2 focus:border-primary disabled:opacity-60"
      >
        {options.map((category) => (
          <option key={category.id} value={category.id}>
            {category.name}
          </option>
        ))}
      </select>
      {saving ? (
        <Loader2
          aria-hidden="true"
          className="pointer-events-none absolute right-2 size-3.5 animate-spin text-ink-faint"
        />
      ) : (
        <ChevronDown
          aria-hidden="true"
          className="pointer-events-none absolute right-2 size-3.5 text-ink-faint"
        />
      )}
    </div>
  )
}
