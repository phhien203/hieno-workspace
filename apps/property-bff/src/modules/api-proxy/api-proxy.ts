import { Readable } from 'node:stream'
import { pipeline } from 'node:stream/promises'
import type { ReadableStream } from 'node:stream/web'
import { HttpProblem } from '@property/http-server'
import type { RequestHandler } from 'express'
import type { Access } from '../../common/session/access.ts'
import type { Sessions } from '../../common/session/sessions.ts'
import { signedIn } from '../../common/session/signed-in.ts'
import { callApi } from '../../infra/api.ts'

/** Never the cookie: the API does not need it. */
const TO_API = ['accept', 'content-type', 'content-length', 'if-none-match']
const FROM_API = ['content-type', 'cache-control', 'etag']

/**
 * Sends a request on to the API with an access token. It cannot reach anything else, and no company
 * but the active one.
 */
export function apiProxy(
  apiUrl: URL,
  sessions: Sessions,
  access: Access,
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

    const { id, token } = await signedIn(request, access)
    // From the address that we send, because `..` can lead from one company to another.
    const [, , part, slug] = target.pathname.split('/')
    if (part === 'tenants') {
      const active = await sessions.tenantOf(id)
      if (!active || slug !== encodeURIComponent(active)) {
        throw new HttpProblem(
          409,
          'other-tenant',
          'You work in another company now',
        )
      }
    }

    const headers = new Headers()
    for (const name of TO_API) {
      const value = request.get(name)
      if (value) headers.set(name, value)
    }
    const stop = new AbortController()
    response.on('close', () => stop.abort())
    // A photo can take a while from a cellar.
    const limit = /\/photos(\/|$)/.test(target.pathname) ? 60_000 : 15_000
    const hasBody = !['GET', 'HEAD'].includes(request.method)

    const answer = await callApi(target, {
      token,
      requestId: String(request.id),
      method: request.method,
      headers,
      ...(hasBody && {
        body: Readable.toWeb(request) as globalThis.ReadableStream,
        duplex: 'half' as const,
      }),
      signal: stop.signal,
      limit,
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
