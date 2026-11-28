import { useMemo } from 'react'
import { Minus, Plus } from 'lucide-react'
import { useCurrency } from '../../app/providers'
import { DataTable } from '../../components/data/DataTable'
import { Badge } from '../../components/ui/Badge'
import { signedAmountMinor } from '../../utils/calculations'
import { formatDate } from '../../utils/formatters'
import { CategoryCell } from './CategoryCell'

export function TransactionsTable({
  transactions,
  categories,
  onUpdateCategory,
  searchValue,
  onSearchChange,
  sortKey,
  sortDirection,
  onSortChange,
  page,
  pageSize,
  totalRows,
  onPageChange,
  onPageSizeChange,
  selectedIds,
  onSelectionChange,
  toolbar,
  emptyState,
}) {
  const { formatAmount } = useCurrency()
  const categoriesByType = useMemo(
    () => ({
      income: categories.filter((category) => category.type === 'income'),
      expense: categories.filter((category) => category.type === 'expense'),
    }),
    [categories],
  )

  const columns = useMemo(
    () => [
      {
        key: 'date',
        header: 'Date',
        sortKey: 'date',
        headerClassName: 'w-32',
        render: (transaction) => (
          <span className="nums whitespace-nowrap text-ink-muted">
            {formatDate(transaction.date)}
          </span>
        ),
      },
      {
        key: 'payee',
        header: 'Payee',
        sortKey: 'payee',
        render: (transaction) => (
          <div className="min-w-44">
            <p className="font-medium text-ink">{transaction.payee}</p>
            <p className="mt-0.5 max-w-64 truncate text-xs text-ink-muted">
              {transaction.description}
            </p>
          </div>
        ),
      },
      {
        key: 'category',
        header: 'Category',
        sortKey: 'category',
        render: (transaction) => (
          <CategoryCell
            transaction={transaction}
            categories={categoriesByType[transaction.type] ?? []}
            onUpdate={onUpdateCategory}
          />
        ),
      },
      {
        key: 'type',
        header: 'Type',
        sortKey: 'type',
        render: (transaction) => (
          <Badge
            variant={transaction.type === 'income' ? 'positive' : 'negative'}
            icon={transaction.type === 'income' ? Plus : Minus}
          >
            {transaction.type === 'income' ? 'Income' : 'Expense'}
          </Badge>
        ),
      },
      {
        key: 'amount',
        header: 'Amount',
        sortKey: 'amount',
        align: 'right',
        render: (transaction) => (
          <span
            className={
              transaction.type === 'income'
                ? 'nums font-medium whitespace-nowrap text-positive'
                : 'nums font-medium whitespace-nowrap text-negative'
            }
          >
            {formatAmount(signedAmountMinor(transaction), {
              sourceCurrency: transaction.currency,
              signed: true,
            })}
          </span>
        ),
      },
      {
        key: 'account',
        header: 'Account',
        sortKey: 'account',
        render: (transaction) => (
          <span className="whitespace-nowrap text-xs text-ink-muted">{transaction.account}</span>
        ),
      },
    ],
    [categoriesByType, formatAmount, onUpdateCategory],
  )

  return (
    <DataTable
      caption="Transactions ledger"
      columns={columns}
      rows={transactions}
      rowKey={(transaction) => transaction.id}
      rowLabel={(transaction) => `${transaction.payee} on ${formatDate(transaction.date)}`}
      searchValue={searchValue}
      onSearchChange={onSearchChange}
      searchLabel="Search transactions"
      searchPlaceholder="Payee, note, category, or account"
      sortKey={sortKey}
      sortDirection={sortDirection}
      onSortChange={onSortChange}
      page={page}
      pageSize={pageSize}
      totalRows={totalRows}
      onPageChange={onPageChange}
      onPageSizeChange={onPageSizeChange}
      selectable
      selectedIds={selectedIds}
      onSelectionChange={onSelectionChange}
      toolbar={toolbar}
      emptyState={emptyState}
    />
  )
}
