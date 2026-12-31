import type { Answer, ChecklistSection } from '@property/api-contract'
import type { AnswerValues } from '@property/checklist-rules'

/** An answer while people change it, in a shape that fits form controls. */
export interface AnswerDraft {
  readonly itemId: string
  /** The option, number or text. */
  readonly value: string
  /** The options of a question with several answers. */
  readonly picks: readonly string[]
  readonly note: string
  readonly photoIds: readonly string[]
}

/** Gives a draft for each question, also when it has no answer yet. */
export function toDrafts(
  sections: readonly ChecklistSection[],
  answers: readonly Answer[],
): AnswerDraft[] {
  const byItem = new Map(answers.map((each) => [each.itemId, each]))
  return sections
    .flatMap(({ items }) => items)
    .map(({ id, type }) => {
      const { values = [], note = '', photoIds = [] } = byItem.get(id) ?? {}
      const isSeveral = type === 'several'
      return {
        itemId: id,
        value: isSeveral ? '' : (values[0] ?? ''),
        picks: isSeveral ? values : [],
        note,
        photoIds,
      }
    })
}

export function valuesOf({ value, picks }: AnswerDraft): string[] {
  return value ? [value] : [...picks]
}

export const toValues = (draft: AnswerDraft): AnswerValues => ({
  itemId: draft.itemId,
  values: valuesOf(draft),
  note: draft.note,
})
