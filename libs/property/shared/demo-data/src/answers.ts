import type {
  Answer,
  ChecklistItem,
  ChecklistSection,
} from '@property/api-contract'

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

/**
 * The answers of one demo inspection, also to questions that they do not lead to. Some have faults.
 *
 * @param index The place of the building in the list. It decides what the inspector found.
 */
export function demoAnswers(
  sections: readonly ChecklistSection[],
  index: number,
  isYearly: boolean,
): Answer[] {
  const samples = isYearly ? FOUND_YEARLY : FOUND
  const found: Found =
    index % 3 === 0 || isYearly
      ? (samples[Math.floor(index / 2) % samples.length] ?? {})
      : {}
  return sections
    .flatMap(({ items }) => items)
    .map((item) => {
      const special = found[item.id]
      const value = special ? (special.value ?? 'fail') : goodAnswer(item)
      return {
        itemId: item.id,
        values: value ? [value] : [],
        note: special?.note ?? '',
        photoIds: [],
      }
    })
}
