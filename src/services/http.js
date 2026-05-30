// Tiny fetch helper shared by all providers.
// Adds a timeout (via AbortController) chained to the caller's signal and
// normalises error handling so each provider stays small.

export class HttpError extends Error {
  constructor(status, message) {
    super(message || `HTTP ${status}`)
    this.name = 'HttpError'
    this.status = status
  }
}

/**
 * GET a JSON resource.
 * @param {string} url
 * @param {{ signal?: AbortSignal, timeout?: number }} [opts]
 */
export async function getJson(url, { signal, timeout = 12000 } = {}) {
  const ctrl = new AbortController()
  const timer = setTimeout(() => ctrl.abort(), timeout)

  // Abort our request if the caller aborts theirs.
  const onAbort = () => ctrl.abort()
  if (signal) {
    if (signal.aborted) ctrl.abort()
    else signal.addEventListener('abort', onAbort, { once: true })
  }

  try {
    const res = await fetch(url, {
      headers: { Accept: 'application/json' },
      signal: ctrl.signal,
    })
    if (!res.ok) {
      throw new HttpError(res.status)
    }
    return await res.json()
  } finally {
    clearTimeout(timer)
    if (signal) signal.removeEventListener('abort', onAbort)
  }
}

/** Strips everything but digits. */
export const digitsOnly = (value) => String(value ?? '').replace(/\D/g, '')
