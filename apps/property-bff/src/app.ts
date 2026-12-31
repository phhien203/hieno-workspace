import {
  HttpProblem,
  type Logger,
  handleErrors,
  identifyRequests,
  noSuchRoute,
} from '@property/http-server'
import express, { type Express, type RequestHandler } from 'express'
import { Access } from './access.ts'
import { appFiles, safePages } from './app-files.ts'
import { apiProxy } from './api-proxy.ts'
import { authRoutes } from './auth-routes.ts'
import { sessionCookie } from './cookies.ts'
import type { Keycloak } from './keycloak.ts'
import { Sessions } from './sessions.ts'
import type { Storage } from './storage.ts'

export interface AppParts {
  readonly publicUrl: URL
  readonly apiUrl: URL
  readonly storage: Storage
  readonly key: Buffer
  readonly keycloak: Keycloak
  /** The built app. On a developer's computer, `ng serve` has it. */
  readonly appFolder?: string | undefined
  readonly logger: Logger
}

export function createApp(parts: AppParts): Express {
  const { publicUrl, apiUrl, storage, key, keycloak, logger } = parts
  const sessions = new Sessions(storage, key)
  const access = new Access(sessions, keycloak)

  const app = express()
  app.disable('x-powered-by')
  app.use(identifyRequests(logger))
  app.use(safePages)
  app.get('/health', (_request, response) => void response.json({}))

  app.use('/auth', authRoutes({ publicUrl, key, keycloak, sessions }))

  app.use('/api', onlyFromTheApp)
  app.delete('/api/session', async (request, response) => {
    const id = sessionCookie.read(request)
    const tokens = id && (await sessions.read(id))
    if (id && tokens) {
      // First Keycloak: when it fails, people are still signed in, and see that.
      await keycloak.signOut(tokens)
      await sessions.end(id)
    }
    sessionCookie.clear(response)
    response.status(204).end()
  })
  app.get('/api/session', forward())
  app.all('/api/tenants/*path', forward())

  app.use(['/api', '/auth'], noSuchRoute)
  if (parts.appFolder) app.use(appFiles(parts.appFolder))
  app.use(noSuchRoute)
  app.use(handleErrors)
  return app

  function forward() {
    return apiProxy(apiUrl, async (request) => {
      const id = sessionCookie.read(request)
      return id ? access.tokenOf(id) : undefined
    })
  }
}

/**
 * Other sites can make a browser send a request with our cookie, but not with this header: the
 * browser asks us first, and we never say yes.
 */
const onlyFromTheApp: RequestHandler = (request, _response, next) => {
  if (
    !['GET', 'HEAD'].includes(request.method) &&
    request.get('x-requested-by') !== 'property-inspections'
  ) {
    throw new HttpProblem(403, 'forbidden', 'This is not from the app')
  }
  next()
}
