import type { Building, ChecklistItem } from '@property/api-contract'
import { withoutHidden } from '@property/checklist-rules'
import { USERS } from './companies'
import type { StoredChecklist } from './stored-checklist'
import { type StoredInspection, newInspection } from './stored-inspection'

type Found = Readonly<Record<string, { value?: string; note: string }>>

// What every third inspection found, by the id of the question.
const FOUND: readonly Found[] = [
  {
    stairs: { note: 'The light on the second floor does not turn on.' },
    doors: { note: 'The back door does not lock by itself.' },
  },
  { roof: { note: 'Leaves block the gutter on the north side.' } },
  {
    water: { note: 'There is a damp spot under the main valve.' },
    extinguishers: { note: 'The one in the cellar expired last month.' },
  },
]
// The same for the long checklist. The readings and answers lead to more questions.
const FOUND_YEARLY: readonly Found[] = [
  {
    'heat-source': { value: 'boiler', note: '' },
    'boiler-pressure': { value: '0.4', note: 'The boiler loses water.' },
    'lift-ride': { value: 'noise', note: 'It squeaks on the way down.' },
  },
  {
    walls: { value: 'loose', note: 'We closed the path under them.' },
    'walls-where': { value: 'Above the main door', note: '' },
  },
  {
    'hot-water': { value: '49', note: 'The valve is stuck.' },
    water: { note: 'The wall behind the washing machines is wet.' },
    damp: { value: '32', note: 'It is wet up to one metre.' },
  },
]

/** An answer that is no fault. */
function goodAnswer({
  type,
  options,
  min,
  max,
  isRequired,
}: ChecklistItem): string {
  if (type === 'check') return 'pass'
  if (type === 'number') return isRequired ? String(max ?? min ?? 1) : ''
  return options.find(({ isFault }) => !isFault)?.id ?? ''
}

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
          const samples = isYearly ? FOUND_YEARLY : FOUND
          const found: Found =
            index % 3 === 0 || isYearly
              ? samples[Math.floor(index / 2) % samples.length]
              : {}

          const inspector = inspectors[index % inspectors.length]
          const draft = newInspection(
            building,
            inspector.id,
            isYearly ? first : second,
          )
          const items = new Map(
            draft.sections.flatMap((section) =>
              section.items.map((item) => [item.id, item]),
            ),
          )
          const answers = draft.answers.map((answer) => {
            const item = items.get(answer.itemId)
            const special = found[answer.itemId]
            const value = special
              ? (special.value ?? 'fail')
              : item
                ? goodAnswer(item)
                : ''
            return {
              ...answer,
              values: value ? [value] : [],
              note: special?.note ?? '',
            }
          })
          return [
            {
              ...draft,
              id: `${id}-first`,
              startedAt: `${lastInspectedOn}T08:00:00.000Z`,
              submittedAt: `${lastInspectedOn}T09:30:00.000Z`,
              answers: withoutHidden(draft.sections, answers),
            },
          ]
        }),
      ]
    }),
  )
}
