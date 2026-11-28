export const initialTransactionsState = {
  status: 'loading',
  transactions: [],
  categories: [],
  error: null,
}

export function transactionsReducer(state, action) {
  switch (action.type) {
    case 'LOAD_START':
      return { ...state, status: 'loading', error: null }
    case 'LOAD_SUCCESS':
      return {
        ...state,
        status: 'ready',
        transactions: action.transactions,
        categories: action.categories,
        error: null,
      }
    case 'LOAD_ERROR':
      return { ...state, status: 'error', error: action.error }
    case 'UPDATE_CATEGORY':
      return {
        ...state,
        transactions: state.transactions.map((transaction) =>
          transaction.id === action.transactionId
            ? { ...transaction, categoryId: action.categoryId }
            : transaction,
        ),
      }
    case 'IMPORT_TRANSACTIONS':
      return {
        ...state,
        transactions: [...state.transactions, ...action.transactions],
      }
    default:
      return state
  }
}
