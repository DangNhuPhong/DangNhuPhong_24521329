export class ApiError extends Error {
  constructor(message, status) {
    super(message)
    this.status = status
  }
}

export async function api(path, { signal, token, headers, ...options } = {}) {
  const requestHeaders = new Headers(headers)
  if (token) requestHeaders.set('Authorization', 'Bearer ' + token)
  if (options.body) requestHeaders.set('Content-Type', 'application/json')
  const response = await fetch('/api' + path, { ...options, signal, headers: requestHeaders })
  const data = await response.json().catch(() => null)
  if (!response.ok || data === null) {
    throw new ApiError(data?.error ?? ('HTTP ' + response.status), response.status)
  }
  return data
}
