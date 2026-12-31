import type { Building, BuildingPage } from '@property/api-contract'
import { type Selectable, sql } from 'kysely'
import type { Tables, Work } from '../../infra/db/database.ts'
import type { BuildingInput, BuildingQuery } from './buildings.schemas.ts'

// All of these need a transaction of `inCompany`. Without it, the database hides every row.

const PAGE_SIZE = 10

const COLUMNS = {
  name: sql`name collate "fi-x-icu"`,
  city: sql`city collate "fi-x-icu"`,
  lastInspectedOn: sql`last_inspected_on`,
}

export async function listBuildings(
  transaction: Work,
  { search, sort, order, page: wanted }: BuildingQuery,
): Promise<BuildingPage> {
  const pattern = `%${search.replace(/[\\%_]/g, '\\$&')}%`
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
      order === 'descending' ? by.desc().nullsLast() : by.asc().nullsFirst(),
    )
    .orderBy(COLUMNS.name)
    .orderBy('id')
    .limit(PAGE_SIZE)
    .offset((page - 1) * PAGE_SIZE)
    .execute()
  return { items: rows.map(toBuilding), page, pageCount, total }
}

export async function findBuilding(
  transaction: Work,
  id: string,
): Promise<Building | undefined> {
  const row = await transaction
    .selectFrom('buildings')
    .selectAll()
    .where('id', '=', id)
    .executeTakeFirst()
  return row && toBuilding(row)
}

export async function createBuilding(
  transaction: Work,
  tenantId: string,
  input: BuildingInput,
): Promise<Building> {
  const row = await transaction
    .insertInto('buildings')
    .values({ ...toRow(input), tenant_id: tenantId })
    .returningAll()
    .executeTakeFirstOrThrow()
  return toBuilding(row)
}

/** Gives undefined, and saves nothing, when there is no building with this id and version. */
export async function updateBuilding(
  transaction: Work,
  id: string,
  version: number,
  input: BuildingInput,
): Promise<Building | undefined> {
  const row = await transaction
    .updateTable('buildings')
    .set({ ...toRow(input), version: version + 1 })
    .where('id', '=', id)
    .where('version', '=', version)
    .returningAll()
    .executeTakeFirst()
  return row && toBuilding(row)
}

function toRow({ postalCode, ...input }: BuildingInput) {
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
