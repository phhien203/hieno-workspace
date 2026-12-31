import type { Building, BuildingPage } from '@property/api-contract'
import { HttpProblem } from '@property/http-server'
import { type Request, Router } from 'express'
import { type Selectable, sql } from 'kysely'
import { z } from 'zod'
import { inCompany } from './companies.ts'
import type { Database, Tables } from './database.ts'

const PAGE_SIZE = 10

const BuildingInput = z.object({
  name: z.string().trim().min(1).max(80),
  kind: z.enum(['residential', 'office', 'retail', 'public']),
  street: z.string().trim().min(1).max(120),
  postalCode: z
    .string()
    .trim()
    .regex(/^\d{5}$/),
  city: z.string().trim().min(1).max(80),
})
const BuildingUpdate = BuildingInput.extend({ version: z.int() })

// As in the mock backend: what makes no sense gets the default.
const Query = z.object({
  search: z.string().trim().max(200).catch(''),
  sort: z.enum(['name', 'city', 'lastInspectedOn']).catch('name'),
  order: z.enum(['ascending', 'descending']).catch('ascending'),
  page: z.coerce.number().int().min(1).max(1_000_000).catch(1),
})

const COLUMNS = {
  name: sql`name collate "fi-x-icu"`,
  city: sql`city collate "fi-x-icu"`,
  lastInspectedOn: sql`last_inspected_on`,
}

export function buildingRoutes(database: Database): Router {
  const router = Router()

  router.get('/tenants/:tenant/buildings', async (request, response) => {
    const { search, sort, order, page: wanted } = Query.parse(request.query)
    const pattern = `%${search.replace(/[\\%_]/g, '\\$&')}%`

    const result = await inCompany(
      database,
      request.person,
      request.params.tenant,
      'building.read',
      async (transaction): Promise<BuildingPage> => {
        const found = transaction
          .selectFrom('buildings')
          .where(
            sql<boolean>`concat_ws(' ', name, street, postal_code, city) ilike ${pattern}`,
          )
        const { count } = await found
          .select(({ fn }) => fn.countAll<string>().as('count'))
          .executeTakeFirstOrThrow()
        const total = Number(count)
        const pageCount = Math.max(1, Math.ceil(total / PAGE_SIZE))
        const page = Math.min(wanted, pageCount)
        const rows = await found
          .selectAll()
          // What nobody has inspected is older than everything else.
          .orderBy(COLUMNS[sort], (by) =>
            order === 'descending'
              ? by.desc().nullsLast()
              : by.asc().nullsFirst(),
          )
          .orderBy(COLUMNS.name)
          .orderBy('id')
          .limit(PAGE_SIZE)
          .offset((page - 1) * PAGE_SIZE)
          .execute()
        return { items: rows.map(toBuilding), page, pageCount, total }
      },
    )
    response.json(result)
  })

  router.post('/tenants/:tenant/buildings', async (request, response) => {
    const row = await inCompany(
      database,
      request.person,
      request.params.tenant,
      'building.create',
      (transaction, tenantId) =>
        transaction
          .insertInto('buildings')
          .values({
            ...toRow(parse(BuildingInput, request)),
            tenant_id: tenantId,
          })
          .returningAll()
          .executeTakeFirstOrThrow(),
    )
    response.status(201).json(toBuilding(row))
  })

  router.get('/tenants/:tenant/buildings/:id', async (request, response) => {
    const row = await inCompany(
      database,
      request.person,
      request.params.tenant,
      'building.read',
      (transaction) =>
        transaction
          .selectFrom('buildings')
          .selectAll()
          .where('id', '=', idOf(request.params.id))
          .executeTakeFirst(),
    )
    if (!row) throw notFound()
    response.json(toBuilding(row))
  })

  router.put('/tenants/:tenant/buildings/:id', async (request, response) => {
    const id = idOf(request.params.id)
    const row = await inCompany(
      database,
      request.person,
      request.params.tenant,
      'building.update',
      async (transaction) => {
        const { version, ...input } = parse(BuildingUpdate, request)
        const saved = await transaction
          .updateTable('buildings')
          .set({ ...toRow(input), version: version + 1 })
          .where('id', '=', id)
          .where('version', '=', version)
          .returningAll()
          .executeTakeFirst()
        if (saved) return saved

        const exists = await transaction
          .selectFrom('buildings')
          .select('id')
          .where('id', '=', id)
          .executeTakeFirst()
        throw exists
          ? new HttpProblem(
              409,
              'conflict',
              'Somebody saved after you read this',
            )
          : notFound()
      },
    )
    response.json(toBuilding(row))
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

function toRow({ postalCode, ...input }: z.output<typeof BuildingInput>) {
  return { ...input, postal_code: postalCode }
}

function toBuilding(row: Selectable<Tables['buildings']>): Building {
  return {
    id: row.id,
    name: row.name,
    kind: row.kind,
    street: row.street,
    postalCode: row.postal_code,
    city: row.city,
    lastInspectedOn: row.last_inspected_on,
    version: row.version,
  }
}
