import type { Answer } from '@property/api-contract'
import { isComplete, withoutHidden } from '@property/checklist-rules'
import { HttpProblem } from '@property/http-server'
import { sql } from 'kysely'
import type { Person } from '../../common/auth/tokens.ts'
import { conflict, idOf, invalid, notFound } from '../../common/requests.ts'
import type { Work } from '../../infra/db/database.ts'
import {
  canEdit,
  checklistsFor,
  findBuilding,
  isPublished,
} from './inspections.repository.ts'
import type { AnswerUpdate, NewInspection } from './inspections.schemas.ts'
import { hasPhotos, keepOnlyPhotos, removePhotos } from './photos.repository.ts'

// What the person who started an inspection can do until it is submitted. All of these need a
// transaction of `inCompany`.

export async function buildingOf(transaction: Work, id: string) {
  const building = await findBuilding(transaction, idOf(id))
  if (!building) throw notFound()
  return building
}

/** Gives the draft that this person has already, or a new one. */
export async function startInspection(
  transaction: Work,
  tenantId: string,
  person: Person,
  { buildingId, checklistId }: NewInspection,
): Promise<{ id: string; isNew: boolean }> {
  const building = await buildingOf(transaction, buildingId)

  const findDraft = () =>
    transaction
      .selectFrom('inspections')
      .select('id')
      .where('building_id', '=', building.id)
      .where('inspector_subject', '=', person.subject)
      .where('submitted_at', 'is', null)
  const draft = await findDraft().executeTakeFirst()
  if (draft) return { id: draft.id, isNew: false }

  const checklist = (await checklistsFor(transaction, building)).find(
    ({ id }) => id === checklistId,
  )
  if (!checklist) {
    throw (await isPublished(transaction, idOf(checklistId)))
      ? invalid()
      : notFound()
  }

  const { name, number, sections } = checklist
  const answers = sections
    .flatMap(({ items }) => items)
    .map(({ id }): Answer => {
      return { itemId: id, values: [], note: '', photoIds: [] }
    })
  const added = await transaction
    .insertInto('inspections')
    .values({
      tenant_id: tenantId,
      building_id: building.id,
      inspector_subject: person.subject,
      inspector_name: person.name,
      checklist_name: name,
      checklist_number: number,
      sections: JSON.stringify(sections),
      answers: JSON.stringify(answers),
    })
    // Another request of this person can be faster.
    .onConflict((on) =>
      on
        .columns(['building_id', 'inspector_subject'])
        .where('submitted_at', 'is', null)
        .doNothing(),
    )
    .returning('id')
    .executeTakeFirst()
  return added
    ? { id: added.id, isNew: true }
    : { ...(await findDraft().executeTakeFirstOrThrow()), isNew: false }
}

/** Gives the draft, or refuses. Other changes wait until this transaction ends. */
export async function lockDraft(transaction: Work, person: Person, id: string) {
  const row = await transaction
    .selectFrom('inspections')
    .selectAll()
    .where('id', '=', idOf(id))
    .forUpdate()
    .executeTakeFirst()
  if (!row) throw notFound()
  if (!canEdit(row, person)) {
    throw new HttpProblem(403, 'forbidden', 'You cannot change this inspection')
  }
  return row
}

/** Gives the new version. */
export async function saveAnswer(
  transaction: Work,
  person: Person,
  id: string,
  itemId: string,
  { values, note, photoIds, version, saveId }: AnswerUpdate,
): Promise<number> {
  const draft = await lockDraft(transaction, person, id)
  // This save arrived before, and only our answer to it was lost.
  if (saveId === draft.last_save_id) return draft.version
  if (version !== draft.version) throw conflict()

  const before = draft.answers.find((each) => each.itemId === itemId)
  if (!before) throw notFound()
  if (!(await hasPhotos(transaction, id, photoIds))) throw invalid()

  const answers = draft.answers.map((each) =>
    each === before ? { itemId, values, note, photoIds } : each,
  )
  await transaction
    .updateTable('inspections')
    .set({
      answers: JSON.stringify(answers),
      version: version + 1,
      last_save_id: saveId,
    })
    .where('id', '=', id)
    .execute()

  const used = photosOf(answers)
  await removePhotos(
    transaction,
    before.photoIds.filter((each) => !used.includes(each)),
  )
  return version + 1
}

export async function submitInspection(
  transaction: Work,
  person: Person,
  id: string,
  version: number,
): Promise<void> {
  const draft = await lockDraft(transaction, person, id)
  if (version !== draft.version) throw conflict()
  if (!isComplete(draft.sections, draft.answers)) throw invalid()

  const answers = withoutHidden(draft.sections, draft.answers)
  await transaction
    .updateTable('inspections')
    .set({
      answers: JSON.stringify(answers),
      submitted_at: new Date(),
      version: version + 1,
    })
    .where('id', '=', id)
    .execute()
  // This also removes photos that no answer ever got.
  await keepOnlyPhotos(transaction, id, photosOf(answers))

  // People do not edit this field, so the version stays and their changes still save.
  await transaction
    .updateTable('buildings')
    // The buildings are in Finland, and the server can be anywhere.
    .set({
      last_inspected_on: sql`(now() at time zone 'Europe/Helsinki')::date`,
    })
    .where('id', '=', draft.building_id)
    .execute()
}

const photosOf = (answers: readonly Answer[]) =>
  answers.flatMap(({ photoIds }) => photoIds)
