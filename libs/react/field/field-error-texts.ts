'use client'
import { createTexts } from '../shared'
import type { HnFieldProblem } from './validity'

/** The built-in texts of `HnFieldError`, for errors without their own message. */
export interface HnFieldErrorTexts {
  readonly required: string
  readonly email: string
  readonly min: (min: number | string) => string
  readonly max: (max: number | string) => string
  readonly minLength: (length: number) => string
  readonly maxLength: (length: number) => string
  readonly pattern: string
  /** `example` is a date in the format of the app. */
  readonly date: (example: string) => string
  readonly time: string
  readonly phone: string
  /** Every other error. */
  readonly invalid: string
}

const characters = (length: number) =>
  length === 1 ? '1 character' : `${length} characters`

/**
 * Replaces built-in texts of every `HnFieldError` inside it. Texts that are left out stay the
 * same.
 */
export const [HnFieldErrorTextsProvider, useFieldErrorTexts] =
  createTexts<HnFieldErrorTexts>({
    required: 'Fill in this field',
    email: 'Enter an email address, such as name@example.com',
    min: (min) => `Enter ${min} or more`,
    max: (max) => `Enter ${max} or less`,
    minLength: (length) => `Enter at least ${characters(length)}`,
    maxLength: (length) => `Enter at most ${characters(length)}`,
    pattern: 'Enter the value in the requested format',
    date: (example) => `Enter a date, such as ${example}`,
    time: 'Enter a time, such as 14:30',
    phone: 'Enter a phone number, such as +358 40 123 4567',
    invalid: 'Check this field',
  })

/** The text of one problem. @internal */
export function fieldErrorText(
  problem: HnFieldProblem | undefined,
  texts: HnFieldErrorTexts,
): string {
  if (!problem) return texts.invalid

  switch (problem.kind) {
    case 'custom':
      return problem.message
    case 'min':
    case 'max':
      return texts[problem.kind](problem.limit)
    case 'minLength':
    case 'maxLength':
      return texts[problem.kind](problem.limit)
    case 'date':
      return texts.date(problem.example)
    default:
      return texts[problem.kind]
  }
}
