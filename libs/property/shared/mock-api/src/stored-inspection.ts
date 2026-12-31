import type {
  Answer,
  Building,
  ChecklistSection,
  PublishedChecklist,
  Fault,
  Inspection,
  InspectionSummary,
} from '@property/api-contract'
import {
  countAnswers,
  formatAnswer,
  isFault,
  sectionsFor,
  visibleSections,
} from '@property/checklist-rules'
import { USERS } from './companies'

/** An inspection as the backend keeps it. */
export interface StoredInspection {
  readonly id: string
  readonly buildingId: string
  readonly inspectorId: string
  readonly checklist: InspectionSummary['checklist']
  readonly startedAt: string
  readonly submittedAt: string | null
  readonly version: number
  readonly lastSaveId: string | null
  readonly sections: readonly ChecklistSection[]
  readonly answers: readonly Answer[]
}

export function newInspection(
  building: Building,
  inspectorId: string,
  { name, number, sections: all }: PublishedChecklist,
): StoredInspection {
  const sections = sectionsFor(all, building.kind)
  return {
    id: crypto.randomUUID(),
    buildingId: building.id,
    inspectorId,
    checklist: { name, number },
    startedAt: new Date().toISOString(),
    submittedAt: null,
    version: 1,
    lastSaveId: null,
    sections,
    answers: sections.flatMap(({ items }) =>
      items.map(({ id }) => ({
        itemId: id,
        values: [],
        note: '',
        photoIds: [],
      })),
    ),
  }
}

export function canEdit(inspection: StoredInspection, userId: string | null) {
  return !inspection.submittedAt && inspection.inspectorId === userId
}

export function toSummary(
  inspection: StoredInspection,
  buildings: readonly Building[],
  userId: string | null,
): InspectionSummary {
  const { id, buildingId, inspectorId, checklist } = inspection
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
    checklist,
    status: inspection.submittedAt ? 'submitted' : 'draft',
    editable: canEdit(inspection, userId),
    inspectorName: USERS.find((each) => each.id === inspectorId)?.name ?? '',
    startedAt: inspection.startedAt,
    submittedAt: inspection.submittedAt,
    ...countAnswers(inspection.sections, inspection.answers),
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
  const { id, submittedAt, sections, answers } = inspection
  if (!submittedAt) return []

  return visibleSections(sections, answers)
    .flatMap(({ items }) => items)
    .flatMap((item) => {
      const answer = answers.find(({ itemId }) => itemId === item.id)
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
          foundAt: submittedAt,
        },
      ]
    })
}
