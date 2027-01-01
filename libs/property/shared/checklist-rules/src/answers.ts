import type {
  BuildingKind,
  ChecklistItem,
  ChecklistSection,
} from '@property/api-contract'
import { answersOf, hasOptions } from './problems.ts'

/** The parts of an answer that the rules need. */
export interface AnswerValues {
  readonly itemId: string
  readonly values: readonly string[]
  readonly note: string
}

const NUMBER = /^\s*[-−]?\d+([.,]\d+)?\s*$/

function toNumber(text: string | undefined): number | undefined {
  return text !== undefined && NUMBER.test(text)
    ? Number(text.replace(',', '.').replace('−', '-'))
    : undefined
}

/** The sections for a type of building. */
export function sectionsFor(
  sections: readonly ChecklistSection[],
  kind: BuildingKind,
): ChecklistSection[] {
  return sections.filter(
    ({ buildingKinds }) =>
      buildingKinds.length === 0 || buildingKinds.includes(kind),
  )
}

/** All questions, also those that depend on an answer. */
export function countQuestions(sections: readonly ChecklistSection[]): number {
  return sections.flatMap(({ items }) => items).length
}

/** The questions to ask with these answers. A section without questions is left out. */
export function visibleSections(
  sections: readonly ChecklistSection[],
  answers: readonly AnswerValues[],
): ChecklistSection[] {
  const valuesOf = new Map(answers.map((each) => [each.itemId, each.values]))
  // A question comes after the one that it depends on, so one pass is enough.
  const asked = new Set<string>()
  return sections
    .map((section) => ({
      ...section,
      items: section.items.filter(({ id, askWhen }) => {
        const isAsked =
          !askWhen ||
          (asked.has(askWhen.itemId) &&
            !!valuesOf
              .get(askWhen.itemId)
              ?.some((value) => askWhen.values.includes(value)))
        if (isAsked) asked.add(id)
        return isAsked
      }),
    }))
    .filter(({ items }) => items.length > 0)
}

/** Whether the answer is a fault. An answer that is not finished is none. */
export function isFault(
  { type, options, min, max }: ChecklistItem,
  values: readonly string[],
): boolean {
  if (type === 'check') return values[0] === 'fail'
  if (hasOptions(type)) {
    return options.some(({ id, isFault }) => isFault && values.includes(id))
  }
  if (type === 'number') {
    const number = toNumber(values[0])
    return (
      number !== undefined &&
      ((min !== null && number < min) || (max !== null && number > max))
    )
  }
  return false
}

const isBlank = (values: readonly string[]) =>
  !values.some((value) => value.trim())

/** What people have to do before they submit this answer, or undefined. */
export function problemWithAnswer(
  item: ChecklistItem,
  values: readonly string[],
): string | undefined {
  const isEmpty = isBlank(values)
  if (isEmpty && !item.isRequired) return undefined

  switch (item.type) {
    case 'number':
      if (isEmpty) return 'Enter a number'
      return toNumber(values[0]) === undefined
        ? 'Enter a number, such as 21.5'
        : undefined
    case 'text':
      return isEmpty ? 'Write an answer' : undefined
    default: {
      const known = answersOf(item).map(({ value }) => value)
      return !isEmpty && values.every((value) => known.includes(value))
        ? undefined
        : 'Choose an answer'
    }
  }
}

function askedAnswers(
  sections: readonly ChecklistSection[],
  answers: readonly AnswerValues[],
) {
  const byItem = new Map(answers.map((each) => [each.itemId, each]))
  return visibleSections(sections, answers)
    .flatMap(({ items }) => items)
    .map((item) => {
      const { values = [], note = '' } = byItem.get(item.id) ?? {}
      return { item, values, note }
    })
}

export function countAnswers(
  sections: readonly ChecklistSection[],
  answers: readonly AnswerValues[],
) {
  const asked = askedAnswers(sections, answers)
  return {
    itemCount: asked.length,
    answeredCount: asked.filter(
      ({ item, values }) =>
        !isBlank(values) && !problemWithAnswer(item, values),
    ).length,
    faultCount: asked.filter(({ item, values }) => isFault(item, values))
      .length,
  }
}

/** Whether people can submit these answers. */
export function isComplete(
  sections: readonly ChecklistSection[],
  answers: readonly AnswerValues[],
): boolean {
  return askedAnswers(sections, answers).every(
    ({ item, values, note }) =>
      !problemWithAnswer(item, values) &&
      (!isFault(item, values) || note.trim() !== ''),
  )
}

/** Empties the answers to questions that are no longer asked. */
export function withoutHidden<T extends AnswerValues>(
  sections: readonly ChecklistSection[],
  answers: readonly T[],
): T[] {
  const asked = new Set(
    visibleSections(sections, answers).flatMap(({ items }) =>
      items.map(({ id }) => id),
    ),
  )
  return answers.map((each) =>
    asked.has(each.itemId)
      ? each
      : { ...each, values: [], note: '', photoIds: [] },
  )
}

/** The question with its answer, on one line. */
export function joinAnswer(question: string, answer: string): string {
  return /[?!:]\s*$/.test(question)
    ? `${question} ${answer}`
    : `${question}: ${answer}`
}

/** The answer as people read it, such as `0.4 bar`. Empty when there is none. */
export function formatAnswer(
  item: ChecklistItem,
  values: readonly string[],
): string {
  if (isBlank(values)) return ''
  const [first = ''] = values
  if (item.type === 'text') return first
  if (item.type === 'number') return `${first.trim()} ${item.unit}`.trim()
  return answersOf(item)
    .filter(({ value }) => values.includes(value))
    .map(({ label }) => label)
    .join(', ')
}
