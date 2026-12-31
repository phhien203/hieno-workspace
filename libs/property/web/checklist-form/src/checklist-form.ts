import {
  type Signal,
  type WritableSignal,
  computed,
  signal,
} from '@angular/core'
import {
  type FieldTree,
  applyEach,
  form,
  hidden,
  maxLength,
  required,
  validate,
} from '@angular/forms/signals'
import type { ChecklistItem, ChecklistSection } from '@property/api-contract'
import {
  countAnswers,
  isFault,
  problemWithAnswer,
  visibleSections,
} from '@property/checklist-rules'
import { type AnswerDraft, toValues, valuesOf } from './answer-draft'

/** The questions to show now, with the field of each one. */
interface ShownSection {
  readonly id: string
  readonly title: string
  readonly items: readonly {
    readonly item: ChecklistItem
    readonly field: FieldTree<AnswerDraft>
  }[]
}

export interface ChecklistForm {
  readonly fields: FieldTree<readonly AnswerDraft[]>
  readonly sections: Signal<readonly ShownSection[]>
  readonly counts: Signal<ReturnType<typeof countAnswers>>
  /** How many photos are on their way, also of questions that went away in the meantime. */
  readonly uploads: WritableSignal<number>
}

/**
 * Makes the form of a checklist. Call it in an injection context.
 *
 * @param sections They do not change.
 * @param answers One for each question, in the same order.
 */
export function checklistForm(
  sections: () => readonly ChecklistSection[],
  answers: WritableSignal<readonly AnswerDraft[]>,
): ChecklistForm {
  const items = computed(
    () =>
      new Map(
        sections().flatMap((section) =>
          section.items.map((item) => [item.id, item]),
        ),
      ),
  )
  const values = computed(() => answers().map(toValues))
  const visible = computed(() => visibleSections(sections(), values()))
  const visibleIds = computed(
    () => new Set(visible().flatMap((each) => each.items.map(({ id }) => id))),
  )

  const fields = form(answers, (path) => {
    applyEach(path, (answer) => {
      hidden(answer, {
        when: ({ value }) => !visibleIds().has(value().itemId),
      })
      required(answer.value, {
        when: ({ valueOf }) => {
          const item = items().get(valueOf(answer.itemId))
          return !!item?.isRequired && item.type !== 'several'
        },
        message: ({ valueOf }) => {
          const item = items().get(valueOf(answer.itemId))
          return (item && problemWithAnswer(item, [])) ?? ''
        },
      })
      validate(answer.value, ({ value, valueOf }) => {
        const item = items().get(valueOf(answer.itemId))
        const message =
          item && value() ? problemWithAnswer(item, [value()]) : undefined
        return message ? { kind: 'answer', message } : undefined
      })
      validate(answer.picks, ({ value, valueOf }) => {
        const item = items().get(valueOf(answer.itemId))
        const message =
          item?.type === 'several'
            ? problemWithAnswer(item, value())
            : undefined
        return message ? { kind: 'answer', message } : undefined
      })
      maxLength(answer.value, 1000)
      maxLength(answer.note, 1000)
      validate(answer.note, ({ value, valueOf }) => {
        const item = items().get(valueOf(answer.itemId))
        const chosen = valuesOf(valueOf(answer))
        return item && isFault(item, chosen) && !value().trim()
          ? { kind: 'note', message: 'Describe what is wrong' }
          : undefined
      })
    })
  })

  return {
    fields,
    sections: computed(() => {
      const indexes = new Map(
        answers().map(({ itemId }, index) => [itemId, index]),
      )
      return visible().map(({ id, title, items }) => ({
        id,
        title,
        items: items.flatMap((item) => {
          const index = indexes.get(item.id)
          const field: FieldTree<AnswerDraft> | undefined =
            index === undefined ? undefined : fields[index]
          return field ? [{ item, field }] : []
        }),
      }))
    }),
    counts: computed(() => countAnswers(sections(), values())),
    uploads: signal(0),
  }
}
