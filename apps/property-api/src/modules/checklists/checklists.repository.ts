import type {
  Checklist,
  ChecklistSection,
  ChecklistSummary,
} from '@property/api-contract'
import { countQuestions, isSame } from '@property/checklist-rules'
import { sql } from 'kysely'
import type { Work } from '../../infra/db/database.ts'
import type { ChecklistUpdate } from './checklists.schemas.ts'

// All of these need a transaction of `inCompany`. Without it, the database hides every row.

const withPublished = (transaction: Work) =>
  transaction
    .selectFrom('checklists')
    .leftJoin('checklist_versions as published', (join) =>
      join
        .onRef('published.checklist_id', '=', 'checklists.id')
        .onRef('published.number', '=', 'checklists.published_number'),
    )
    .selectAll('checklists')
    .select([
      'published.number',
      'published.name as published_name',
      'published.sections as published_sections',
      'published.published_at',
      'published.publisher_name',
    ])

type Row = Awaited<
  ReturnType<ReturnType<typeof withPublished>['execute']>
>[number]

export async function listChecklists(
  transaction: Work,
): Promise<ChecklistSummary[]> {
  const rows = await withPublished(transaction)
    .orderBy(sql`checklists.name collate "fi-x-icu"`)
    .orderBy('checklists.id')
    .execute()
  return rows.map(toSummary)
}

export async function findChecklist(
  transaction: Work,
  id: string,
): Promise<Checklist | undefined> {
  const row = await withPublished(transaction)
    .where('checklists.id', '=', id)
    .executeTakeFirst()
  return row && toChecklist(row)
}

/** Gives the id. */
export async function createChecklist(
  transaction: Work,
  tenantId: string,
  name: string,
  sections: readonly ChecklistSection[],
): Promise<string> {
  const { id } = await transaction
    .insertInto('checklists')
    .values({ tenant_id: tenantId, name, sections: JSON.stringify(sections) })
    .returning('id')
    .executeTakeFirstOrThrow()
  return id
}

/** Gives false, and saves nothing, when there is no checklist with this id and version. */
export async function updateChecklist(
  transaction: Work,
  id: string,
  { name, sections, version }: ChecklistUpdate,
): Promise<boolean> {
  const { numUpdatedRows } = await transaction
    .updateTable('checklists')
    .set({
      name,
      sections: JSON.stringify(sections),
      version: version + 1,
      updated_at: sql`now()`,
    })
    .where('id', '=', id)
    .where('version', '=', version)
    .executeTakeFirstOrThrow()
  return numUpdatedRows > 0n
}

/**
 * Makes the draft the next version for inspectors. Gives false, and publishes nothing, when somebody
 * saved after this version.
 */
export async function publishChecklist(
  transaction: Work,
  tenantId: string,
  { id, version, name, sections, publishedNumber }: Checklist,
  publisherName: string,
): Promise<boolean> {
  const number = (publishedNumber ?? 0) + 1
  const { numUpdatedRows } = await transaction
    .updateTable('checklists')
    .set({ version: version + 1, published_number: number })
    .where('id', '=', id)
    .where('version', '=', version)
    .executeTakeFirstOrThrow()
  if (numUpdatedRows === 0n) return false

  await transaction
    .insertInto('checklist_versions')
    .values({
      tenant_id: tenantId,
      checklist_id: id,
      number,
      name,
      sections: JSON.stringify(sections),
      publisher_name: publisherName,
    })
    .execute()
  return true
}

function toSummary(row: Row): ChecklistSummary {
  return {
    id: row.id,
    name: row.name,
    questionCount: countQuestions(row.sections),
    updatedAt: row.updated_at.toISOString(),
    publishedNumber: row.published_number,
    hasChanges:
      row.name !== row.published_name ||
      !isSame(row.sections, row.published_sections),
  }
}

function toChecklist(row: Row): Checklist {
  return {
    ...toSummary(row),
    sections: row.sections,
    version: row.version,
    // The join gives all of these, or none.
    published:
      row.number !== null &&
      row.published_at &&
      row.publisher_name !== null &&
      row.published_name !== null &&
      row.published_sections
        ? {
            number: row.number,
            publishedAt: row.published_at.toISOString(),
            publisherName: row.publisher_name,
            name: row.published_name,
            sections: row.published_sections,
          }
        : null,
  }
}
