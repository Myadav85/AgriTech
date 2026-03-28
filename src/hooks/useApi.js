import { useState, useEffect, useCallback } from 'react'

export const useApi = (apiFn, deps = []) => {
  const [data, setData]       = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError]     = useState(null)

  const execute = useCallback(async (cancelled) => {
    setLoading(true)
    setError(null)
    try {
      const res = await apiFn()
      if (!cancelled) setData(res.data.data ?? res.data)
    } catch (err) {
      if (!cancelled) setError(err.response?.data?.message || err.message || 'Something went wrong')
    } finally {
      if (!cancelled) setLoading(false)
    }
  }, deps) // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    let cancelled = false
    execute(cancelled)
    return () => { cancelled = true }
  }, [execute])

  const refetch = () => execute(false)
  return { data, loading, error, refetch }
}
