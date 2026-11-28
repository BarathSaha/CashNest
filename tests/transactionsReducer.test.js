import { describe, expect, it } from 'vitest'
import {
  initialTransactionsState,
  transactionsReducer,
} from '../src/features/transactions/transactionsReducer.js'

const transactions = [
  { id: 'txn-1', categoryId: 'software', type: 'expense' },
  { id: 'txn-2', categoryId: 'travel', type: 'expense' },
]

describe('transactionsReducer', () => {
  it('moves from loading to ready with seed data', () => {
    const loading = transactionsReducer(initialTransactionsState, { type: 'LOAD_START' })
    const ready = transactionsReducer(loading, {
      type: 'LOAD_SUCCESS',
      transactions,
      categories: [{ id: 'software', type: 'expense' }],
    })

    expect(ready.status).toBe('ready')
    expect(ready.transactions).toEqual(transactions)
    expect(ready.categories).toHaveLength(1)
    expect(ready.error).toBeNull()
  })

  it('records an error and can recover', () => {
    const failed = transactionsReducer(initialTransactionsState, {
      type: 'LOAD_ERROR',
      error: 'Network failed',
    })
    expect(failed.status).toBe('error')
    expect(failed.error).toBe('Network failed')

    const retrying = transactionsReducer(failed, { type: 'LOAD_START' })
    expect(retrying.status).toBe('loading')
    expect(retrying.error).toBeNull()
  })

  it('updates only the matching transaction category', () => {
    const ready = {
      ...initialTransactionsState,
      status: 'ready',
      transactions,
      categories: [],
    }
    const updated = transactionsReducer(ready, {
      type: 'UPDATE_CATEGORY',
      transactionId: 'txn-1',
      categoryId: 'office',
    })

    expect(updated.transactions[0].categoryId).toBe('office')
    expect(updated.transactions[1].categoryId).toBe('travel')
  })

  it('appends imported ledger rows without replacing existing rows', () => {
    const imported = [{ id: 'import-1', categoryId: 'office', type: 'expense' }]
    const ready = { ...initialTransactionsState, status: 'ready', transactions }
    const updated = transactionsReducer(ready, {
      type: 'IMPORT_TRANSACTIONS',
      transactions: imported,
    })

    expect(updated.transactions).toEqual([...transactions, ...imported])
  })
})
