import { sumMoney } from '../../utils/money'

export function selectBudgetProgress(budgets, transactions, categoriesById, today = new Date()) {
  const month = `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, '0')}`
  const spendingByCategory = new Map()

  for (const transaction of transactions) {
    if (transaction.type !== 'expense' || !transaction.date.startsWith(month)) continue
    spendingByCategory.set(
      transaction.categoryId,
      (spendingByCategory.get(transaction.categoryId) ?? 0) + Math.abs(transaction.amountMinor),
    )
  }

  return budgets
    .map((budget) => {
      const spentMinor = spendingByCategory.get(budget.categoryId) ?? 0
      const percentUsed =
        budget.amountMinor > 0 ? Math.round((spentMinor / budget.amountMinor) * 100) : 0
      const exactPercent =
        budget.amountMinor > 0 ? (spentMinor / budget.amountMinor) * 100 : 0
      const threshold = budget.alertThreshold ?? 80
      const alertLevel =
        exactPercent >= 100 ? 'limit' : exactPercent >= threshold ? 'warning' : 'healthy'

      return {
        ...budget,
        name: categoriesById.get(budget.categoryId)?.name ?? 'Unknown category',
        spentMinor,
        percentUsed,
        progressPercent: Math.min(100, percentUsed),
        remainingMinor: Math.max(0, budget.amountMinor - spentMinor),
        overByMinor: Math.max(0, spentMinor - budget.amountMinor),
        alertLevel,
      }
    })
    .sort((left, right) => right.percentUsed - left.percentUsed)
}

export function summarizeBudgetAlerts(budgets) {
  const approaching = budgets.filter((budget) => budget.alertLevel === 'warning').length
  const reached = budgets.filter((budget) => budget.alertLevel === 'limit').length
  return {
    approaching,
    reached,
    count: sumMoney([approaching, reached]),
  }
}
