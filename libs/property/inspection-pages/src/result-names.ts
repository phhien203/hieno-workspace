import type { AnswerResult } from '@property/api-contract'

export const RESULT_NAMES: Readonly<Record<AnswerResult, string>> = {
  pass: 'Pass',
  fail: 'Fail',
  'not-applicable': 'Not applicable',
}
