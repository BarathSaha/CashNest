import { useEffect, useMemo, useRef, useState } from 'react'
import { ArrowDown, ArrowUp, ChevronLeft, ChevronRight, ChevronsUpDown, Search } from 'lucide-react'
import { cn } from '../../utils/cn'
import { Button } from '../ui/Button'
import { Input } from '../ui/Input'

const ALIGN_CLASSES = {
  left: 'text-left',
  center: 'text-center',
  right: 'text-right',
}

function SelectionCheckbox({ checked, indeterminate = false, onChange, label }) {
  const ref = useRef(null)

  useEffect(() => {
    if (ref.current) ref.current.indeterminate = indeterminate
  }, [indeterminate])

  return (
    <label className="inline-flex size-11 cursor-pointer items-center justify-center rounded-[2px] hover:bg-surface-2">
      <input
        ref={ref}
        type="checkbox"
        checked={checked}
        onChange={onChange}
        className="size-4 accent-[var(--ll-primary)]"
      />
      <span className="sr-only">{label}</span>
    </label>
  )
}

export function DataTable({
  caption,
  columns = [],
  rows = [],
  rowKey = (row) => row.id,
  rowLabel = (row) => row.id,
  searchValue = '',
  onSearchChange,
  searchLabel = 'Search',
  searchPlaceholder = 'Search records',
  sortKey,
  sortDirection = 'asc',
  onSortChange,
  page = 1,
  pageSize = 25,
  totalRows,
  onPageChange,
  onPageSizeChange,
  pageSizeOptions = [10, 25, 50, 100],
  selectable = false,
  selectedIds,
  onSelectionChange,
  toolbar,
  emptyState,
  className,
}) {
  const [internalSelection, setInternalSelection] = useState(() => new Set())
  const isControlledSelection = selectedIds !== undefined
  const canSelect = selectable || isControlledSelection || Boolean(onSelectionChange)
  const selected = useMemo(
    () => new Set(isControlledSelection ? selectedIds : internalSelection),
    [internalSelection, isControlledSelection, selectedIds],
  )

  const total = Number.isFinite(totalRows) ? totalRows : rows.length
  const totalPages = Math.max(1, Math.ceil(total / pageSize))
  const currentPage = Math.min(Math.max(1, Number(page) || 1), totalPages)
  const startRow = total === 0 ? 0 : (currentPage - 1) * pageSize + 1
  const endRow = Math.min(currentPage * pageSize, total)
  const pageIds = rows.map(rowKey)
  const allPageSelected = pageIds.length > 0 && pageIds.every((id) => selected.has(id))
  const somePageSelected = pageIds.some((id) => selected.has(id))

  function commitSelection(nextSelection) {
    if (!isControlledSelection) setInternalSelection(nextSelection)
    onSelectionChange?.(Array.from(nextSelection))
  }

  function toggleAllOnPage() {
    const next = new Set(selected)
    if (allPageSelected) pageIds.forEach((id) => next.delete(id))
    else pageIds.forEach((id) => next.add(id))
    commitSelection(next)
  }

  function toggleRow(id) {
    const next = new Set(selected)
    if (next.has(id)) next.delete(id)
    else next.add(id)
    commitSelection(next)
  }

  function handleSort(column) {
    if (!onSortChange || !column.sortKey) return
    const nextDirection =
      sortKey === column.sortKey && sortDirection === 'asc' ? 'desc' : 'asc'
    onSortChange(column.sortKey, nextDirection)
  }

  return (
    <section className={cn('border border-rule bg-sheet', className)}>
      <div className="border-b border-rule p-4">
        <div className="flex flex-col gap-3 xl:flex-row xl:items-end xl:justify-between">
          {onSearchChange ? (
            <div className="w-full max-w-sm">
              <Input
                type="search"
                label={searchLabel}
                icon={Search}
                value={searchValue}
                onChange={(event) => onSearchChange(event.target.value)}
                placeholder={searchPlaceholder}
                autoComplete="off"
              />
            </div>
          ) : null}
          {toolbar ? <div className="min-w-0">{toolbar}</div> : null}
        </div>
      </div>

      {rows.length === 0 ? (
        <div className="p-4">{emptyState}</div>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full min-w-[56rem] border-collapse text-left text-sm">
            <caption className="sr-only">{caption}</caption>
            <thead>
              <tr className="border-b border-rule-strong bg-surface-2/55 text-xs text-ink-muted">
                {canSelect ? (
                  <th scope="col" className="w-12 px-0 py-1">
                    <SelectionCheckbox
                      checked={allPageSelected}
                      indeterminate={somePageSelected && !allPageSelected}
                      onChange={toggleAllOnPage}
                      label="Select all rows on this page"
                    />
                  </th>
                ) : null}
                {columns.map((column) => {
                  const isSorted = sortKey === column.sortKey
                  const SortIcon = isSorted
                    ? sortDirection === 'asc'
                      ? ArrowUp
                      : ArrowDown
                    : ChevronsUpDown

                  return (
                    <th
                      key={column.key}
                      scope="col"
                      aria-sort={
                        column.sortKey
                          ? isSorted
                            ? sortDirection === 'asc'
                              ? 'ascending'
                              : 'descending'
                            : 'none'
                          : undefined
                      }
                      className={cn(
                        'px-3 py-2.5 font-medium whitespace-nowrap',
                        ALIGN_CLASSES[column.align] ?? ALIGN_CLASSES.left,
                        column.headerClassName,
                      )}
                    >
                      {column.sortKey && onSortChange ? (
                        <button
                          type="button"
                          onClick={() => handleSort(column)}
                          aria-label={`Sort by ${column.header}`}
                          className={cn(
                            'inline-flex min-h-11 items-center gap-1.5 rounded-[2px] px-1 text-xs font-medium transition-colors hover:text-ink',
                            isSorted ? 'text-ink' : null,
                          )}
                        >
                          {column.header}
                          <SortIcon aria-hidden="true" className="size-3.5" />
                        </button>
                      ) : (
                        column.header
                      )}
                    </th>
                  )
                })}
              </tr>
            </thead>
            <tbody>
              {rows.map((row) => {
                const id = rowKey(row)
                const isSelected = selected.has(id)

                return (
                  <tr
                    key={id}
                    data-selected={isSelected || undefined}
                    className={cn(
                      'border-b border-rule/75 transition-colors last:border-b-0 hover:bg-surface-2/55',
                      isSelected ? 'bg-greenbar/75' : 'even:bg-greenbar/25',
                    )}
                  >
                    {canSelect ? (
                      <td className="w-12 px-0 py-0">
                        <SelectionCheckbox
                          checked={isSelected}
                          onChange={() => toggleRow(id)}
                          label={`Select ${rowLabel(row)}`}
                        />
                      </td>
                    ) : null}
                    {columns.map((column) => (
                      <td
                        key={column.key}
                        className={cn(
                          'px-3 py-2.5 align-middle',
                          ALIGN_CLASSES[column.align] ?? ALIGN_CLASSES.left,
                          column.className,
                        )}
                      >
                        {column.render ? column.render(row) : row[column.key]}
                      </td>
                    ))}
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>
      )}

      {total > 0 ? (
        <div className="flex flex-col gap-3 border-t border-rule px-4 py-3 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-xs text-ink-muted" aria-live="polite">
            Showing <span className="nums font-medium text-ink">{startRow}</span>–
            <span className="nums font-medium text-ink">{endRow}</span> of{' '}
            <span className="nums font-medium text-ink">{total}</span>
          </p>

          <div className="flex flex-wrap items-center gap-2">
            {onPageSizeChange ? (
              <label className="flex min-h-11 items-center gap-2 text-xs text-ink-muted">
                Rows
                <select
                  value={pageSize}
                  onChange={(event) => onPageSizeChange(Number(event.target.value))}
                  className="min-h-11 rounded-[3px] border border-rule-strong bg-sheet px-2 text-xs text-ink"
                >
                  {pageSizeOptions.map((size) => (
                    <option key={size} value={size}>
                      {size}
                    </option>
                  ))}
                </select>
              </label>
            ) : null}

            <Button
              variant="outline"
              size="sm"
              onClick={() => onPageChange?.(currentPage - 1)}
              disabled={currentPage <= 1 || !onPageChange}
            >
              <ChevronLeft aria-hidden="true" className="size-4" />
              Previous
            </Button>

            <span
              role="status"
              aria-label={`Page ${currentPage} of ${totalPages}`}
              className="px-1 text-xs text-ink-muted"
            >
              Page <span className="nums font-medium text-ink">{currentPage}</span> of{' '}
              <span className="nums font-medium text-ink">{totalPages}</span>
            </span>

            <Button
              variant="outline"
              size="sm"
              onClick={() => onPageChange?.(currentPage + 1)}
              disabled={currentPage >= totalPages || !onPageChange}
            >
              Next
              <ChevronRight aria-hidden="true" className="size-4" />
            </Button>
          </div>
        </div>
      ) : null}
    </section>
  )
}
