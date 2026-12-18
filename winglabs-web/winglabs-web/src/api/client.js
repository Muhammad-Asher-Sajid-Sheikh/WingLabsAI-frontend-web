// One small fetch wrapper used by every API call: adds the token, parses errors, handles 401.
import { API_BASE_URL, TOKEN_STORAGE_KEY } from '../config'

const BASE = API_BASE_URL

let onUnauthorized = () => {}
export const setUnauthorizedHandler = (fn) => { onUnauthorized = fn }

export const getToken = () => {
  try { return localStorage.getItem(TOKEN_STORAGE_KEY) } catch { return null }
}
export const setToken = (t) => {
  try { t ? localStorage.setItem(TOKEN_STORAGE_KEY, t) : localStorage.removeItem(TOKEN_STORAGE_KEY) } catch { /* private mode */ }
}

export class ApiError extends Error {
  constructor(message, status, retryAfter) {
    super(message)
    this.status = status
    this.retryAfter = retryAfter
  }
}

function messageFrom(data, status) {
  const d = data?.detail
  if (typeof d === 'string') return d
  if (Array.isArray(d) && d.length) return d.map((e) => e.msg?.replace(/^Value error, /, '')).filter(Boolean).join('. ')
  if (status === 429) return 'You are going too fast. Please wait a moment and try again.'
  if (status === 503) return 'The AI service is busy right now. Please try again in a minute.'
  return 'Something went wrong. Please try again.'
}

async function send(path, { method = 'GET', body, form, auth = true, signal } = {}) {
  const headers = {}
  const token = getToken()
  if (auth && token) headers.Authorization = `Bearer ${token}`
  let payload
  if (form) payload = form
  else if (body !== undefined) { headers['Content-Type'] = 'application/json'; payload = JSON.stringify(body) }

  let res
  try {
    res = await fetch(`${BASE}${path}`, { method, headers, body: payload, signal })
  } catch (e) {
    if (e.name === 'AbortError') throw e
    throw new ApiError('Cannot reach the server. Check that the backend is running.', 0)
  }
  if (res.ok) return res

  let data = null
  try { data = await res.json() } catch { /* not json */ }
  // A wrong password also returns 401, so only treat it as "session expired" when we sent a token.
  if (res.status === 401 && token && auth) onUnauthorized()
  throw new ApiError(messageFrom(data, res.status), res.status, res.headers.get('Retry-After'))
}

export async function request(path, opts) {
  const res = await send(path, opts)
  if (res.status === 204) return null
  const text = await res.text()
  return text ? JSON.parse(text) : null
}

export const blobRequest = async (path) => (await send(path)).blob()

// Study Lab streaming: the backend sends one JSON per line ({"t": "..."}, then {"done": true}).
export async function streamLines(path, body, onPiece, signal) {
  const res = await send(path, { method: 'POST', body, signal })
  const reader = res.body.getReader()
  const decoder = new TextDecoder()
  let buffer = ''
  const handle = (line) => {
    if (!line.trim()) return
    const msg = JSON.parse(line)
    if (msg.error) throw new ApiError(msg.error, 503)
    if (msg.t) onPiece(msg.t)
  }
  for (;;) {
    const { value, done } = await reader.read()
    if (done) break
    buffer += decoder.decode(value, { stream: true })
    const lines = buffer.split('\n')
    buffer = lines.pop()
    lines.forEach(handle)
  }
  handle(buffer)
}
