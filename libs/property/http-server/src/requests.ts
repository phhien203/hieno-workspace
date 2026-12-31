import { randomUUID } from 'node:crypto'
import type { RequestHandler } from 'express'
import type { Logger } from './logger.ts'

declare global {
  // eslint-disable-next-line @typescript-eslint/no-namespace
  namespace Express {
    interface Request {
      id: string
      log: Logger
    }
  }
}

/** Gives each request an id, which goes from the BFF to the API, and logs how it ended. */
export function identifyRequests(logger: Logger): RequestHandler {
  return (request, response, next) => {
    const given = request.get('x-request-id')
    request.id = given && /^[\w-]{8,64}$/.test(given) ? given : randomUUID()
    request.log = logger.child({ requestId: request.id })
    response.set('x-request-id', request.id)

    const start = performance.now()
    response.on('finish', () =>
      request.log.info(
        {
          method: request.method,
          // Without the query, which can hold the code of a sign-in.
          path: request.originalUrl.split('?')[0],
          status: response.statusCode,
          ms: Math.round(performance.now() - start),
        },
        'request',
      ),
    )
    next()
  }
}
