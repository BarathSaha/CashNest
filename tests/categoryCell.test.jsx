import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import { CategoryCell } from '../src/features/transactions/CategoryCell'

const transaction = {
  id: 'txn-1',
  date: '2026-01-02',
  payee: 'Adobe',
  categoryId: 'software',
  type: 'expense',
}

const categories = [
  { id: 'software', name: 'Software', type: 'expense', color: '#1C4B66' },
  { id: 'travel', name: 'Travel', type: 'expense', color: '#346D88' },
]

describe('CategoryCell', () => {
  it('updates the category through the provided handler', async () => {
    const user = userEvent.setup()
    const onUpdate = vi.fn().mockResolvedValue(undefined)

    render(
      <CategoryCell transaction={transaction} categories={categories} onUpdate={onUpdate} />,
    )

    await user.selectOptions(
      screen.getByLabelText('Category for Adobe on Jan 2, 2026'),
      'travel',
    )

    await waitFor(() => expect(onUpdate).toHaveBeenCalledWith('txn-1', 'travel'))
  })

  it('only offers categories that match the transaction type', () => {
    render(
      <CategoryCell
        transaction={transaction}
        categories={[...categories, { id: 'client-work', name: 'Client Work', type: 'income' }]}
        onUpdate={vi.fn()}
      />,
    )

    const select = screen.getByLabelText('Category for Adobe on Jan 2, 2026')
    expect(select).toHaveTextContent('Software')
    expect(select).toHaveTextContent('Travel')
    expect(select).not.toHaveTextContent('Client Work')
  })
})
