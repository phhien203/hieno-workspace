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
import { checklistRoutes } from './modules/checklists/checklists.routes.ts'
import { healthRoutes } from './modules/health/health.routes.ts'
import { inspectionRoutes } from './modules/inspections/inspections.routes.ts'
import { photoRoutes } from './modules/inspections/photos.routes.ts'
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
  // The largest checklist of the contract fits in this, also with letters of several bytes.
  app.use(express.json({ limit: '4mb' }))
  app.use(
    '/api',
    sessionRoutes(database),
    buildingRoutes(database),
    checklistRoutes(database),
    inspectionRoutes(database),
    photoRoutes(database),
  )

  app.use(noSuchRoute)
  app.use(handleErrors)
  return app
}
