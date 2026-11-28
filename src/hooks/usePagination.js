import { useMemo } from 'react'

export function usePagination({ rows = [], page = 1, pageSize = 25 }) {
  return useMemo(() => {
    const totalItems = rows.length
    const safePageSize = Number.isFinite(pageSize) && pageSize > 0 ? pageSize : 25
    const totalPages = Math.max(1, Math.ceil(totalItems / safePageSize))
    const currentPage = Math.min(Math.max(1, Number(page) || 1), totalPages)
    const startIndex = (currentPage - 1) * safePageSize
    const endIndex = Math.min(startIndex + safePageSize, totalItems)

    return {
      pageRows: rows.slice(startIndex, endIndex),
      totalItems,
      totalPages,
      currentPage,
      pageSize: safePageSize,
      startIndex,
      endIndex,
      hasPrevious: currentPage > 1,
      hasNext: currentPage < totalPages,
    }
  }, [rows, page, pageSize])
}
