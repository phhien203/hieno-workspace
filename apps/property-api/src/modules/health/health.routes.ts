import { Router } from 'express'
import { sql } from 'kysely'
import type { Database } from '../../infra/db/database.ts'

export function healthRoutes(database: Database): Router {
  const router = Router()

  router.get('/health', (_request, response) => void response.json({}))
  router.get('/ready', async (_request, response) => {
    await sql`select 1`.execute(database)
    response.json({})
  })

  return router
}
