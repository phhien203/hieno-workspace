'use client'
import { Popover } from '@base-ui/react/popover'
import '@hieno/styles/calendar.css'
import { type KeyboardEvent, useRef, useState } from 'react'
import { useIsomorphicLayoutEffect } from '../shared'
import {
  addDays,
  addMonths,
  clampDate,
  dateOf,
  firstOfMonth,
  formatDate,
  lastOfMonth,
  monthOf,
  today,
  weekdayOf,
  yearOf,
} from './date'
import type { HnDatePickerTexts } from './date-picker-texts'
import type { HnDateSettings } from './date-settings'

interface CalendarProps {
  /** The chosen date, or an empty text. */
  readonly value: string
  readonly min: string
  readonly max: string
  readonly isDateDisabled?: (date: string) => boolean
  readonly settings: HnDateSettings
  readonly texts: HnDatePickerTexts
  readonly onChoose: (date: string) => void
}

/**
 * The calendar of `HnDatePicker`. One day of the month can take focus, and the arrow keys move
 * from there. Focus stays inside until people choose a day or close the calendar.
 *
 * @internal
 */
export function Calendar({
  value,
  min,
  max,
  isDateDisabled,
  settings,
  texts,
  onChoose,
}: CalendarProps) {
  const { firstDayOfWeek, locale } = settings
  const ref = useRef<HTMLDivElement>(null)
  // The calendar opens in the browser, never on the server.
  const [now] = useState(today)
  // The day that can take focus. It decides which month people see.
  const [active, setActive] = useState(() => clampDate(value || now, min, max))
  const movesFocus = useRef(false)

  const activeDay = () =>
    ref.current?.querySelector<HTMLElement>('.hn-calendar-day[tabindex="0"]')

  useIsomorphicLayoutEffect(() => {
    if (movesFocus.current) activeDay()?.focus({ preventScroll: true })
    movesFocus.current = false
  }, [active])

  const write = (date: string, options: Intl.DateTimeFormatOptions) =>
    formatDate(date, locale, options)
  const isAvailable = (date: string) =>
    clampDate(date, min, max) === date && !isDateDisabled?.(date)
  const daysIntoWeek = (date: string) =>
    (weekdayOf(date) - firstDayOfWeek + 7) % 7
  const moveTo = (date: string) => setActive(clampDate(date, min, max))
  const moveMonth = (months: number) => moveTo(addMonths(active, months))

  const year = yearOf(active)
  const month = monthOf(active)
  const first = firstOfMonth(active)
  const last = lastOfMonth(active)
  const title = write(first, { month: 'long', year: 'numeric' })
  const goTo = (nextYear: number, nextMonth: number) =>
    moveMonth((nextYear - year) * 12 + nextMonth - month)

  const choose = (date: string) => {
    // The next arrow key moves from here.
    moveTo(date)
    if (isAvailable(date)) onChoose(date)
  }

  const dateFor = (event: KeyboardEvent): string | undefined => {
    const forward =
      getComputedStyle(event.currentTarget).direction === 'rtl' ? -1 : 1
    switch (event.key) {
      case 'ArrowLeft':
        return addDays(active, -forward)
      case 'ArrowRight':
        return addDays(active, forward)
      case 'ArrowUp':
        return addDays(active, -7)
      case 'ArrowDown':
        return addDays(active, 7)
      case 'Home':
        return addDays(active, -daysIntoWeek(active))
      case 'End':
        return addDays(active, 6 - daysIntoWeek(active))
      case 'PageUp':
        return addMonths(active, event.shiftKey ? -12 : -1)
      case 'PageDown':
        return addMonths(active, event.shiftKey ? 12 : 1)
      default:
        return undefined
    }
  }

  const onDayKeyDown = (event: KeyboardEvent) => {
    // The last arrow key can be so recent that its day does not have focus yet.
    if (event.key === 'Enter') {
      event.preventDefault()
      if (!event.repeat) choose(active)
      return
    }
    const next = dateFor(event)
    if (!next) return

    event.preventDefault()
    movesFocus.current = true
    moveTo(next)
  }

  // Base UI can keep focus inside too, but it then hides the input from screen readers.
  const keepTabInside = (event: KeyboardEvent) => {
    if (event.key !== 'Tab') return
    const stops = ref.current?.querySelectorAll<HTMLElement>(
      'select, button:not([tabindex="-1"])',
    )
    const first = stops?.[0]
    const last = stops?.[stops.length - 1]
    if (event.target === (event.shiftKey ? first : last)) {
      event.preventDefault()
      ;(event.shiftKey ? last : first)?.focus()
    }
  }

  return (
    <Popover.Popup
      ref={ref}
      className="hn-calendar"
      aria-label={texts.open}
      aria-modal="true"
      initialFocus={() => activeDay()}
      // The date picker moves focus itself, before the calendar closes.
      finalFocus={false}
      onKeyDown={keepTabInside}
    >
      <div className="hn-calendar-header">
        <button
          className="hn-calendar-button"
          type="button"
          data-icon="previous"
          aria-disabled={first <= min}
          aria-label={texts.previousMonth}
          onClick={() => moveMonth(-1)}
        />
        <select
          className="hn-calendar-select"
          aria-label={texts.month}
          value={month}
          onChange={(event) => goTo(year, Number(event.target.value))}
        >
          {Array.from({ length: 12 }, (_, index) => {
            const start =
              dateOf(active.slice(0, 4), String(index + 1), '1') ?? first
            return (
              <option
                key={index}
                value={index + 1}
                disabled={
                  lastOfMonth(start) < min || (max !== '' && start > max)
                }
              >
                {write(start, { month: 'long' })}
              </option>
            )
          })}
        </select>
        <select
          className="hn-calendar-select"
          aria-label={texts.year}
          value={year}
          onChange={(event) => goTo(Number(event.target.value), month)}
        >
          {yearsAround(year, yearOf(now), min, max).map((option) => (
            <option key={option} value={option}>
              {option}
            </option>
          ))}
        </select>
        <button
          className="hn-calendar-button"
          type="button"
          data-icon="next"
          aria-disabled={max !== '' && last >= max}
          aria-label={texts.nextMonth}
          onClick={() => moveMonth(1)}
        />
      </div>
      <span className="hn-calendar-status" aria-live="polite">
        {title}
      </span>
      <table className="hn-calendar-days" role="grid" aria-label={title}>
        <thead>
          <tr>
            {Array.from({ length: 7 }, (_, index) => {
              // 4 January 1970 was a Sunday.
              const date = addDays('1970-01-04', firstDayOfWeek + index)
              return (
                <th
                  key={index}
                  scope="col"
                  abbr={write(date, { weekday: 'long' })}
                >
                  {write(date, { weekday: 'short' })}
                </th>
              )
            })}
          </tr>
        </thead>
        <tbody onKeyDown={onDayKeyDown}>
          {weeksOf(first, last, daysIntoWeek(first)).map((week, index) => (
            <tr key={index}>
              {week.map((date, index) =>
                date ? (
                  <td
                    key={index}
                    role="gridcell"
                    aria-selected={date === value}
                  >
                    <button
                      className="hn-calendar-day"
                      type="button"
                      aria-current={date === now ? 'date' : undefined}
                      aria-disabled={isAvailable(date) ? undefined : true}
                      aria-label={write(date, { dateStyle: 'full' })}
                      tabIndex={date === active ? 0 : -1}
                      onClick={() => choose(date)}
                    >
                      {Number(date.slice(8))}
                    </button>
                  </td>
                ) : (
                  <td key={index} role="gridcell" />
                ),
              )}
            </tr>
          ))}
        </tbody>
      </table>
      <Popover.Close className="hn-calendar-close">{texts.close}</Popover.Close>
    </Popover.Popup>
  )
}

/** The dates of a month in rows of seven, with nothing where another month has its days. */
function weeksOf(first: string, last: string, empty: number) {
  const days = Number(last.slice(8))
  return Array.from({ length: Math.ceil((empty + days) / 7) }, (_, week) =>
    Array.from({ length: 7 }, (_, day) => {
      const index = week * 7 + day - empty
      return index >= 0 && index < days ? addDays(first, index) : undefined
    }),
  )
}

/** The years in the list. Without limits, far enough back for a date of birth. */
function yearsAround(year: number, now: number, min: string, max: string) {
  const from = min ? yearOf(min) : now - 100
  const to = max ? yearOf(max) : Math.max(now + 10, from + 10)
  const years = range(from, to)
  if (from <= year && year <= to) return years

  // A date far away, such as 9999-12-31 for no end, does not need every year between.
  const near = range(Math.max(year - 10, 1), Math.min(year + 10, 9999))
  return [...new Set([...years, ...near])].sort((a, b) => a - b)
}

function range(from: number, to: number): number[] {
  return Array.from({ length: to - from + 1 }, (_, index) => from + index)
}
