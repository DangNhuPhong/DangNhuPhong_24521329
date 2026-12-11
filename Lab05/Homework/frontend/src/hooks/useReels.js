import { useEffect, useState } from 'react'
import { api } from '../lib/api.js'

export function useReels() {
  const [result, setResult] = useState({ reels: [], loading: true, error: '' })
  useEffect(() => {
    const controller = new AbortController()
    const { signal } = controller
    async function load() {
      const reels = []
      for (let page = 1; ; page += 1) {
        const data = await api('/v2/reels?page=' + page + '&limit=100', { signal })
        reels.push(...data.items)
        if (!data.items.length || reels.length >= data.total) break
      }
      if (!signal.aborted) setResult({ reels, loading: false, error: '' })
    }
    void load().catch((error) => {
      if (!signal.aborted) setResult({ reels: [], loading: false, error: error.message })
    })
    return () => controller.abort()
  }, [])
  return result
}
