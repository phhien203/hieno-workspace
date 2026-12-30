import type { Building } from '@property/api-contract'
import { CHECKLIST } from './checklist'
import { USERS } from './companies'
import { type StoredInspection, newInspection } from './stored-inspection'

// Item and note. Every third inspection found one or two of them.
const FAULTS: readonly (readonly [string, string])[] = [
  ['stairs', 'The light on the second floor does not turn on.'],
  ['roof', 'Leaves block the gutter on the north side.'],
  ['doors', 'The back door does not lock by itself.'],
  ['water', 'There is a damp spot under the main valve.'],
  ['extinguishers', 'The one in the cellar expired last month.'],
]

/** Gives each building with a date the inspection that explains the date. */
export function seedInspections(
  buildings: Readonly<Record<string, readonly Building[]>>,
): Record<string, StoredInspection[]> {
  return Object.fromEntries(
    Object.entries(buildings).map(([tenant, all]) => {
      const inspectors = USERS.filter(({ roles }) => roles[tenant])
      return [
        tenant,
        all.flatMap(({ id, lastInspectedOn }, index) => {
          if (!lastInspectedOn) return []

          const found = new Map(
            index % 3 === 0
              ? [
                  FAULTS[index % FAULTS.length],
                  ...(index % 2 === 0
                    ? [FAULTS[(index + 2) % FAULTS.length]]
                    : []),
                ]
              : [],
          )
          const inspector = inspectors[index % inspectors.length]
          const draft = newInspection(id, inspector.id, CHECKLIST)
          return [
            {
              ...draft,
              id: `${id}-first`,
              startedAt: `${lastInspectedOn}T08:00:00.000Z`,
              submittedAt: `${lastInspectedOn}T09:30:00.000Z`,
              answers: draft.answers.map((answer) => {
                const note = found.get(answer.itemId)
                return note
                  ? { ...answer, result: 'fail' as const, note }
                  : { ...answer, result: 'pass' as const }
              }),
            },
          ]
        }),
      ]
    }),
  )
}
