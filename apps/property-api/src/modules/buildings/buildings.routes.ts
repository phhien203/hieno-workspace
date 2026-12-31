import { HttpProblem } from '@property/http-server'
import { type Request, Router } from 'express'
import { z } from 'zod'
import { inCompany } from '../../common/tenancy/companies.ts'
import type { Database } from '../../infra/db/database.ts'
import {
  createBuilding,
  findBuilding,
  listBuildings,
  updateBuilding,
} from './buildings.repository.ts'
import {
  BuildingInput,
  BuildingQuery,
  BuildingUpdate,
} from './buildings.schemas.ts'

export function buildingRoutes(database: Database): Router {
  const router = Router()

  router.get('/tenants/:tenant/buildings', async (request, response) => {
    const query = BuildingQuery.parse(request.query)
    const page = await inCompany(
      database,
      request.person,
      request.params.tenant,
      'building.read',
      (transaction) => listBuildings(transaction, query),
    )
    response.json(page)
  })

  // Bodies are read inside `inCompany`, so people without the permission learn nothing about them.
  router.post('/tenants/:tenant/buildings', async (request, response) => {
    const building = await inCompany(
      database,
      request.person,
      request.params.tenant,
      'building.create',
      async (transaction, tenantId) =>
        createBuilding(transaction, tenantId, parse(BuildingInput, request)),
    )
    response.status(201).json(building)
  })

  router.get('/tenants/:tenant/buildings/:id', async (request, response) => {
    const building = await inCompany(
      database,
      request.person,
      request.params.tenant,
      'building.read',
      async (transaction) => findBuilding(transaction, idOf(request.params.id)),
    )
    if (!building) throw notFound()
    response.json(building)
  })

  router.put('/tenants/:tenant/buildings/:id', async (request, response) => {
    const id = idOf(request.params.id)
    const building = await inCompany(
      database,
      request.person,
      request.params.tenant,
      'building.update',
      async (transaction) => {
        const { version, ...input } = parse(BuildingUpdate, request)
        const saved = await updateBuilding(transaction, id, version, input)
        if (saved) return saved

        throw (await findBuilding(transaction, id))
          ? new HttpProblem(
              409,
              'conflict',
              'Somebody saved after you read this',
            )
          : notFound()
      },
    )
    response.json(building)
  })

  return router
}

const notFound = () =>
  new HttpProblem(404, 'not-found', 'There is no such thing')

/** Postgres fails on an id with another shape. */
function idOf(text: string): string {
  if (!z.guid().safeParse(text).success) throw notFound()
  return text
}

function parse<T extends z.ZodType>(schema: T, { body }: Request): z.output<T> {
  const result = schema.safeParse(body)
  if (!result.success) {
    throw new HttpProblem(422, 'invalid', 'Some fields are not valid')
  }
  return result.data
}
