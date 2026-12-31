import {
  type Logger,
  handleErrors,
  identifyRequests,
  noSuchRoute,
} from '@property/http-server'
import express, { type Express } from 'express'
import { onlyFromTheApp } from './common/only-from-the-app.ts'
import { Access } from './common/session/access.ts'
import { sessionCookie } from './common/session/cookies.ts'
import { Sessions } from './common/session/sessions.ts'
import type { Keycloak } from './infra/keycloak.ts'
import type { Storage } from './infra/valkey-storage.ts'
import { apiProxy } from './modules/api-proxy/api-proxy.ts'
import { appFiles, safePages } from './modules/app-files/app-files.ts'
import { authRoutes } from './modules/auth/auth.routes.ts'
import { signOut } from './modules/auth/sign-out.ts'
import { healthRoutes } from './modules/health/health.routes.ts'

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
  const toApi = apiProxy(apiUrl, async (request) => {
    const id = sessionCookie.read(request)
    return id ? access.tokenOf(id) : undefined
  })

  const app = express()
  app.disable('x-powered-by')
  app.use(identifyRequests(logger))
  app.use(safePages)
  app.use(healthRoutes())

  app.use('/auth', authRoutes({ publicUrl, key, keycloak, sessions }))

  app.use('/api', onlyFromTheApp)
  app.delete('/api/session', signOut(sessions, keycloak))
  app.get('/api/session', toApi)
  app.all('/api/tenants/*path', toApi)

  app.use(['/api', '/auth'], noSuchRoute)
  if (parts.appFolder) app.use(appFiles(parts.appFolder))
  app.use(noSuchRoute)
  app.use(handleErrors)
  return app
}
