import type {
  Answer,
  Building,
  ChecklistSection,
  Fault,
  Inspection,
  InspectionSummary,
} from '@property/api-contract'
import { USERS } from './companies'

/** An inspection as the backend keeps it. */
export interface StoredInspection {
  readonly id: string
  readonly buildingId: string
  readonly inspectorId: string
  readonly startedAt: string
  readonly submittedAt: string | null
  readonly version: number
  readonly lastSaveId: string | null
  readonly sections: readonly ChecklistSection[]
  readonly answers: readonly Answer[]
}

export function newInspection(
  buildingId: string,
  inspectorId: string,
  sections: readonly ChecklistSection[],
): StoredInspection {
  return {
    id: crypto.randomUUID(),
    buildingId,
    inspectorId,
    startedAt: new Date().toISOString(),
    submittedAt: null,
    version: 1,
    lastSaveId: null,
    sections,
    answers: sections.flatMap(({ items }) =>
      items.map(({ id }) => ({
        itemId: id,
        result: null,
        note: '',
        photoIds: [],
      })),
    ),
  }
}

export function canEdit(inspection: StoredInspection, userId: string | null) {
  return !inspection.submittedAt && inspection.inspectorId === userId
}

export function isComplete({ answers }: StoredInspection): boolean {
  return answers.every(
    ({ result, note }) => result && (result !== 'fail' || note.trim()),
  )
}

const failed = ({ answers }: StoredInspection) =>
  answers.filter(({ result }) => result === 'fail')

export function toSummary(
  inspection: StoredInspection,
  buildings: readonly Building[],
  userId: string | null,
): InspectionSummary {
  const { id, buildingId, inspectorId, answers } = inspection
  const building = buildings.find((each) => each.id === buildingId)
  return {
    id,
    building: {
      id: buildingId,
      name: building?.name ?? '',
      address: building
        ? `${building.street}, ${building.postalCode} ${building.city}`
        : '',
    },
    status: inspection.submittedAt ? 'submitted' : 'draft',
    editable: canEdit(inspection, userId),
    inspectorName: USERS.find((each) => each.id === inspectorId)?.name ?? '',
    startedAt: inspection.startedAt,
    submittedAt: inspection.submittedAt,
    itemCount: answers.length,
    answeredCount: answers.filter(({ result }) => result).length,
    faultCount: failed(inspection).length,
  }
}

export function toInspection(
  inspection: StoredInspection,
  buildings: readonly Building[],
  userId: string | null,
): Inspection {
  return {
    ...toSummary(inspection, buildings, userId),
    version: inspection.version,
    sections: [...inspection.sections],
    answers: [...inspection.answers],
  }
}

/** A draft has no faults yet, because its answers can still change. */
export function faultsOf(inspection: StoredInspection): Fault[] {
  const { id, submittedAt, sections } = inspection
  if (!submittedAt) return []

  const items = sections.flatMap((section) => section.items)
  return failed(inspection).map(({ itemId, note, photoIds }) => ({
    id: `${id}-${itemId}`,
    inspectionId: id,
    question: items.find((item) => item.id === itemId)?.question ?? '',
    note,
    photoIds,
    foundAt: submittedAt,
  }))
}
