import { Router } from 'express'
import { conflict, idOf, notFound, parse } from '../../common/requests.ts'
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

        throw (await findBuilding(transaction, id)) ? conflict() : notFound()
      },
    )
    response.json(building)
  })

  return router
}
