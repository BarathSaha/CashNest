import { useEffect, useState } from 'react'
import { readJson, writeJson } from '../services/storage'

export function useLocalStorage(key, initialValue) {
  const [value, setValue] = useState(() => {
    const fallback = typeof initialValue === 'function' ? initialValue() : initialValue
    return readJson(key, fallback)
  })

  useEffect(() => {
    writeJson(key, value)
  }, [key, value])

  return [value, setValue]
}
