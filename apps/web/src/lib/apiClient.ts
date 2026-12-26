import type { ApiErrorBody } from '@/types/api'

const RAW_BASE =
  (import.meta.env.VITE_API_BASE_URL as string | undefined) ||
  (import.meta.env.DEV ? 'http://localhost:8000/api/v1' : '/api/v1')
export const API_BASE_URL = RAW_BASE.endsWith('/api/v1') ? RAW_BASE : `${RAW_BASE.replace(/\/+$/, '')}/api/v1`

const TOKEN_STORAGE_KEY = 'civicfix_access_token'

export function getStoredToken(): string | null {
  return sessionStorage.getItem(TOKEN_STORAGE_KEY)
}

export function setStoredToken(token: string | null): void {
  if (token) {
    sessionStorage.setItem(TOKEN_STORAGE_KEY, token)
  } else {
    sessionStorage.removeItem(TOKEN_STORAGE_KEY)
  }
}

export class ApiClientError extends Error {
  status: number
  code: string
  details?: unknown

  constructor(message: string, status: number, code = 'API_ERROR', details?: unknown) {
    super(message)
    this.status = status
    this.code = code
    this.details = details
  }
}

export async function apiRequest<T>(
  path: string,
  options: RequestInit = {},
): Promise<T> {
  const token = getStoredToken()
  const headers = new Headers(options.headers)

  if (token && !headers.has('Authorization')) {
    headers.set('Authorization', `Bearer ${token}`)
  }
  if (!(options.body instanceof FormData) && options.body && !headers.has('Content-Type')) {
    headers.set('Content-Type', 'application/json')
  }

  const response = await fetch(`${API_BASE_URL}${path}`, {
    ...options,
    headers,
  })

  if (!response.ok) {
    let message = `Request failed (${response.status})`
    let code = 'API_ERROR'
    let details: unknown = undefined

    try {
      const body = (await response.json()) as ApiErrorBody
      if (body?.error?.message) {
        message = body.error.message
      }
      if (body?.error?.code) {
        code = body.error.code
      }
      details = body?.error?.details
    } catch {
      // Ignore non-JSON error bodies
    }

    if (response.status === 401) {
      setStoredToken(null)
    }

    throw new ApiClientError(message, response.status, code, details)
  }

  if (response.status === 204) {
    return undefined as T
  }
  return (await response.json()) as T
}

export async function fetchProtectedBlobUrl(path: string): Promise<string> {
  const token = getStoredToken()
  const headers = new Headers()
  if (token) {
    headers.set('Authorization', `Bearer ${token}`)
  }
  const response = await fetch(`${API_BASE_URL}${path}`, { headers })
  if (!response.ok) {
    throw new ApiClientError('Unable to load protected image.', response.status)
  }
  const blob = await response.blob()
  return URL.createObjectURL(blob)
}
