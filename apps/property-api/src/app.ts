import {
  type Logger,
  handleErrors,
  identifyRequests,
  noSuchRoute,
} from '@property/http-server'
import express, { type Express } from 'express'
import { sql } from 'kysely'
import { buildingRoutes } from './building-routes.ts'
import type { Database } from './database.ts'
import { sessionRoutes } from './session-routes.ts'
import { type TokenReader, requirePerson } from './tokens.ts'

export interface AppParts {
  readonly database: Database
  readonly readToken: TokenReader
  readonly logger: Logger
}

export function createApp({ database, readToken, logger }: AppParts): Express {
  const app = express()
  app.disable('x-powered-by')
  app.use(identifyRequests(logger))

  app.get('/health', (_request, response) => void response.json({}))
  app.get('/ready', async (_request, response) => {
    await sql`select 1`.execute(database)
    response.json({})
  })

  // Nothing below answers without a token.
  app.use(requirePerson(readToken))
  app.use(express.json({ limit: '1mb' }))
  app.use('/api', sessionRoutes(database), buildingRoutes(database))

  app.use(noSuchRoute)
  app.use(handleErrors)
  return app
}
