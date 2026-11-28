import { useEffect, useMemo, useState } from 'react'
import { Download, RefreshCw } from 'lucide-react'
import { ErrorState } from '../components/data/ErrorState'
import { PageHeader } from '../components/layout/PageHeader'
import { Button } from '../components/ui/Button'
import { Select } from '../components/ui/Select'
import { Skeleton } from '../components/ui/Skeleton'
import { useCurrency } from '../app/providers'
import { CategoryBreakdown } from '../features/reports/CategoryBreakdown'
import { ComparisonChart } from '../features/reports/ComparisonChart'
import { selectReportData } from '../features/reports/reportSelectors'
import { useUrlFilters } from '../hooks/useUrlFilters'
import * as mockApi from '../services/mockApi'
import { downloadCsv, exportReportCsv } from '../utils/csv'

const REPORT_FILTER_DEFAULTS = { period: 'monthly' }

function ReportSummary({ report, formatAmount }) {
  const toneClass = {
    positive: 'text-positive',
    negative: 'text-negative',
  }
  const items = [
    { label: 'Income', amount: report.totalIncomeMinor, sign: 'positive', signed: false },
    { label: 'Expenses', amount: -report.totalExpenseMinor, sign: 'negative', signed: true },
    {
      label: 'Net movement',
      amount: report.netMinor,
      sign: report.netMinor < 0 ? 'negative' : 'positive',
      signed: true,
    },
  ]

  return (
    <section
      aria-label="Report totals"
      className="grid gap-px border border-rule bg-rule sm:grid-cols-3"
    >
      {items.map((item) => (
        <div key={item.label} className="bg-sheet p-4 sm:p-5">
          <p className="text-xs font-medium text-ink-faint">{item.label}</p>
          <p className={`nums mt-1 font-display text-xl font-semibold ${toneClass[item.sign]}`}>
            {formatAmount(item.amount, { signed: item.signed })}
          </p>
        </div>
      ))}
    </section>
  )
}

export default function ReportsPage() {
  const [data, setData] = useState(null)
  const [status, setStatus] = useState('loading')
  const [error, setError] = useState(null)
  const [reloadKey, setReloadKey] = useState(0)
  const { currency, formatAmount, convertAmount } = useCurrency()
  const { filters, setFilters } = useUrlFilters(REPORT_FILTER_DEFAULTS)
  const period = filters.period === 'quarterly' ? 'quarterly' : 'monthly'

  useEffect(() => {
    let active = true
    setStatus('loading')
    setError(null)
    Promise.all([mockApi.getTransactions(), mockApi.getCategories()])
      .then(([transactions, categories]) => {
        if (active) {
          setData({ transactions, categories })
          setStatus('ready')
        }
      })
      .catch((loadError) => {
        if (active) {
          setError(loadError instanceof Error ? loadError.message : 'Reports could not be loaded.')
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
  const report = useMemo(
    () => (data ? selectReportData(data.transactions, categoriesById, period, today) : null),
    [data, categoriesById, period, today],
  )

  function handleExport() {
    if (!report) return
    downloadCsv(exportReportCsv(report), `ledgerlens-${period}-report.csv`)
  }

  return (
    <>
      <PageHeader
        title="Reports"
        description="Compare income and spending over time, then see which categories account for expenses."
        actions={
          status === 'ready' ? (
            <Button variant="outline" onClick={handleExport}>
              <Download aria-hidden="true" className="size-4" />
              Export CSV
            </Button>
          ) : null
        }
      />

      {status === 'loading' ? (
        <div aria-busy="true" aria-live="polite">
          <span className="sr-only">Loading reports</span>
          <Skeleton className="h-11 w-full max-w-56" />
          <div className="mt-4 grid gap-4 lg:grid-cols-2">
            <Skeleton className="h-80 w-full" />
            <Skeleton className="h-80 w-full" />
          </div>
        </div>
      ) : status === 'error' ? (
        <ErrorState
          title="Reports could not load"
          description={error}
          action={
            <Button onClick={() => setReloadKey((key) => key + 1)}>
              <RefreshCw aria-hidden="true" className="size-4" />
              Try again
            </Button>
          }
        />
      ) : (
        <>
          <div className="mb-4 max-w-56">
            <Select
              label="Comparison period"
              value={period}
              onChange={(event) => setFilters({ period: event.target.value })}
            >
              <option value="monthly">Monthly · last 6 months</option>
              <option value="quarterly">Quarterly · last 4 quarters</option>
            </Select>
          </div>

          <ReportSummary report={report} formatAmount={formatAmount} />

          <div className="mt-5 grid min-w-0 gap-5 xl:grid-cols-2">
            <ComparisonChart
              periods={report.periods}
              period={period}
              formatAmount={formatAmount}
              convertAmount={convertAmount}
              currency={currency}
            />
            <CategoryBreakdown
              categories={report.categories}
              totalMinor={report.totalExpenseMinor}
              formatAmount={formatAmount}
            />
          </div>
        </>
      )}
    </>
  )
}
