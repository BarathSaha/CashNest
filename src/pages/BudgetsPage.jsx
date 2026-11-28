import { useEffect, useMemo, useState } from 'react'
import { AlertTriangle, RefreshCw, Wallet } from 'lucide-react'
import { EmptyState } from '../components/data/EmptyState'
import { ErrorState } from '../components/data/ErrorState'
import { PageHeader } from '../components/layout/PageHeader'
import { Button } from '../components/ui/Button'
import { Skeleton } from '../components/ui/Skeleton'
import { BudgetForm } from '../features/budgets/BudgetForm'
import { BudgetProgress } from '../features/budgets/BudgetProgress'
import { selectBudgetProgress, summarizeBudgetAlerts } from '../features/budgets/selectors'
import * as mockApi from '../services/mockApi'

export default function BudgetsPage() {
  const [data, setData] = useState(null)
  const [status, setStatus] = useState('loading')
  const [error, setError] = useState(null)
  const [reloadKey, setReloadKey] = useState(0)
  const [editingBudgetId, setEditingBudgetId] = useState(null)

  useEffect(() => {
    let active = true
    setStatus('loading')
    setError(null)
    Promise.all([mockApi.getBudgets(), mockApi.getTransactions(), mockApi.getCategories()])
      .then(([budgets, transactions, categories]) => {
        if (active) {
          setData({ budgets, transactions, categories })
          setStatus('ready')
        }
      })
      .catch((loadError) => {
        if (active) {
          setError(loadError instanceof Error ? loadError.message : 'Budgets could not be loaded.')
          setStatus('error')
        }
      })

    return () => {
      active = false
    }
  }, [reloadKey])

  const categoriesById = useMemo(
    () => new Map((data?.categories ?? []).map((category) => [category.id, category])),
    [data?.categories],
  )
  const today = useMemo(() => new Date(), [])
  const budgets = useMemo(
    () =>
      data ? selectBudgetProgress(data.budgets, data.transactions, categoriesById, today) : [],
    [data, categoriesById, today],
  )
  const alerts = useMemo(() => summarizeBudgetAlerts(budgets), [budgets])
  const editingBudget = budgets.find((budget) => budget.id === editingBudgetId) ?? null

  async function saveBudget(budgetId, amountMinor) {
    const updated = await mockApi.updateBudget(budgetId, amountMinor)
    setData((current) => ({
      ...current,
      budgets: current.budgets.map((budget) => (budget.id === budgetId ? updated : budget)),
    }))
  }

  return (
    <>
      <PageHeader
        title="Budgets"
        description="Track this month’s category spending against your limits, with clear warnings before and at the limit."
      />

      {status === 'loading' ? (
        <div aria-busy="true" aria-live="polite">
          <span className="sr-only">Loading budgets</span>
          <Skeleton className="h-20 w-full" />
          <div className="mt-4 grid gap-4 md:grid-cols-2">
            <Skeleton className="h-48 w-full" />
            <Skeleton className="h-48 w-full" />
          </div>
        </div>
      ) : status === 'error' ? (
        <ErrorState
          title="Budgets could not load"
          description={error}
          action={
            <Button onClick={() => setReloadKey((key) => key + 1)}>
              <RefreshCw aria-hidden="true" className="size-4" />
              Try again
            </Button>
          }
        />
      ) : budgets.length === 0 ? (
        <EmptyState
          icon={Wallet}
          title="No budgets set"
          description="There are no category budgets in the demo data yet."
        />
      ) : (
        <>
          <section
            aria-label="Budget alert summary"
            className="flex flex-col gap-3 border border-rule bg-sheet p-4 sm:flex-row sm:items-center sm:justify-between sm:px-5"
          >
            <div className="flex items-start gap-3">
              <span className="flex size-10 shrink-0 items-center justify-center border border-warning/30 bg-warning-soft text-warning">
                <AlertTriangle aria-hidden="true" className="size-5" />
              </span>
              <div>
                <h2 className="font-display font-semibold text-ink">Monthly budget alerts</h2>
                <p className="mt-1 text-sm text-ink-muted">
                  {alerts.count === 0
                    ? 'All tracked categories are below their alert thresholds.'
                    : `${alerts.approaching} approaching 80% · ${alerts.reached} at or above 100%`}
                </p>
              </div>
            </div>
            <p aria-live="polite" className="nums text-sm font-medium text-ink">
              {alerts.count} {alerts.count === 1 ? 'alert' : 'alerts'}
            </p>
          </section>

          <div className="mt-4 grid gap-4 md:grid-cols-2">
            {budgets.map((budget) => (
              <BudgetProgress
                key={budget.id}
                budget={budget}
                onEdit={() => setEditingBudgetId(budget.id)}
              />
            ))}
          </div>

          <BudgetForm
            budget={editingBudget}
            open={Boolean(editingBudget)}
            onClose={() => setEditingBudgetId(null)}
            onSave={saveBudget}
          />
        </>
      )}
    </>
  )
}
