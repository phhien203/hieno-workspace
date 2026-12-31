import path from 'node:path'
import express, { type RequestHandler, Router } from 'express'

/**
 * Only our own files run in the page, and only we can show it in a frame. Styles are less strict,
 * because Angular and the brand colours add them while the app runs.
 */
const HEADERS = {
  'content-security-policy': [
    "default-src 'self'",
    "style-src 'self' 'unsafe-inline'",
    "img-src 'self' data: blob:",
    "font-src 'self' data:",
    "object-src 'none'",
    "base-uri 'self'",
    "form-action 'self'",
    "frame-ancestors 'self'",
  ].join('; '),
  'referrer-policy': 'same-origin',
  'strict-transport-security': 'max-age=31536000',
  'x-content-type-options': 'nosniff',
}

export const safePages: RequestHandler = (_request, response, next) => {
  response.set(HEADERS)
  next()
}

/** Serves the built app, so it has the same origin as the session cookie. */
export function appFiles(folder: string): Router {
  const router = Router()
  router.use(
    express.static(folder, {
      index: false,
      setHeaders(response, file) {
        // A new version of these files has a new name.
        const isNamedByContent = /-[A-Z0-9]{8}\.\w+$/.test(file)
        response.setHeader(
          'cache-control',
          isNamedByContent ? 'public, max-age=31536000, immutable' : 'no-cache',
        )
      },
    }),
  )
  // The router of the app knows the other addresses. A file that is gone stays a 404.
  router.get('/{*path}', (request, response, next) => {
    if (path.extname(request.path)) {
      next()
      return
    }
    response.set('cache-control', 'no-cache')
    response.sendFile('index.html', { root: folder, cacheControl: false })
  })
  return router
}
