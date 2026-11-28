import { AlertTriangle, CheckCircle2, CircleAlert, Pencil } from 'lucide-react'
import { Button } from '../../components/ui/Button'
import { useCurrency } from '../../app/providers'

const ALERT_PRESENTATION = {
  healthy: {
    label: 'On track',
    detail: 'Below the alert threshold',
    icon: CheckCircle2,
    className: 'text-positive',
    barClass: 'bg-positive',
  },
  warning: {
    label: 'Approaching limit',
    detail: '80% or more of the budget used',
    icon: AlertTriangle,
    className: 'text-warning',
    barClass: 'bg-warning',
  },
  limit: {
    label: 'Budget reached',
    detail: 'At or above 100% of the budget',
    icon: CircleAlert,
    className: 'text-negative',
    barClass: 'bg-negative',
  },
}

export function BudgetProgress({ budget, onEdit }) {
  const { formatAmount } = useCurrency()
  const alert = ALERT_PRESENTATION[budget.alertLevel]
  const AlertIcon = alert.icon
  const overBudget = budget.overByMinor > 0

  return (
    <article className="border border-rule bg-sheet p-4 sm:p-5">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h2 className="font-display text-lg font-semibold text-ink">{budget.name}</h2>
          <p className={`mt-1 flex items-center gap-1.5 text-xs font-medium ${alert.className}`}>
            <AlertIcon aria-hidden="true" className="size-4" />
            {alert.label}
          </p>
        </div>
        <Button
          variant="ghost"
          size="sm"
          aria-label={`Adjust ${budget.name} monthly budget`}
          onClick={onEdit}
        >
          <Pencil aria-hidden="true" className="size-4" />
          Adjust
        </Button>
      </div>

      <div className="mt-5 flex items-baseline justify-between gap-3">
        <p className="nums text-sm font-semibold text-ink">
          {formatAmount(budget.spentMinor)} spent
        </p>
        <p className="nums text-xs text-ink-muted">
          of {formatAmount(budget.amountMinor)}
        </p>
      </div>
      <div
        role="progressbar"
        aria-label={`${budget.name} monthly budget`}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={budget.progressPercent}
        aria-valuetext={`${budget.percentUsed}% used. ${formatAmount(budget.spentMinor)} spent of ${formatAmount(budget.amountMinor)}. ${alert.detail}.`}
        className="mt-2 h-3 overflow-hidden border border-rule bg-surface-2"
      >
        <div
          className={`h-full transition-[width] ${alert.barClass}`}
          style={{ width: `${budget.progressPercent}%` }}
        />
      </div>
      <p className="mt-2 flex flex-wrap items-center justify-between gap-2 text-xs">
        <span className="nums font-medium text-ink">{budget.percentUsed}% used</span>
        <span className={overBudget ? 'font-medium text-negative' : 'text-ink-muted'}>
          {overBudget
            ? `Over by ${formatAmount(budget.overByMinor)}`
            : `${formatAmount(budget.remainingMinor)} remaining`}
        </span>
      </p>
      {budget.alertLevel === 'warning' ? (
        <p className="sr-only" role="status">{budget.name} has reached the 80% budget alert.</p>
      ) : null}
      {budget.alertLevel === 'limit' ? (
        <p className="sr-only" role="status">{budget.name} has reached or exceeded its 100% budget limit.</p>
      ) : null}
    </article>
  )
}
