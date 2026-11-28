export function createInitialInvoiceState() {
  return {
    lineItems: [{ id: 'line-new-1', description: '', quantity: '1', unitPriceInput: '' }],
    taxRateInput: '0',
    discountInput: '0',
    nextLineId: 2,
  }
}

export function invoiceReducer(state, action) {
  switch (action.type) {
    case 'ADD_LINE':
      return {
        ...state,
        lineItems: [
          ...state.lineItems,
          {
            id: `line-new-${state.nextLineId}`,
            description: '',
            quantity: '1',
            unitPriceInput: '',
          },
        ],
        nextLineId: state.nextLineId + 1,
      }
    case 'UPDATE_LINE':
      if (!['description', 'quantity', 'unitPriceInput'].includes(action.field)) return state
      return {
        ...state,
        lineItems: state.lineItems.map((item) =>
          item.id === action.lineId ? { ...item, [action.field]: action.value } : item,
        ),
      }
    case 'REMOVE_LINE':
      if (state.lineItems.length <= 1) return state
      return {
        ...state,
        lineItems: state.lineItems.filter((item) => item.id !== action.lineId),
      }
    case 'SET_TAX_RATE':
      return { ...state, taxRateInput: action.value }
    case 'SET_DISCOUNT':
      return { ...state, discountInput: action.value }
    default:
      return state
  }
}
