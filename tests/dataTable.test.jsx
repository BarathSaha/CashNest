import { useState } from 'react'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import { DataTable } from '../src/components/data/DataTable'

const rows = [
  { id: 'a', name: 'Alpha', amount: 300 },
  { id: 'b', name: 'Bravo', amount: 100 },
  { id: 'c', name: 'Charlie', amount: 200 },
]

const columns = [
  { key: 'name', header: 'Name', sortKey: 'name' },
  { key: 'amount', header: 'Amount', sortKey: 'amount', align: 'right' },
]

function SelectionHarness() {
  const [selectedIds, setSelectedIds] = useState([])

  return (
    <DataTable
      caption="Test rows"
      columns={columns}
      rows={rows}
      rowLabel={(row) => row.name}
      selectable
      selectedIds={selectedIds}
      onSelectionChange={setSelectedIds}
    />
  )
}

function PaginationHarness() {
  const [page, setPage] = useState(1)

  return (
    <DataTable
      caption="Test rows"
      columns={columns}
      rows={rows.slice(0, 2)}
      page={page}
      pageSize={2}
      totalRows={3}
      onPageChange={setPage}
      onPageSizeChange={() => {}}
    />
  )
}

describe('DataTable', () => {
  it('reports search and sort changes', async () => {
    const user = userEvent.setup()
    const onSearchChange = vi.fn()
    const onSortChange = vi.fn()

    render(
      <DataTable
        caption="Test rows"
        columns={columns}
        rows={rows}
        searchValue=""
        onSearchChange={onSearchChange}
        onSortChange={onSortChange}
      />,
    )

    await user.type(screen.getByLabelText('Search'), 'alp')
    expect(onSearchChange).toHaveBeenCalled()

    await user.click(screen.getByRole('button', { name: 'Sort by Name' }))
    expect(onSortChange).toHaveBeenCalledWith('name', 'asc')
  })

  it('selects individual rows and all rows on the page', async () => {
    const user = userEvent.setup()
    render(<SelectionHarness />)

    await user.click(screen.getByLabelText('Select Alpha'))
    expect(screen.getByLabelText('Select Alpha')).toBeChecked()
    expect(screen.getByLabelText('Select Bravo')).not.toBeChecked()

    await user.click(screen.getByLabelText('Select all rows on this page'))
    expect(screen.getByLabelText('Select Alpha')).toBeChecked()
    expect(screen.getByLabelText('Select Bravo')).toBeChecked()
    expect(screen.getByLabelText('Select Charlie')).toBeChecked()
  })

  it('moves between pages', async () => {
    const user = userEvent.setup()
    render(<PaginationHarness />)

    expect(screen.getByRole('status', { name: 'Page 1 of 2' })).toBeInTheDocument()
    await user.click(screen.getByRole('button', { name: 'Next' }))
    expect(screen.getByRole('status', { name: 'Page 2 of 2' })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Next' })).toBeDisabled()
  })
})
