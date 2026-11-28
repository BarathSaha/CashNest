import { useCallback, useEffect, useMemo, useReducer } from 'react'
import * as mockApi from '../../services/mockApi'
import { TransactionsContext } from './TransactionsContext'
import { initialTransactionsState, transactionsReducer } from './transactionsReducer'

export function TransactionsProvider({ children }) {
  const [state, dispatch] = useReducer(transactionsReducer, initialTransactionsState)

  const load = useCallback(async () => {
    dispatch({ type: 'LOAD_START' })
    try {
      const [transactions, categories] = await Promise.all([
        mockApi.getTransactions(),
        mockApi.getCategories(),
      ])
      dispatch({ type: 'LOAD_SUCCESS', transactions, categories })
    } catch (error) {
      dispatch({
        type: 'LOAD_ERROR',
        error: error instanceof Error ? error.message : 'The demo ledger could not be loaded.',
      })
    }
  }, [])

  useEffect(() => {
    load()
  }, [load])

  const updateCategory = useCallback(
    async (transactionId, categoryId) => {
      const transaction = state.transactions.find((row) => row.id === transactionId)
      const category = state.categories.find((row) => row.id === categoryId)

      if (!transaction) throw new Error('That transaction no longer exists.')
      if (!category) throw new Error('Choose a valid category.')
      if (category.type !== transaction.type) {
        throw new Error('The category must match the transaction type.')
      }

      const previousCategoryId = transaction.categoryId
      if (previousCategoryId === categoryId) return

      dispatch({ type: 'UPDATE_CATEGORY', transactionId, categoryId })
      try {
        await mockApi.updateTransactionCategory(transactionId, categoryId)
      } catch (error) {
        dispatch({ type: 'UPDATE_CATEGORY', transactionId, categoryId: previousCategoryId })
        throw error
      }
    },
    [state.categories, state.transactions],
  )

  const importTransactions = useCallback(async (rows) => {
    const imported = await mockApi.importTransactions(rows)
    dispatch({ type: 'IMPORT_TRANSACTIONS', transactions: imported })
    return imported
  }, [])

  const categoryById = useMemo(
    () => new Map(state.categories.map((category) => [category.id, category])),
    [state.categories],
  )

  const value = useMemo(
    () => ({
      ...state,
      categoryById,
      updateCategory,
      importTransactions,
      reload: load,
    }),
    [state, categoryById, updateCategory, importTransactions, load],
  )

  return <TransactionsContext.Provider value={value}>{children}</TransactionsContext.Provider>
}
