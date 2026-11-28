import { useEffect, useMemo, useState } from 'react'
import { AlertTriangle, ArrowDownRight, ArrowUpRight, RefreshCw, Wallet } from 'lucide-react'
import { useCurrency } from '../app/providers'
import { ErrorState } from '../components/data/ErrorState'
import { PageHeader } from '../components/layout/PageHeader'
import { Button } from '../components/ui/Button'
import { Skeleton } from '../components/ui/Skeleton'
import { CashFlowChart } from '../features/overview/CashFlowChart'
import { CategoryDonut } from '../features/overview/CategoryDonut'
import { OverdueList } from '../features/overview/OverdueList'
import { StatCard } from '../features/overview/StatCard'
import { TopCategories } from '../features/overview/TopCategories'
import * as mockApi from '../services/mockApi'
import {
  selectCashFlowByMonth,
  selectCashFlowTotals,
  selectExpenseBreakdown,
  selectOverdueInvoices,
  selectOverviewMetrics,
  selectTopCategories,
} from '../features/overview/selectors'

export default function OverviewPage() {
  const { formatAmount } = useCurrency()
  const [data, setData] = useState(null)
  const [status, setStatus] = useState('loading')
  const [error, setError] = useState(null)
  const [reloadKey, setReloadKey] = useState(0)

  useEffect(() => {
    let active = true
    setStatus('loading')
    setError(null)

    Promise.all([
      mockApi.getTransactions(),
      mockApi.getCategories(),
      mockApi.getInvoices(),
      mockApi.getRates(),
    ])
      .then(([transactions, categories, invoices, rates]) => {
        if (active) {
          setData({ transactions, categories, invoices, rates })
          setStatus('ready')
        }
      })
      .catch((loadError) => {
        if (active) {
          setError(
            loadError instanceof Error
              ? loadError.message
              : 'The overview data could not be loaded.',
          )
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
  const metrics = useMemo(
    () =>
      data ? selectOverviewMetrics(data.transactions, data.invoices, today, data.rates) : null,
    [data, today],
  )
  const cashFlow = useMemo(
    () => (data ? selectCashFlowByMonth(data.transactions, today) : []),
    [data, today],
  )
  const cashFlowTotals = useMemo(() => selectCashFlowTotals(cashFlow), [cashFlow])
  const expenseBreakdown = useMemo(
    () => (data ? selectExpenseBreakdown(data.transactions, categoriesById, today) : []),
    [data, categoriesById, today],
  )
  const overdueInvoices = useMemo(
    () => (data ? selectOverdueInvoices(data.invoices, today, 5) : []),
    [data, today],
  )
  const topCategories = useMemo(
    () => (data ? selectTopCategories(data.transactions, categoriesById, today) : []),
    [data, categoriesById, today],
  )

  if (status === 'loading') {
    return (
      <>
        <PageHeader
          title="Overview"
          description="A clear view of your cash flow and what is owed."
        />
        <div aria-busy="true" aria-live="polite">
          <span className="sr-only">Loading your financial overview</span>
          <div className="grid gap-px border border-rule bg-rule sm:grid-cols-2 xl:grid-cols-4">
            {['income', 'expenses', 'net', 'overdue'].map((key) => (
              <div key={key} className="bg-sheet p-5">
                <Skeleton className="h-3 w-24" />
                <Skeleton className="mt-3 h-8 w-36" />
                <Skeleton className="mt-3 h-3 w-28" />
              </div>
            ))}
          </div>
          <Skeleton className="mt-5 h-80 w-full" />
        </div>
      </>
    )
  }

  if (status === 'error') {
    return (
      <>
        <PageHeader
          title="Overview"
          description="A clear view of your cash flow and what is owed."
        />
        <ErrorState
          title="The overview could not load"
          description={error}
          action={
            <Button onClick={() => setReloadKey((key) => key + 1)}>
              <RefreshCw aria-hidden="true" className="size-4" />
              Try again
            </Button>
          }
        />
      </>
    )
  }

  return (
    <>
      <PageHeader
        title="Overview"
        description="A clear view of this month’s cash flow, spending patterns, and overdue invoices."
      />
      <section
        aria-label="This month's summary"
        className="grid gap-px border border-rule bg-rule sm:grid-cols-2 xl:grid-cols-4"
      >
        <StatCard
          label="Income this month"
          value={formatAmount(metrics.incomeMinor, { signed: true })}
          detail="Money received"
          icon={ArrowUpRight}
          tone="positive"
        />
        <StatCard
          label="Expenses this month"
          value={formatAmount(-metrics.expenseMinor, { signed: true })}
          detail="Money spent"
          icon={ArrowDownRight}
          tone="negative"
        />
        <StatCard
          label="Net cash flow"
          value={formatAmount(metrics.netMinor, { signed: true })}
          detail="Income minus expenses"
          icon={Wallet}
          tone={metrics.netMinor < 0 ? 'negative' : 'positive'}
        />
        <StatCard
          label="Overdue invoices"
          value={formatAmount(metrics.overdueMinor)}
          detail={`${metrics.overdueCount} ${metrics.overdueCount === 1 ? 'invoice' : 'invoices'} need attention`}
          icon={AlertTriangle}
          tone={metrics.overdueCount > 0 ? 'warning' : 'neutral'}
        />
      </section>

      <div className="mt-5 grid gap-5 xl:grid-cols-[minmax(0,1.7fr)_minmax(18rem,1fr)]">
        <CashFlowChart data={cashFlow} totals={cashFlowTotals} />
        <OverdueList invoices={overdueInvoices} />
      </div>

      <div className="mt-5 grid gap-5 lg:grid-cols-2">
        <CategoryDonut
          data={expenseBreakdown.categories ?? []}
          totalMinor={expenseBreakdown.totalMinor ?? 0}
        />
        <TopCategories categories={topCategories} />
      </div>
    </>
  )
}
