import { format, isValid, parseISO } from 'date-fns'

function toDate(value) {
  if (value instanceof Date) return value
  if (typeof value === 'string' && value) return parseISO(value)
  return null
}

export function formatDate(value) {
  const date = toDate(value)
  return date && isValid(date) ? format(date, 'MMM d, yyyy') : '—'
}

export function formatShortDate(value) {
  const date = toDate(value)
  return date && isValid(date) ? format(date, 'MMM d') : '—'
}

export function formatDateRange(from, to) {
  if (!from && !to) return 'All dates'
  if (from && to) return `${formatDate(from)} – ${formatDate(to)}`
  if (from) return `From ${formatDate(from)}`
  return `Until ${formatDate(to)}`
}

export function formatCount(value) {
  if (!Number.isFinite(value)) return '0'
  return new Intl.NumberFormat('en-US').format(value)
}
