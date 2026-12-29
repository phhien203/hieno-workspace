// A date here is a text such as `2026-12-31`, the same as in the form. It has no time or
// time zone, so it is the same day everywhere, and texts compare in the order of the days.
// `Date` only does the arithmetic, always in UTC.

const toDate = (date: string) => new Date(`${date}T00:00:00Z`)
const toText = (date: Date) => date.toISOString().slice(0, 10)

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

export const lastOfMonth = (date: string) =>
  addDays(addMonths(firstOfMonth(date), 1), -1)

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
    timeZone: 'UTC',
  }).format(toDate(date))
}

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
  return format.replace(/YYYY|MM?|DD?/g, (part) => parts[part])
}

/**
 * Reads a date with its parts in the order of the format. Any usual separator is right, and
 * so are eight digits without one. It also reads `YYYY-MM-DD`, which browsers fill in.
 */
export function readDate(text: string, format: string): string | undefined {
  const iso = /^(\d{4})-(\d{1,2})-(\d{1,2})$/.exec(text)
  if (iso) return dateOf(iso[1], iso[2], iso[3])

  const order = (format.match(/Y+|M+|D+/g) ?? []).map((part) => part[0])
  const pattern = (separator: string, short: string) =>
    new RegExp(
      `^${order
        .map((part) => `(?<${part}>\\d{${part === 'Y' ? '4' : short}})`)
        .join(separator)}\\.?$`,
    )
  const match =
    pattern('\\s*[./\\-\\s]\\s*', '1,2').exec(text) ??
    pattern('', '2').exec(text)
  const { Y, M, D } = match?.groups ?? {}
  return Y && M && D ? dateOf(Y, M, D) : undefined
}
