import { useEffect, useRef, useState } from 'react'
import { createDraftTool } from './draftTool.js'
import { registerBrowserTool } from './webmcpRegistry.js'

export function useDraftTool() {
  const tool = useRef(null)
  const [preview, setPreview] = useState(null)
  const [draft, setDraft] = useState(null)

  useEffect(() => {
    const lifecycle = new AbortController()
    const definition = createDraftTool({
      signal: lifecycle.signal,
      confirm(data, signal) {
        if (signal.aborted) return false
        return new Promise((resolve) => {
          let settled = false
          function close(approved) {
            if (settled) return
            settled = true
            signal.removeEventListener('abort', abort)
            if (!lifecycle.signal.aborted) {
              setPreview((current) => current?.close === close ? null : current)
            }
            resolve(approved)
          }
          const abort = () => close(false)
          signal.addEventListener('abort', abort, { once: true })
          setPreview({ data, close })
        })
      },
      stage(data) {
        const staged = { ...data, id: crypto.randomUUID() }
        setDraft(staged)
        return staged
      },
    })
    tool.current = definition
    const unregister = registerBrowserTool(definition)
    return () => {
      lifecycle.abort()
      unregister()
      tool.current = null
    }
  }, [])

  return {
    preview, draft, setDraft,
    execute: (input) => tool.current.execute(input),
  }
}
