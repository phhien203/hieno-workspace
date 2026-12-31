import { InjectionToken, type Provider } from '@angular/core'

/** The built-in texts of `hn-field-error`, for errors without their own message. */
export interface HnFieldErrorTexts {
  readonly required: string
  readonly email: string
  readonly min: (min: number) => string
  readonly max: (max: number) => string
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

const ENGLISH: HnFieldErrorTexts = {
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
}

/** @internal Provides built-in texts of a component, with English for those left out. */
export function hnProvideTexts<T extends object>(
  token: InjectionToken<() => T>,
  english: T,
  texts: Partial<T> | (() => Partial<T>),
): Provider {
  const read = typeof texts === 'function' ? texts : () => texts
  return { provide: token, useValue: () => ({ ...english, ...read() }) }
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
  return hnProvideTexts(HN_FIELD_ERROR_TEXTS, ENGLISH, texts)
}

/** The text of one error. `details` comes from the app, so it can be anything. */
export function fieldErrorText(
  kind: string,
  details: unknown,
  texts: HnFieldErrorTexts,
): string {
  const values = Object(details) as Record<string, unknown>
  const { message } = values
  if (typeof message === 'string' && message) return message

  const withLimit = (text: (limit: number) => string, limit: unknown) =>
    typeof limit === 'number' ? text(limit) : texts.invalid

  // Signal Forms and Reactive Forms use different names for the lengths.
  switch (kind) {
    case 'required':
    case 'email':
    case 'pattern':
    case 'time':
    case 'phone':
      return texts[kind]
    case 'date': {
      const { example } = values
      return typeof example === 'string' ? texts.date(example) : texts.invalid
    }
    case 'min':
      return withLimit(texts.min, values['min'])
    case 'max':
      return withLimit(texts.max, values['max'])
    case 'minLength':
      return withLimit(texts.minLength, values['minLength'])
    case 'minlength':
      return withLimit(texts.minLength, values['requiredLength'])
    case 'maxLength':
      return withLimit(texts.maxLength, values['maxLength'])
    case 'maxlength':
      return withLimit(texts.maxLength, values['requiredLength'])
    default:
      return texts.invalid
  }
}
