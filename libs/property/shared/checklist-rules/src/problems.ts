import type {
  ChecklistItem,
  ChecklistSection,
  QuestionType,
} from '@property/api-contract'
import { BUILDING_KINDS } from './building-kinds.ts'

/** Why people cannot publish a checklist. */
export interface ChecklistProblem {
  readonly sectionId: string
  /** Null when it is about the section itself. */
  readonly itemId: string | null
  readonly message: string
}

export function hasOptions(type: QuestionType): boolean {
  return type === 'choice' || type === 'several'
}

/** The answers that people choose from. A rule can only depend on a question that has some. */
export function answersOf({
  type,
  options,
}: ChecklistItem): { value: string; label: string }[] {
  if (type === 'check') {
    return [
      { value: 'pass', label: 'Pass' },
      { value: 'fail', label: 'Fail' },
      { value: 'not-applicable', label: 'Not applicable' },
    ]
  }
  return hasOptions(type)
    ? options.map(({ id, label }) => ({ value: id, label }))
    : []
}

/** Everything that would confuse an inspector, in the order of the checklist. */
export function findProblems(
  sections: readonly ChecklistSection[],
): ChecklistProblem[] {
  const problems: ChecklistProblem[] = []
  const before = new Map<
    string,
    { item: ChecklistItem; section: ChecklistSection }
  >()
  const ids = new Set(
    sections.flatMap(({ items }) => items.map(({ id }) => id)),
  )

  for (const section of sections) {
    const add = (itemId: string | null, message: string) =>
      problems.push({ sectionId: section.id, itemId, message })

    if (!section.title.trim()) add(null, 'Give the section a title')
    if (section.items.length === 0) add(null, 'Add a question to the section')

    for (const item of section.items) {
      for (const message of problemsOfItem(item)) add(item.id, message)

      const source = item.askWhen && before.get(item.askWhen.itemId)
      if (item.askWhen && !source) {
        add(
          item.id,
          ids.has(item.askWhen.itemId)
            ? 'The rule depends on a question that comes later. Move one of them'
            : 'The rule depends on a question that is gone. Choose another one',
        )
      } else if (item.askWhen && source) {
        const known = answersOf(source.item).map(({ value }) => value)
        if (known.length === 0) {
          add(item.id, 'The rule depends on a question without fixed answers')
        } else if (item.askWhen.values.length === 0) {
          add(item.id, 'Choose the answers for the rule')
        } else if (!item.askWhen.values.every((each) => known.includes(each))) {
          add(item.id, 'The rule depends on an answer that is gone')
        }
        if (
          !kindsOf(section).every((kind) =>
            kindsOf(source.section).includes(kind),
          )
        ) {
          add(
            item.id,
            'Some buildings never get this question, because the one in its rule is not for their type',
          )
        }
      }
      before.set(item.id, { item, section })
    }
  }
  return problems
}

const kindsOf = ({ buildingKinds }: ChecklistSection) =>
  buildingKinds.length === 0 ? BUILDING_KINDS : buildingKinds

function problemsOfItem({
  question,
  type,
  options,
  min,
  max,
}: ChecklistItem): string[] {
  const messages: string[] = []
  if (!question.trim()) messages.push('Write the question')
  if (hasOptions(type)) {
    const labels = options.map(({ label }) => label.trim().toLowerCase())
    if (options.length < 2) messages.push('Add at least two answers')
    if (labels.includes('')) messages.push('Write a text for each answer')
    if (new Set(labels.filter(Boolean)).size < labels.filter(Boolean).length) {
      messages.push('Two answers have the same text')
    }
  }
  if (type === 'number' && min !== null && max !== null && min > max) {
    messages.push('The lowest value is above the highest')
  }
  return messages
}
