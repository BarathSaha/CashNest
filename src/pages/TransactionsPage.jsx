import { useEffect, useMemo, useState } from 'react'
import { ArrowDownToLine, ArrowLeftRight, RefreshCw, SearchX, Upload } from 'lucide-react'
import { useCurrency } from '../app/providers'
import { ErrorState } from '../components/data/ErrorState'
import { EmptyState } from '../components/data/EmptyState'
import { FilterChips } from '../components/data/FilterChips'
import { PageHeader } from '../components/layout/PageHeader'
import { Button } from '../components/ui/Button'
import { Skeleton } from '../components/ui/Skeleton'
import { TransactionsFilters } from '../features/transactions/TransactionsFilters'
import { TransactionsProvider } from '../features/transactions/TransactionsProvider'
import { TransactionsTable } from '../features/transactions/TransactionsTable'
import { CsvImportDialog } from '../features/transactions/CsvImportDialog'
import { useTransactions } from '../features/transactions/useTransactions'
import { usePagination } from '../hooks/usePagination'
import { useUrlFilters } from '../hooks/useUrlFilters'
import { filterTransactions, sortTransactions, summarizeTransactions } from '../utils/calculations'
import { formatCount, formatDateRange } from '../utils/formatters'
import { downloadCsv, exportTransactionsCsv } from '../utils/csv'

const FILTER_DEFAULTS = {
  q: '',
  from: '',
  to: '',
  category: '',
  type: '',
  sort: 'date',
  dir: 'desc',
  page: '1',
  size: '25',
}

const PAGE_SIZES = [10, 25, 50, 100]

function SummaryStrip({ summary, formatAmount }) {
  const netClass =
    summary.netMinor > 0 ? 'text-positive' : summary.netMinor < 0 ? 'text-negative' : 'text-ink'

  return (
    <section
      aria-label="Filtered ledger summary"
      className="grid grid-cols-2 gap-px border border-rule bg-rule lg:grid-cols-4"
    >
      <div className="bg-sheet p-4">
        <p className="text-xs font-medium text-ink-faint">Entries</p>
        <p className="nums mt-1 font-display text-xl font-semibold text-ink">
          {formatCount(summary.count)}
        </p>
      </div>
      <div className="bg-sheet p-4">
        <p className="text-xs font-medium text-ink-faint">Money in</p>
        <p className="nums mt-1 font-display text-xl font-semibold text-positive">
          {formatAmount(summary.incomeMinor)}
        </p>
      </div>
      <div className="bg-sheet p-4">
        <p className="text-xs font-medium text-ink-faint">Money out</p>
        <p className="nums mt-1 font-display text-xl font-semibold text-negative">
          {formatAmount(-summary.expenseMinor, { signed: true })}
        </p>
      </div>
      <div className="bg-sheet p-4">
        <p className="text-xs font-medium text-ink-faint">Net movement</p>
        <p className={`nums mt-1 font-display text-xl font-semibold ${netClass}`}>
          {formatAmount(summary.netMinor, { signed: true })}
        </p>
      </div>
    </section>
  )
}

function TransactionsSkeleton() {
  return (
    <div aria-busy="true" aria-live="polite">
      <span className="sr-only">Loading transactions</span>
      <div className="grid grid-cols-2 gap-px border border-rule bg-rule lg:grid-cols-4">
        {['entries', 'in', 'out', 'net'].map((key) => (
          <div key={key} className="bg-sheet p-4">
            <Skeleton className="h-3 w-16" />
            <Skeleton className="mt-2 h-6 w-24" />
          </div>
        ))}
      </div>

      <div className="mt-4 border border-rule bg-sheet p-4">
        <div className="flex flex-col gap-3 sm:flex-row">
          <Skeleton className="h-11 w-full max-w-sm" />
          <Skeleton className="h-11 w-44" />
        </div>
        <div className="mt-5 space-y-2">
          {['a', 'b', 'c', 'd', 'e', 'f'].map((key) => (
            <Skeleton key={key} className="h-12 w-full" />
          ))}
        </div>
      </div>
    </div>
  )
}

function TransactionsPageContent() {
  const {
    status,
    transactions,
    categories,
    categoryById,
    error,
    updateCategory,
    importTransactions,
    reload,
  } = useTransactions()
  const { filters, setFilters, resetFilters } = useUrlFilters(FILTER_DEFAULTS)
  const [selectedIds, setSelectedIds] = useState([])
  const [importOpen, setImportOpen] = useState(false)
  const { rateTable, formatAmount } = useCurrency()

  const page = Math.max(1, Number(filters.page) || 1)
  const requestedSize = Number(filters.size)
  const pageSize = PAGE_SIZES.includes(requestedSize) ? requestedSize : 25

  const filtered = useMemo(
    () => filterTransactions(transactions, filters, categoryById),
    [transactions, filters, categoryById],
  )

  const sorted = useMemo(
    () => sortTransactions(filtered, filters.sort, filters.dir, categoryById),
    [filtered, filters.sort, filters.dir, categoryById],
  )

  const summary = useMemo(() => summarizeTransactions(filtered), [filtered])

  const pagination = usePagination({ rows: sorted, page, pageSize })

  useEffect(() => {
    if (status === 'ready' && page !== pagination.currentPage) {
      setFilters({ page: String(pagination.currentPage) })
    }
  }, [status, page, pagination.currentPage, setFilters])

  const chips = useMemo(() => {
    const next = []
    if (filters.q) {
      next.push({
        key: 'q',
        label: `Search: ${filters.q.length > 32 ? `${filters.q.slice(0, 32)}…` : filters.q}`,
      })
    }
    if (filters.from || filters.to) {
      next.push({ key: 'date', label: formatDateRange(filters.from, filters.to) })
    }
    if (filters.category) {
      next.push({
        key: 'category',
        label: `Category: ${categoryById.get(filters.category)?.name ?? filters.category}`,
      })
    }
    if (filters.type) {
      next.push({
        key: 'type',
        label: `Type: ${filters.type === 'income' ? 'Income' : 'Expense'}`,
      })
    }
    return next
  }, [filters, categoryById])

  function handleFilterChange(patch) {
    setFilters({ ...patch, page: '1' })
  }

  function handleReset() {
    resetFilters()
    setSelectedIds([])
  }

  function handleRemoveChip(key) {
    if (key === 'date') setFilters({ from: '', to: '', page: '1' })
    else setFilters({ [key]: '', page: '1' })
  }

  function handleSort(nextSort, nextDirection) {
    setFilters({ sort: nextSort, dir: nextDirection, page: '1' })
  }

  function handlePageChange(nextPage) {
    setFilters({ page: String(nextPage) })
  }

  function handlePageSizeChange(nextSize) {
    setFilters({ size: String(nextSize), page: '1' })
  }

  function handleExport() {
    downloadCsv(
      exportTransactionsCsv(sorted, categoryById),
      `ledgerlens-transactions-${new Date().toISOString().slice(0, 10)}.csv`,
    )
  }

  const emptyState =
    transactions.length === 0 ? (
      <EmptyState
        icon={ArrowLeftRight}
        title="No transactions in the ledger"
        description="The demo seed did not load any rows. Reload the workspace to try again."
        action={
          <Button variant="secondary" onClick={reload}>
            Reload demo data
          </Button>
        }
      />
    ) : (
      <EmptyState
        icon={SearchX}
        title="No transactions match these filters"
        description="Try a wider date range, a different category, or a shorter search."
        action={
          <Button variant="secondary" onClick={handleReset}>
            Clear filters
          </Button>
        }
      />
    )

  return (
    <>
      <PageHeader
        title="Transactions"
        description="Every payment in and out, with its date, category, and amount on one line."
        actions={
          <>
            <Button
              variant="outline"
              size="sm"
              onClick={() => setImportOpen(true)}
              disabled={!rateTable}
            >
              <Upload aria-hidden="true" className="size-4" />
              Import CSV
            </Button>
            <Button
              variant="outline"
              size="sm"
              onClick={handleExport}
              disabled={status !== 'ready'}
            >
              <ArrowDownToLine aria-hidden="true" className="size-4" />
              Export CSV
            </Button>
            <Button variant="outline" size="sm" onClick={reload} loading={status === 'loading'}>
              {status === 'loading' ? null : <RefreshCw aria-hidden="true" className="size-4" />}
              Refresh
            </Button>
          </>
        }
      />

      {status === 'loading' ? (
        <TransactionsSkeleton />
      ) : status === 'error' ? (
        <ErrorState
          title="The ledger did not load"
          description={error ?? 'The demo data could not be read from this browser.'}
          action={
            <Button onClick={reload}>
              <RefreshCw aria-hidden="true" className="size-4" />
              Try again
            </Button>
          }
        />
      ) : (
        <>
          <SummaryStrip summary={summary} formatAmount={formatAmount} />

          {selectedIds.length > 0 ? (
            <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
              <p aria-live="polite" className="text-xs text-ink-muted">
                <span className="nums font-medium text-ink">{selectedIds.length}</span> selected
              </p>
              <Button variant="ghost" size="sm" onClick={() => setSelectedIds([])}>
                Clear selection
              </Button>
            </div>
          ) : null}

          {chips.length > 0 ? (
            <FilterChips
              chips={chips}
              onRemove={handleRemoveChip}
              onClearAll={handleReset}
              className="mt-3"
            />
          ) : null}

          <TransactionsTable
            transactions={pagination.pageRows}
            categories={categories}
            onUpdateCategory={updateCategory}
            searchValue={filters.q}
            onSearchChange={(value) => handleFilterChange({ q: value })}
            sortKey={filters.sort}
            sortDirection={filters.dir}
            onSortChange={handleSort}
            page={pagination.currentPage}
            pageSize={pagination.pageSize}
            totalRows={pagination.totalItems}
            onPageChange={handlePageChange}
            onPageSizeChange={handlePageSizeChange}
            selectedIds={selectedIds}
            onSelectionChange={setSelectedIds}
            toolbar={
              <TransactionsFilters
                filters={filters}
                categories={categories}
                onChange={handleFilterChange}
                onReset={handleReset}
              />
            }
            emptyState={emptyState}
          />
          <CsvImportDialog
            open={importOpen}
            onClose={() => setImportOpen(false)}
            categories={categories}
            rateTable={rateTable}
            onImport={importTransactions}
          />
        </>
      )}
    </>
  )
}

export default function TransactionsPage() {
  return (
    <TransactionsProvider>
      <TransactionsPageContent />
    </TransactionsProvider>
  )
}
