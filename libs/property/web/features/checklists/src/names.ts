import type { ChecklistItem, QuestionType } from '@property/api-contract'

export const TYPE_NAMES: Readonly<Record<QuestionType, string>> = {
  check: 'Pass or fail',
  choice: 'One answer',
  several: 'Several answers',
  number: 'Number',
  text: 'Text',
}

export const nameOf = ({ question }: ChecklistItem) =>
  question.trim() || 'New question'
