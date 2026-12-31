import {
  type Logger,
  handleErrors,
  identifyRequests,
  noSuchRoute,
} from '@property/http-server'
import express, { type Express } from 'express'
import { type TokenReader, requirePerson } from './common/auth/tokens.ts'
import type { Database } from './infra/db/database.ts'
import { buildingRoutes } from './modules/buildings/buildings.routes.ts'
import { healthRoutes } from './modules/health/health.routes.ts'
import { sessionRoutes } from './modules/session/session.routes.ts'

export interface AppParts {
  readonly database: Database
  readonly readToken: TokenReader
  readonly logger: Logger
}

export function createApp({ database, readToken, logger }: AppParts): Express {
  const app = express()
  app.disable('x-powered-by')
  app.use(identifyRequests(logger))
  app.use(healthRoutes(database))

  // Nothing below answers without a token.
  app.use(requirePerson(readToken))
  app.use(express.json({ limit: '1mb' }))
  app.use('/api', sessionRoutes(database), buildingRoutes(database))

  app.use(noSuchRoute)
  app.use(handleErrors)
  return app
}
