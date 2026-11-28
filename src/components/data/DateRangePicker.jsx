import { CalendarDays } from 'lucide-react'
import { Button } from '../ui/Button'
import { Input } from '../ui/Input'

export function DateRangePicker({ from = '', to = '', onChange, className }) {
  const invalid = Boolean(from && to && from > to)
  const error = invalid ? 'The start date must be on or before the end date.' : undefined

  function update(patch) {
    onChange?.({ from, to, ...patch })
  }

  return (
    <div className={className}>
      <div className="grid gap-3 sm:grid-cols-[minmax(0,1fr)_minmax(0,1fr)_auto] sm:items-end">
        <Input
          type="date"
          label="From"
          icon={CalendarDays}
          value={from}
          max={to || undefined}
          onChange={(event) => update({ from: event.target.value })}
        />
        <Input
          type="date"
          label="To"
          icon={CalendarDays}
          value={to}
          min={from || undefined}
          error={error}
          onChange={(event) => update({ to: event.target.value })}
        />
        {from || to ? (
          <Button
            variant="ghost"
            size="sm"
            className="justify-self-start sm:mb-0"
            onClick={() => onChange?.({ from: '', to: '' })}
          >
            Clear dates
          </Button>
        ) : null}
      </div>
    </div>
  )
}
