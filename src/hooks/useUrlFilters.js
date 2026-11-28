import { useCallback, useMemo } from 'react'
import { useSearchParams } from 'react-router-dom'

export function useUrlFilters(defaults) {
  const [searchParams, setSearchParams] = useSearchParams()

  const filters = useMemo(() => {
    const next = { ...defaults }
    for (const key of Object.keys(defaults)) {
      const value = searchParams.get(key)
      if (value !== null) next[key] = value
    }
    return next
  }, [defaults, searchParams])

  const setFilters = useCallback(
    (patch) => {
      setSearchParams(
        (previous) => {
          const next = new URLSearchParams(previous)
          for (const [key, value] of Object.entries(patch)) {
            if (
              value === undefined ||
              value === null ||
              value === '' ||
              String(value) === String(defaults[key])
            ) {
              next.delete(key)
            } else {
              next.set(key, String(value))
            }
          }
          return next
        },
        { replace: true },
      )
    },
    [defaults, setSearchParams],
  )

  const resetFilters = useCallback(() => {
    setSearchParams(
      (previous) => {
        const next = new URLSearchParams(previous)
        for (const key of Object.keys(defaults)) next.delete(key)
        return next
      },
      { replace: true },
    )
  }, [defaults, setSearchParams])

  return { filters, setFilters, resetFilters }
}
