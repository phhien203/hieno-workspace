import type { Inspection, Permission } from '@property/api-contract'
import { type Request, Router } from 'express'
import type { Person } from '../../common/auth/tokens.ts'
import { idOf, notFound, parse } from '../../common/requests.ts'
import { inCompany } from '../../common/tenancy/companies.ts'
import type { Database, Work } from '../../infra/db/database.ts'
import {
  buildingOf,
  saveAnswer,
  startInspection,
  submitInspection,
} from './drafts.ts'
import {
  checklistsFor,
  findInspection,
  listFaults,
  listInspections,
  toChoice,
} from './inspections.repository.ts'
import {
  AnswerUpdate,
  InspectionQuery,
  NewInspection,
  Submission,
} from './inspections.schemas.ts'

export function inspectionRoutes(database: Database): Router {
  const router = Router()

  const inside = <T>(
    { person, params }: Request<{ tenant: string }>,
    permission: Permission,
    work: (transaction: Work, tenantId: string) => Promise<T>,
  ) => inCompany(database, person, params.tenant, permission, work)

  router.get('/tenants/:tenant/inspections', async (request, response) => {
    const query = InspectionQuery.parse(request.query)
    const page = await inside(request, 'inspection.read', (transaction) =>
      listInspections(transaction, request.person, query),
    )
    response.json(page)
  })

  router.post('/tenants/:tenant/inspections', async (request, response) => {
    const { person } = request
    const { inspection, isNew } = await inside(
      request,
      'inspection.perform',
      async (transaction, tenantId) => {
        const wanted = parse(NewInspection, request)
        const { id, isNew } = await startInspection(
          transaction,
          tenantId,
          person,
          wanted,
        )
        return { inspection: await find(transaction, person, id), isNew }
      },
    )
    response.status(isNew ? 201 : 200).json(inspection)
  })

  router.get('/tenants/:tenant/inspections/:id', async (request, response) => {
    const { person, params } = request
    const inspection = await inside(request, 'inspection.read', (transaction) =>
      find(transaction, person, params.id),
    )
    response.json(inspection)
  })

  router.put(
    '/tenants/:tenant/inspections/:id/answers/:itemId',
    async (request, response) => {
      const { person, params } = request
      const version = await inside(
        request,
        'inspection.perform',
        async (transaction) => {
          const update = parse(AnswerUpdate, request)
          const { id, itemId } = params
          return saveAnswer(transaction, person, id, itemId, update)
        },
      )
      response.json({ version })
    },
  )

  router.post(
    '/tenants/:tenant/inspections/:id/submission',
    async (request, response) => {
      const { person, params } = request
      const inspection = await inside(
        request,
        'inspection.perform',
        async (transaction) => {
          const { version } = parse(Submission, request)
          await submitInspection(transaction, person, params.id, version)
          return find(transaction, person, params.id)
        },
      )
      response.json(inspection)
    },
  )

  router.get(
    '/tenants/:tenant/buildings/:id/checklists',
    async (request, response) => {
      const { params } = request
      const choices = await inside(
        request,
        'inspection.perform',
        async (transaction) => {
          const building = await buildingOf(transaction, params.id)
          return (await checklistsFor(transaction, building)).map(toChoice)
        },
      )
      response.json(choices)
    },
  )

  router.get(
    '/tenants/:tenant/buildings/:id/faults',
    async (request, response) => {
      const { params } = request
      const faults = await inside(
        request,
        'inspection.read',
        async (transaction) => {
          const building = await buildingOf(transaction, params.id)
          return listFaults(transaction, building.id)
        },
      )
      response.json(faults)
    },
  )

  return router
}

async function find(
  transaction: Work,
  person: Person,
  id: string,
): Promise<Inspection> {
  const inspection = await findInspection(transaction, person, idOf(id))
  if (!inspection) throw notFound()
  return inspection
}
