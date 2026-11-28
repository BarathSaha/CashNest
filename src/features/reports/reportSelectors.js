import { format } from 'date-fns'
import { sumMoney } from '../../utils/money'

function quarterKey(date) {
  return `${date.getFullYear()}-Q${Math.floor(date.getMonth() / 3) + 1}`
}

function createPeriods(period, today) {
  const count = period === 'quarterly' ? 4 : 6
  const currentQuarterStartMonth = Math.floor(today.getMonth() / 3) * 3
  return Array.from({ length: count }, (_, index) => {
    if (period === 'quarterly') {
      const start = new Date(
        today.getFullYear(),
        currentQuarterStartMonth - (count - 1 - index) * 3,
        1,
      )
      const end = new Date(start.getFullYear(), start.getMonth() + 3, 0)
      const quarter = Math.floor(start.getMonth() / 3) + 1
      return {
        key: quarterKey(start),
        label: `Q${quarter} ${start.getFullYear()}`,
        startDate: format(start, 'yyyy-MM-dd'),
        endDate: format(end, 'yyyy-MM-dd'),
      }
    }

    const start = new Date(today.getFullYear(), today.getMonth() - (count - 1 - index), 1)
    const end = new Date(start.getFullYear(), start.getMonth() + 1, 0)
    return {
      key: format(start, 'yyyy-MM'),
      label: format(start, 'MMM yyyy'),
      startDate: format(start, 'yyyy-MM-dd'),
      endDate: format(end, 'yyyy-MM-dd'),
    }
  })
}

export function selectReportData(
  transactions,
  categoriesById,
  period = 'monthly',
  today = new Date(),
) {
  const periods = createPeriods(period, today)
  const totalsByPeriod = new Map(
    periods.map((item) => [item.key, { ...item, incomeMinor: 0, expenseMinor: 0, netMinor: 0 }]),
  )
  const categoryTotals = new Map()

  for (const transaction of transactions) {
    const targetPeriod = periods.find(
      (item) => transaction.date >= item.startDate && transaction.date <= item.endDate,
    )
    if (!targetPeriod) continue

    const summary = totalsByPeriod.get(targetPeriod.key)
    if (transaction.type === 'income') summary.incomeMinor += Math.abs(transaction.amountMinor)
    else {
      const amountMinor = Math.abs(transaction.amountMinor)
      summary.expenseMinor += amountMinor
      categoryTotals.set(
        transaction.categoryId,
        (categoryTotals.get(transaction.categoryId) ?? 0) + amountMinor,
      )
    }
  }

  const reportPeriods = periods.map((item) => {
    const summary = totalsByPeriod.get(item.key)
    return { ...summary, netMinor: summary.incomeMinor - summary.expenseMinor }
  })
  const categories = [...categoryTotals.entries()]
    .map(([categoryId, amountMinor]) => {
      const category = categoriesById.get(categoryId)
      return {
        categoryId,
        name: category?.name ?? 'Uncategorized',
        color: category?.color ?? '#1C4B66',
        amountMinor,
      }
    })
    .sort((left, right) => right.amountMinor - left.amountMinor)
  const totalIncomeMinor = sumMoney(reportPeriods.map((item) => item.incomeMinor))
  const totalExpenseMinor = sumMoney(reportPeriods.map((item) => item.expenseMinor))

  return {
    period,
    periods: reportPeriods,
    categories,
    totalIncomeMinor,
    totalExpenseMinor,
    netMinor: totalIncomeMinor - totalExpenseMinor,
  }
}
