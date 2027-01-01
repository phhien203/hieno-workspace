import type { Building } from '@property/api-contract'
import { withoutHidden } from '@property/checklist-rules'
import { demoAnswers } from '@property/demo-data'
import { USERS } from './companies'
import type { StoredChecklist } from './stored-checklist'
import { type StoredInspection, newInspection } from './stored-inspection'

/** Gives each building with a date the inspection that explains the date. */
export function seedInspections(
  buildings: Readonly<Record<string, readonly Building[]>>,
  checklists: Readonly<Record<string, readonly StoredChecklist[]>>,
): Record<string, StoredInspection[]> {
  return Object.fromEntries(
    Object.entries(buildings).map(([tenant, all]) => {
      const inspectors = USERS.filter(({ roles }) => roles[tenant])
      const [first, second = first] = checklists[tenant].flatMap(
        ({ published }) => published ?? [],
      )
      return [
        tenant,
        all.flatMap((building, index) => {
          const { id, lastInspectedOn } = building
          if (!lastInspectedOn) return []

          // The first company does the long and the short one in turns.
          const isYearly = first !== second && index % 2 === 1

          const inspector = inspectors[index % inspectors.length]
          const draft = newInspection(
            building,
            inspector.id,
            isYearly ? first : second,
          )
          return [
            {
              ...draft,
              id: `${id}-first`,
              startedAt: `${lastInspectedOn}T08:00:00.000Z`,
              submittedAt: `${lastInspectedOn}T09:30:00.000Z`,
              answers: withoutHidden(
                draft.sections,
                demoAnswers(draft.sections, index, isYearly),
              ),
            },
          ]
        }),
      ]
    }),
  )
}
