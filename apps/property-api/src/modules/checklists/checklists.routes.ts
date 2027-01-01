import type { Checklist } from '@property/api-contract'
import { findProblems } from '@property/checklist-rules'
import { type Request, Router } from 'express'
import {
  conflict,
  idOf,
  invalid,
  notFound,
  parse,
} from '../../common/requests.ts'
import { inCompany } from '../../common/tenancy/companies.ts'
import type { Database, Work } from '../../infra/db/database.ts'
import {
  createChecklist,
  findChecklist,
  listChecklists,
  publishChecklist,
  updateChecklist,
} from './checklists.repository.ts'
import {
  ChecklistUpdate,
  NewChecklist,
  Publication,
} from './checklists.schemas.ts'

/** The checklists with their drafts. Inspectors get the published ones from the inspections. */
export function checklistRoutes(database: Database): Router {
  const router = Router()

  const manage = <T>(
    { person, params }: Request<{ tenant: string }>,
    work: (transaction: Work, tenantId: string) => Promise<T>,
  ) => inCompany(database, person, params.tenant, 'checklist.manage', work)

  router.get('/tenants/:tenant/checklists', async (request, response) => {
    response.json(await manage(request, listChecklists))
  })

  router.post('/tenants/:tenant/checklists', async (request, response) => {
    const checklist = await manage(request, async (transaction, tenantId) => {
      const { name, copyOf } = parse(NewChecklist, request)
      const sections = copyOf ? (await find(transaction, copyOf)).sections : []
      const id = await createChecklist(transaction, tenantId, name, sections)
      return find(transaction, id)
    })
    response.status(201).json(checklist)
  })

  router.get('/tenants/:tenant/checklists/:id', async (request, response) => {
    const { id } = request.params
    response.json(await manage(request, (transaction) => find(transaction, id)))
  })

  router.put('/tenants/:tenant/checklists/:id', async (request, response) => {
    const { id } = request.params
    const checklist = await manage(request, async (transaction) => {
      await find(transaction, id)
      const update = parse(ChecklistUpdate, request)
      if (!(await updateChecklist(transaction, id, update))) throw conflict()
      return find(transaction, id)
    })
    response.json(checklist)
  })

  router.post(
    '/tenants/:tenant/checklists/:id/publication',
    async (request, response) => {
      const { id } = request.params
      const checklist = await manage(request, async (transaction, tenantId) => {
        const draft = await find(transaction, id)
        const { version } = parse(Publication, request)
        if (version !== draft.version) throw conflict()
        if (
          draft.sections.length === 0 ||
          findProblems(draft.sections).length > 0
        ) {
          throw invalid()
        }
        const { name } = request.person
        if (!(await publishChecklist(transaction, tenantId, draft, name))) {
          throw conflict()
        }
        return find(transaction, id)
      })
      response.json(checklist)
    },
  )

  return router
}

async function find(transaction: Work, id: string): Promise<Checklist> {
  const checklist = await findChecklist(transaction, idOf(id))
  if (!checklist) throw notFound()
  return checklist
}
