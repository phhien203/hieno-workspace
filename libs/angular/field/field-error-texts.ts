import { InjectionToken, type Provider } from '@angular/core'
import type { ValidationErrors } from '@angular/forms'

/** The built-in texts of `hn-field-error`, for errors without their own message. */
export interface HnFieldErrorTexts {
  readonly required: string
  readonly email: string
  readonly min: (min: number) => string
  readonly max: (max: number) => string
  readonly minLength: (length: number) => string
  readonly maxLength: (length: number) => string
  readonly pattern: string
  /** Every other error. */
  readonly invalid: string
}

const characters = (length: number) =>
  length === 1 ? '1 character' : `${length} characters`

const ENGLISH: HnFieldErrorTexts = {
  required: 'Fill in this field',
  email: 'Enter an email address, such as name@example.com',
  min: (min) => `Enter ${min} or more`,
  max: (max) => `Enter ${max} or less`,
  minLength: (length) => `Enter at least ${characters(length)}`,
  maxLength: (length) => `Enter at most ${characters(length)}`,
  pattern: 'Enter the value in the requested format',
  invalid: 'Check this field',
}

export const HN_FIELD_ERROR_TEXTS = new InjectionToken<() => HnFieldErrorTexts>(
  'HN_FIELD_ERROR_TEXTS',
  { factory: () => () => ENGLISH },
)

/**
 * Replaces built-in texts of every `hn-field-error` in an app, route or component. Texts
 * that are left out stay in English. Pass a function that reads a signal when the
 * language can change while the app runs.
 */
export function hnProvideFieldErrorTexts(
  texts: Partial<HnFieldErrorTexts> | (() => Partial<HnFieldErrorTexts>),
): Provider {
  const read = typeof texts === 'function' ? texts : () => texts
  return {
    provide: HN_FIELD_ERROR_TEXTS,
    useValue: () => ({ ...ENGLISH, ...read() }),
  }
}

/** The text of the first error. */
export function fieldErrorText(
  errors: ValidationErrors | null,
  texts: HnFieldErrorTexts,
): string {
  const [first] = Object.entries(errors ?? {})
  if (!first) return texts.invalid

  const [kind, detail] = first
  if (typeof detail?.message === 'string') return detail.message

  // Signal Forms and Reactive Forms use different names for the lengths.
  switch (kind) {
    case 'required':
    case 'email':
    case 'pattern':
      return texts[kind]
    case 'min':
      return texts.min(detail.min)
    case 'max':
      return texts.max(detail.max)
    case 'minLength':
      return texts.minLength(detail.minLength)
    case 'minlength':
      return texts.minLength(detail.requiredLength)
    case 'maxLength':
      return texts.maxLength(detail.maxLength)
    case 'maxlength':
      return texts.maxLength(detail.requiredLength)
    default:
      return texts.invalid
  }
}
