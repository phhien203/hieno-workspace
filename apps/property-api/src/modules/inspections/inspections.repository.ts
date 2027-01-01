import type {
  ChecklistChoice,
  Fault,
  Inspection,
  InspectionPage,
  InspectionSummary,
} from '@property/api-contract'
import {
  countAnswers,
  countQuestions,
  formatAnswer,
  isFault,
  sectionsFor,
  visibleSections,
} from '@property/checklist-rules'
import { type Selectable, sql } from 'kysely'
import type { Person } from '../../common/auth/tokens.ts'
import { PAGE_SIZE, pageAt } from '../../common/paging.ts'
import type { Tables, Work } from '../../infra/db/database.ts'
import type { InspectionQuery } from './inspections.schemas.ts'

// All of these need a transaction of `inCompany`. Without it, the database hides every row.

const withBuilding = (transaction: Work) =>
  transaction
    .selectFrom('inspections')
    .innerJoin('buildings', 'buildings.id', 'inspections.building_id')
    .selectAll('inspections')
    .select([
      'buildings.name as building_name',
      'buildings.street',
      'buildings.postal_code',
      'buildings.city',
    ])

type Row = Awaited<
  ReturnType<ReturnType<typeof withBuilding>['execute']>
>[number]

export async function listInspections(
  transaction: Work,
  person: Person,
  { status, buildingId, page: wanted }: InspectionQuery,
): Promise<InspectionPage> {
  let found = withBuilding(transaction)
  if (status) {
    found = found.where(
      'submitted_at',
      status === 'draft' ? 'is' : 'is not',
      null,
    )
  }
  if (buildingId) found = found.where('building_id', '=', buildingId)

  const { count } = await found
    .clearSelect()
    .select(({ fn }) => fn.countAll<string>().as('count'))
    .executeTakeFirstOrThrow()
  const total = Number(count)
  const { page, pageCount, offset } = pageAt(total, wanted)
  const rows = await found
    .orderBy(sql`coalesce(submitted_at, started_at)`, 'desc')
    .orderBy('inspections.id')
    .limit(PAGE_SIZE)
    .offset(offset)
    .execute()
  return {
    items: rows.map((row) => toSummary(row, person)),
    page,
    pageCount,
    total,
  }
}

export async function findInspection(
  transaction: Work,
  person: Person,
  id: string,
): Promise<Inspection | undefined> {
  const row = await withBuilding(transaction)
    .where('inspections.id', '=', id)
    .executeTakeFirst()
  return (
    row && {
      ...toSummary(row, person),
      version: row.version,
      sections: row.sections,
      answers: row.answers,
    }
  )
}

export function findBuilding(transaction: Work, id: string) {
  return transaction
    .selectFrom('buildings')
    .select(['id', 'kind'])
    .where('id', '=', id)
    .executeTakeFirst()
}

type Building = NonNullable<Awaited<ReturnType<typeof findBuilding>>>

/**
 * The published checklists with only the sections for this building. Without questions, a building
 * would pass that nobody looked at, so those are left out.
 */
export async function checklistsFor(transaction: Work, { kind }: Building) {
  const rows = await publishedChecklists(transaction)
    .orderBy(sql`checklist_versions.name collate "fi-x-icu"`)
    .orderBy('checklists.id')
    .execute()
  return rows
    .map((row) => ({ ...row, sections: sectionsFor(row.sections, kind) }))
    .filter(({ sections }) => countQuestions(sections) > 0)
}

export type UsableChecklist = Awaited<ReturnType<typeof checklistsFor>>[number]

export async function isPublished(
  transaction: Work,
  checklistId: string,
): Promise<boolean> {
  const row = await publishedChecklists(transaction)
    .where('checklists.id', '=', checklistId)
    .executeTakeFirst()
  return row !== undefined
}

const publishedChecklists = (transaction: Work) =>
  transaction
    .selectFrom('checklists')
    .innerJoin('checklist_versions', (join) =>
      join
        .onRef('checklist_versions.checklist_id', '=', 'checklists.id')
        .onRef('checklist_versions.number', '=', 'checklists.published_number'),
    )
    .select([
      'checklists.id',
      'checklist_versions.name',
      'checklist_versions.number',
      'checklist_versions.sections',
    ])

export function toChoice({
  id,
  name,
  sections,
}: UsableChecklist): ChecklistChoice {
  return { id, name, questionCount: countQuestions(sections) }
}

export async function listFaults(
  transaction: Work,
  buildingId: string,
): Promise<Fault[]> {
  const rows = await transaction
    .selectFrom('inspections')
    .selectAll()
    .where('building_id', '=', buildingId)
    .where('submitted_at', 'is not', null)
    .orderBy('submitted_at', 'desc')
    .orderBy('id')
    .execute()
  return rows.flatMap(faultsOf)
}

/** A draft has no faults yet, because its answers can still change. */
function faultsOf({
  id,
  submitted_at,
  sections,
  answers,
}: Selectable<Tables['inspections']>): Fault[] {
  if (!submitted_at) return []

  const byItem = new Map(answers.map((answer) => [answer.itemId, answer]))
  return visibleSections(sections, answers)
    .flatMap(({ items }) => items)
    .flatMap((item) => {
      const answer = byItem.get(item.id)
      if (!answer || !isFault(item, answer.values)) return []

      return [
        {
          id: `${id}-${item.id}`,
          inspectionId: id,
          question: item.question,
          answer: formatAnswer(item, answer.values),
          severity: item.severity,
          note: answer.note,
          photoIds: answer.photoIds,
          foundAt: submitted_at.toISOString(),
        },
      ]
    })
}

export function canEdit(
  row: Pick<Row, 'submitted_at' | 'inspector_subject'>,
  { subject }: Person,
): boolean {
  return !row.submitted_at && row.inspector_subject === subject
}

function toSummary(row: Row, person: Person): InspectionSummary {
  return {
    id: row.id,
    building: {
      id: row.building_id,
      name: row.building_name,
      address: `${row.street}, ${row.postal_code} ${row.city}`,
    },
    checklist: { name: row.checklist_name, number: row.checklist_number },
    status: row.submitted_at ? 'submitted' : 'draft',
    editable: canEdit(row, person),
    inspectorName: row.inspector_name,
    startedAt: row.started_at.toISOString(),
    submittedAt: row.submitted_at?.toISOString() ?? null,
    ...countAnswers(row.sections, row.answers),
  }
}
