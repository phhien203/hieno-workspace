import { sql } from 'kysely'
import type { Work } from '../../infra/db/database.ts'

// All of these need a transaction of `inCompany`. Without it, the database hides every row.

/** How much the photos of one company can take, in bytes. */
const MAX_COMPANY = 200_000_000
/** The same for one inspection, so that one draft cannot take all of it. */
const MAX_INSPECTION = 50_000_000

/** Gives the id, or undefined when there is no room for it. */
export async function addPhoto(
  transaction: Work,
  tenantId: string,
  inspectionId: string,
  bytes: Buffer,
): Promise<string | undefined> {
  await removeForgottenPhotos(transaction)
  const size = sql`octet_length(bytes)`
  const { company, inspection } = await transaction
    .selectFrom('photos')
    .select([
      sql<string>`coalesce(sum(${size}), 0)`.as('company'),
      sql<string>`coalesce(sum(${size}) filter (where inspection_id = ${inspectionId}), 0)`.as(
        'inspection',
      ),
    ])
    .executeTakeFirstOrThrow()
  if (
    Number(company) + bytes.length > MAX_COMPANY ||
    Number(inspection) + bytes.length > MAX_INSPECTION
  ) {
    return undefined
  }

  const { id } = await transaction
    .insertInto('photos')
    .values({ tenant_id: tenantId, inspection_id: inspectionId, bytes })
    .returning('id')
    .executeTakeFirstOrThrow()
  return id
}

export async function findPhoto(
  transaction: Work,
  id: string,
): Promise<Buffer | undefined> {
  const row = await transaction
    .selectFrom('photos')
    .select('bytes')
    .where('id', '=', id)
    .executeTakeFirst()
  return row?.bytes
}

/** Whether all of these photos were added to this inspection. */
export async function hasPhotos(
  transaction: Work,
  inspectionId: string,
  ids: readonly string[],
): Promise<boolean> {
  if (ids.length === 0) return true

  const rows = await transaction
    .selectFrom('photos')
    .select('id')
    .where('inspection_id', '=', inspectionId)
    .where('id', 'in', ids)
    .execute()
  return ids.every((id) => rows.some((row) => row.id === id))
}

export async function removePhotos(
  transaction: Work,
  ids: readonly string[],
): Promise<void> {
  if (ids.length === 0) return
  await transaction.deleteFrom('photos').where('id', 'in', ids).execute()
}

export async function keepOnlyPhotos(
  transaction: Work,
  inspectionId: string,
  ids: readonly string[],
): Promise<void> {
  await transaction
    .deleteFrom('photos')
    .where('inspection_id', '=', inspectionId)
    .where(sql<boolean>`id <> all(${ids}::uuid[])`)
    .execute()
}

/** Removes photos that no answer got in a week, from all drafts of the company. */
async function removeForgottenPhotos(transaction: Work): Promise<void> {
  // An answer could get a photo while we remove it. So we lock the drafts first, and look at their
  // answers after that. Somebody works on a draft that is locked already, so we leave that one.
  const drafts = await transaction
    .selectFrom('inspections')
    .select('id')
    .where('submitted_at', 'is', null)
    .where(({ exists, selectFrom }) =>
      exists(
        selectFrom('photos')
          .select('photos.id')
          .whereRef('photos.inspection_id', '=', 'inspections.id')
          .where(IS_OLD),
      ),
    )
    .forUpdate()
    .skipLocked()
    .execute()
  if (drafts.length === 0) return

  await transaction
    .deleteFrom('photos')
    .using('inspections')
    .whereRef('inspections.id', '=', 'photos.inspection_id')
    .where(
      'inspections.id',
      'in',
      drafts.map(({ id }) => id),
    )
    .where(IS_OLD)
    .where(
      sql<boolean>`not inspections.answers @> jsonb_build_array(
        jsonb_build_object('photoIds', jsonb_build_array(photos.id)))`,
    )
    .execute()
}

const IS_OLD = sql<boolean>`photos.created_at < now() - interval '7 days'`
