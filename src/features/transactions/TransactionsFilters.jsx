import { RotateCcw } from 'lucide-react'
import { DateRangePicker } from '../../components/data/DateRangePicker'
import { Button } from '../../components/ui/Button'
import { Select } from '../../components/ui/Select'

export function TransactionsFilters({ filters, categories, onChange, onReset }) {
  const hasActive =
    Boolean(filters.q) ||
    Boolean(filters.from) ||
    Boolean(filters.to) ||
    Boolean(filters.type) ||
    Boolean(filters.category)

  return (
    <div className="flex flex-col gap-3 lg:flex-row lg:flex-wrap lg:items-end">
      <DateRangePicker
        from={filters.from}
        to={filters.to}
        onChange={({ from, to }) => onChange({ from, to })}
        className="w-full sm:min-w-[28rem] lg:w-auto"
      />

      <Select
        label="Type"
        value={filters.type}
        onChange={(event) => onChange({ type: event.target.value })}
        className="w-full sm:w-40"
      >
        <option value="">All types</option>
        <option value="income">Income</option>
        <option value="expense">Expense</option>
      </Select>

      <Select
        label="Category"
        value={filters.category}
        onChange={(event) => onChange({ category: event.target.value })}
        className="w-full sm:w-52"
      >
        <option value="">All categories</option>
        <optgroup label="Income">
          {categories
            .filter((category) => category.type === 'income')
            .map((category) => (
              <option key={category.id} value={category.id}>
                {category.name}
              </option>
            ))}
        </optgroup>
        <optgroup label="Expense">
          {categories
            .filter((category) => category.type === 'expense')
            .map((category) => (
              <option key={category.id} value={category.id}>
                {category.name}
              </option>
            ))}
        </optgroup>
      </Select>

      {hasActive ? (
        <Button variant="ghost" size="sm" onClick={onReset} className="justify-self-start">
          <RotateCcw aria-hidden="true" className="size-4" />
          Reset
        </Button>
      ) : null}
    </div>
  )
}
