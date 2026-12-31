import { toAsciiDigits } from '../input/typed-input'

// A date here is a text such as `2026-12-31`, the same as in the form. It has no time or
// time zone, so it is the same day everywhere, and texts compare in the order of the days.
// `Date` only does the arithmetic, always in UTC.

const toDate = (date: string) => new Date(`${date}T00:00:00Z`)

// The text has room for four digits. Moving further stays at the first or last date.
const FIRST = '0001-01-01'
const LAST = '9999-12-31'

function toText(date: Date): string {
  if (date.getUTCFullYear() < 1) return FIRST
  if (date.getUTCFullYear() > 9999) return LAST
  return date.toISOString().slice(0, 10)
}

/** The date with these numbers, or `undefined` if the calendar has no such day. */
export function dateOf(
  year: string,
  month: string,
  day: string,
): string | undefined {
  const date = `${year}-${month.padStart(2, '0')}-${day.padStart(2, '0')}`
  const parsed = toDate(date)
  // Some browsers turn 31 April into 1 May.
  return !Number.isNaN(parsed.getTime()) && toText(parsed) === date
    ? date
    : undefined
}

/** The current day where the person is. */
export function today(): string {
  const now = new Date()
  return toText(
    new Date(Date.UTC(now.getFullYear(), now.getMonth(), now.getDate())),
  )
}

export const yearOf = (date: string) => Number(date.slice(0, 4))

/** From 1 to 12. */
export const monthOf = (date: string) => Number(date.slice(5, 7))

/** From 0, which is Sunday, to 6. */
export const weekdayOf = (date: string) => toDate(date).getUTCDay()

export const firstOfMonth = (date: string) => `${date.slice(0, 8)}01`

export function lastOfMonth(date: string): string {
  const result = toDate(date)
  // Day 0 of the next month.
  result.setUTCMonth(result.getUTCMonth() + 1, 0)
  return toText(result)
}

export function addDays(date: string, days: number): string {
  const result = toDate(date)
  result.setUTCDate(result.getUTCDate() + days)
  return toText(result)
}

/** The same day in another month, or the last day if that month is shorter. */
export function addMonths(date: string, months: number): string {
  const result = toDate(date)
  const day = result.getUTCDate()
  result.setUTCMonth(result.getUTCMonth() + months)
  // A day that does not exist moves into the next month.
  if (result.getUTCDate() !== day) result.setUTCDate(0)
  return toText(result)
}

/** `min` and `max` are empty when there is no limit. */
export function clampDate(date: string, min: string, max: string): string {
  if (min && date < min) return min
  return max && date > max ? max : date
}

export function formatDate(
  date: string,
  locale: string,
  options: Intl.DateTimeFormatOptions,
): string {
  return new Intl.DateTimeFormat(locale, {
    ...options,
    // Some languages have another calendar by default, but the form does not.
    calendar: 'gregory',
    timeZone: 'UTC',
  }).format(toDate(date))
}

const PARTS = /YYYY|MM?|DD?/g

/** Writes a date in a format such as `D.M.YYYY`. */
export function writeDate(date: string, format: string): string {
  const [year, month, day] = date.split('-')
  const parts: Record<string, string> = {
    YYYY: year,
    MM: month,
    M: String(Number(month)),
    DD: day,
    D: String(Number(day)),
  }
  return format.replace(PARTS, (part) => parts[part])
}

/**
 * Reads a date with its parts in the order of the format. Any usual separator is right, and
 * so are eight digits without one. It also reads `YYYY-MM-DD`, which browsers fill in.
 */
export function readDate(text: string, format: string): string | undefined {
  const parts = format.match(PARTS) ?? []
  const separators = format.split(PARTS).map(escapeForRegExp)
  const group = (part: string, short: string) =>
    `(?<${part[0]}>\\d{${part === 'YYYY' ? '4' : short}})`
  const usual = '\\s*[./\\-\\s]\\s*'

  const patterns = [
    '(?<Y>\\d{4})-(?<M>\\d{1,2})-(?<D>\\d{1,2})',
    // Exactly as the format, which can have any other text between the parts.
    separators
      .map(
        (text, index) =>
          text + (parts[index] ? group(parts[index], '1,2') : ''),
      )
      .join(''),
    `${parts.map((part) => group(part, '1,2')).join(usual)}\\.?`,
    parts.map((part) => group(part, '2')).join(''),
  ]
  for (const pattern of patterns) {
    const { Y, M, D } = new RegExp(`^${pattern}$`).exec(text)?.groups ?? {}
    if (Y && M && D) return dateOf(Y, M, D)
  }
  return undefined
}

function escapeForRegExp(text: string): string {
  return text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
}

/** Reads what people typed, also with the digits of another keyboard. */
export function parseDate(text: string, format: string): string | undefined {
  return readDate(toAsciiDigits(text.trim()), format)
}
