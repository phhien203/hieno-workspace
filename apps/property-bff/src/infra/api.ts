import { HttpProblem } from '@property/http-server'

export interface ApiCall extends RequestInit {
  readonly token: string
  readonly requestId: string
  /** How long to wait, in milliseconds. */
  readonly limit?: number
}

/** Calls the API for a person. */
export async function callApi(
  target: URL,
  { token, requestId, limit = 15_000, signal, ...init }: ApiCall,
): Promise<Response> {
  const headers = new Headers(init.headers)
  headers.set('authorization', `Bearer ${token}`)
  headers.set('x-request-id', requestId)
  const timeout = AbortSignal.timeout(limit)
  try {
    return await fetch(target, {
      ...init,
      headers,
      redirect: 'error',
      signal: signal ? AbortSignal.any([signal, timeout]) : timeout,
    })
  } catch (error) {
    throw apiUnavailable(error)
  }
}

export const apiUnavailable = (cause: unknown) =>
  new HttpProblem(503, 'unavailable', 'We cannot reach the service', { cause })
