export function registerBrowserTool(tool) {
  const model = document.modelContext ?? navigator.modelContext
  if (!model?.registerTool) return () => {}
  const registration = new AbortController()
  const legacy = typeof model.unregisterTool === 'function'
  let registered = false
  void Promise.resolve().then(() => {
    if (registration.signal.aborted) return
    if (legacy) {
      model.registerTool(tool)
      registered = true
    } else {
      return model.registerTool(tool, { signal: registration.signal })
    }
  }).catch((error) => {
    if (!registration.signal.aborted) console.error('WebMCP tool registration failed', error)
  })
  return () => {
    registration.abort()
    if (registered) model.unregisterTool(tool.name)
  }
}

export function executionSignal(lifecycle, context) {
  return context?.signal ? AbortSignal.any([lifecycle, context.signal]) : lifecycle
}

export function textResult(data) {
  return { content: [{ type: 'text', text: typeof data === 'string' ? data : JSON.stringify(data) }] }
}
