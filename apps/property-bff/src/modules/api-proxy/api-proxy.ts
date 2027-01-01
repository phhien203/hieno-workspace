import { Readable } from 'node:stream'
import { pipeline } from 'node:stream/promises'
import type { ReadableStream } from 'node:stream/web'
import { HttpProblem } from '@property/http-server'
import type { RequestHandler } from 'express'

/** Never the cookie: the API does not need it. */
const TO_API = ['accept', 'content-type', 'content-length', 'if-none-match']
const FROM_API = ['content-type', 'cache-control', 'etag']

/** Sends a request on to the API with an access token. It cannot reach anything else. */
export function apiProxy(
  apiUrl: URL,
  tokenOf: (
    request: Parameters<RequestHandler>[0],
  ) => Promise<string | undefined>,
): RequestHandler {
  return async (request, response) => {
    const target = new URL(apiUrl.origin + request.originalUrl)
    // `..` in a path can lead out of the part that we checked.
    if (
      target.origin !== apiUrl.origin ||
      (target.pathname !== '/api/session' &&
        !target.pathname.startsWith('/api/tenants/'))
    ) {
      throw new HttpProblem(404, 'not-found', 'There is no such thing')
    }

    const token = await tokenOf(request)
    if (!token) throw new HttpProblem(401, 'signed-out', 'Sign in first')

    const headers = new Headers({
      authorization: `Bearer ${token}`,
      'x-request-id': request.id,
    })
    for (const name of TO_API) {
      const value = request.get(name)
      if (value) headers.set(name, value)
    }
    const stop = new AbortController()
    response.on('close', () => stop.abort())
    // A photo can take a while from a cellar.
    const limit = /\/photos(\/|$)/.test(target.pathname) ? 60_000 : 15_000
    const hasBody = !['GET', 'HEAD'].includes(request.method)

    const answer = await fetch(target, {
      method: request.method,
      headers,
      ...(hasBody && {
        body: Readable.toWeb(request) as globalThis.ReadableStream,
        duplex: 'half' as const,
      }),
      redirect: 'error',
      signal: AbortSignal.any([stop.signal, AbortSignal.timeout(limit)]),
    }).catch((error) => {
      throw new HttpProblem(503, 'unavailable', 'We cannot reach the service', {
        cause: error,
      })
    })

    response.status(answer.status)
    // What people see here is theirs, also on a shared computer.
    response.set('cache-control', 'no-store')
    for (const name of FROM_API) {
      const value = answer.headers.get(name)
      if (value) response.set(name, value)
    }
    if (!answer.body) {
      response.end()
      return
    }
    await pipeline(Readable.fromWeb(answer.body as ReadableStream), response)
  }
}
