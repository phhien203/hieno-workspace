import { z } from 'zod'
import { PageNumber } from '../../common/paging.ts'
import { Version, text } from '../../common/requests.ts'

const NO_BUILDING = '00000000-0000-0000-0000-000000000000'

export const InspectionQuery = z.object({
  status: z.enum(['draft', 'submitted']).optional().catch(undefined),
  // An id that cannot exist finds nothing. It must not show the inspections of all buildings.
  buildingId: z.guid().optional().catch(NO_BUILDING),
  page: PageNumber,
})
export type InspectionQuery = z.output<typeof InspectionQuery>

/** A person who has a draft gets that one, whatever the checklist is. */
export const NewInspection = z.object({
  buildingId: z.string(),
  checklistId: z.string(),
})
export type NewInspection = z.output<typeof NewInspection>

const MAX_TEXT = 1000

export const AnswerUpdate = z.object({
  values: z.array(text(MAX_TEXT)).max(20),
  note: text(MAX_TEXT),
  photoIds: z.array(z.guid()).max(3),
  version: Version,
  saveId: text(100),
})
export type AnswerUpdate = z.output<typeof AnswerUpdate>

export const Submission = z.object({ version: Version })
