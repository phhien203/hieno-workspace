import {
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  Injector,
  ViewEncapsulation,
  afterNextRender,
  computed,
  inject,
  input,
  linkedSignal,
  output,
} from '@angular/core'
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

/**
 * The calendar of `hn-date-picker`. One day of the month can take focus, and the arrow keys
 * move from there. Focus stays inside until people choose a day or close the calendar.
 *
 * Brain has a calendar too, but it takes focus away from the buttons that change the month,
 * and it does not let people reach a day that they cannot choose.
 *
 * @internal
 */
@Component({
  selector: 'hn-calendar',
  template: `
    <div class="hn-calendar-header">
      <button
        class="hn-calendar-button"
        type="button"
        data-icon="previous"
        [attr.aria-disabled]="isFirstMonth()"
        [attr.aria-label]="texts().previousMonth"
        (click)="moveMonth(-1)"
      ></button>
      <select
        class="hn-calendar-select"
        [attr.aria-label]="texts().month"
        #month
        (change)="goTo(view().year, +month.value)"
      >
        @for (option of months(); track option.number) {
          <option
            [disabled]="option.isDisabled"
            [selected]="option.number === view().month"
            [value]="option.number"
          >
            {{ option.name }}
          </option>
        }
      </select>
      <select
        class="hn-calendar-select"
        [attr.aria-label]="texts().year"
        #year
        (change)="goTo(+year.value, view().month)"
      >
        @for (option of years(); track option) {
          <option [selected]="option === view().year" [value]="option">
            {{ option }}
          </option>
        }
      </select>
      <button
        class="hn-calendar-button"
        type="button"
        data-icon="next"
        [attr.aria-disabled]="isLastMonth()"
        [attr.aria-label]="texts().nextMonth"
        (click)="moveMonth(1)"
      ></button>
    </div>
    <span class="hn-calendar-status" aria-live="polite">{{ title() }}</span>
    <table class="hn-calendar-days" role="grid" [attr.aria-label]="title()">
      <thead>
        <tr>
          @for (weekday of weekdays(); track weekday.long) {
            <th scope="col" [attr.abbr]="weekday.long">{{ weekday.short }}</th>
          }
        </tr>
      </thead>
      <tbody (keydown)="onDayKeyDown($event)">
        @for (week of weeks(); track $index) {
          <tr>
            @for (day of week; track $index) {
              @if (day) {
                <td role="gridcell" [attr.aria-selected]="day.date === value()">
                  <button
                    class="hn-calendar-day"
                    type="button"
                    [attr.aria-current]="day.date === today ? 'date' : null"
                    [attr.aria-disabled]="day.isDisabled ? 'true' : null"
                    [attr.aria-label]="day.name"
                    [tabindex]="day.date === active() ? 0 : -1"
                    (click)="choose(day.date)"
                  >
                    {{ day.number }}
                  </button>
                </td>
              } @else {
                <td role="gridcell"></td>
              }
            }
          </tr>
        }
      </tbody>
    </table>
    <button class="hn-calendar-close" type="button" (click)="closed.emit()">
      {{ texts().close }}
    </button>
  `,
  styles: [
    `
      @import '@hieno/styles/calendar.css';
    `,
  ],
  encapsulation: ViewEncapsulation.None,
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    class: 'hn-calendar',
    role: 'dialog',
    'aria-modal': 'true',
    '[attr.aria-label]': 'texts().open',
    '(keydown)': 'onKeyDown($event)',
  },
})
export class HnCalendar {
  private readonly host =
    inject<ElementRef<HTMLElement>>(ElementRef).nativeElement
  private readonly injector = inject(Injector)

  /** The chosen date, or an empty text. */
  readonly value = input.required<string>()
  readonly min = input.required<string>()
  readonly max = input.required<string>()
  readonly isDateDisabled = input.required<(date: string) => boolean>()
  readonly settings = input.required<HnDateSettings>()
  readonly texts = input.required<HnDatePickerTexts>()

  readonly chosen = output<string>()
  readonly closed = output<void>()

  // The calendar opens in the browser, never on the server.
  protected readonly today = today()

  /** The day that can take focus. It decides which month people see. */
  protected readonly active = linkedSignal(() =>
    clampDate(this.value() || this.today, this.min(), this.max()),
  )

  protected readonly view = computed(() => ({
    year: yearOf(this.active()),
    month: monthOf(this.active()),
  }))
  private readonly first = computed(() => firstOfMonth(this.active()))
  private readonly last = computed(() => lastOfMonth(this.active()))

  protected readonly isFirstMonth = computed(() => this.first() <= this.min())
  protected readonly isLastMonth = computed(
    () => this.max() !== '' && this.last() >= this.max(),
  )

  protected readonly title = computed(() =>
    this.write(this.first(), { month: 'long', year: 'numeric' }),
  )

  protected readonly months = computed(() =>
    Array.from({ length: 12 }, (_, index) => {
      const first = dateOf(this.active().slice(0, 4), String(index + 1), '1')
      if (!first) throw new Error('Every month has a first day')
      return {
        number: index + 1,
        name: this.write(first, { month: 'long' }),
        isDisabled:
          lastOfMonth(first) < this.min() ||
          (this.max() !== '' && first > this.max()),
      }
    }),
  )

  // Without limits, far enough back for a date of birth.
  protected readonly years = computed(() => {
    const now = yearOf(this.today)
    const { year } = this.view()
    const from = this.min() ? yearOf(this.min()) : now - 100
    const to = this.max() ? yearOf(this.max()) : Math.max(now + 10, from + 10)
    const years = range(from, to)
    if (from <= year && year <= to) return years

    // A date far away, such as 9999-12-31 for no end, does not need every year between.
    const near = range(Math.max(year - 10, 1), Math.min(year + 10, 9999))
    return [...new Set([...years, ...near])].sort((a, b) => a - b)
  })

  protected readonly weekdays = computed(() => {
    // 4 January 1970 was a Sunday.
    const first = addDays('1970-01-04', this.settings().firstDayOfWeek)
    return Array.from({ length: 7 }, (_, index) => {
      const date = addDays(first, index)
      return {
        long: this.write(date, { weekday: 'long' }),
        short: this.write(date, { weekday: 'short' }),
      }
    })
  })

  protected readonly weeks = computed(() => {
    const days = Array.from({ length: Number(this.last().slice(8)) }).map(
      (_, index) => {
        const date = addDays(this.first(), index)
        return {
          date,
          number: index + 1,
          name: this.write(date, { dateStyle: 'full' }),
          isDisabled: !this.isAvailable(date),
        }
      },
    )
    const empty = Array.from(
      { length: this.daysIntoWeek(this.first()) },
      () => undefined,
    )
    const cells = [...empty, ...days]
    return Array.from({ length: Math.ceil(cells.length / 7) }, (_, week) =>
      Array.from({ length: 7 }, (_, day) => cells[week * 7 + day]),
    )
  })

  constructor() {
    this.focusActive()
  }

  protected choose(date: string) {
    // The next arrow key moves from here.
    this.moveTo(date)
    if (this.isAvailable(date)) this.chosen.emit(date)
  }

  protected moveMonth(months: number) {
    this.moveTo(addMonths(this.active(), months))
  }

  protected goTo(year: number, month: number) {
    const current = this.view()
    this.moveMonth((year - current.year) * 12 + month - current.month)
  }

  protected onDayKeyDown(event: KeyboardEvent) {
    // The last arrow key can be so recent that its day does not have focus yet.
    if (event.key === 'Enter') {
      event.preventDefault()
      if (!event.repeat) this.choose(this.active())
      return
    }
    const next = this.dateFor(event, this.active())
    if (!next) return

    event.preventDefault()
    this.moveTo(next)
    this.focusActive()
  }

  protected onKeyDown(event: KeyboardEvent) {
    if (event.key === 'Escape') {
      event.preventDefault()
      this.closed.emit()
      return
    }
    if (event.key !== 'Tab') return

    const stops = this.host.querySelectorAll<HTMLElement>(
      'select, button:not([tabindex="-1"])',
    )
    const first = stops[0]
    const last = stops[stops.length - 1]
    if (event.target === (event.shiftKey ? first : last)) {
      event.preventDefault()
      ;(event.shiftKey ? last : first).focus()
    }
  }

  private dateFor(event: KeyboardEvent, date: string): string | undefined {
    const forward = getComputedStyle(this.host).direction === 'rtl' ? -1 : 1
    switch (event.key) {
      case 'ArrowLeft':
        return addDays(date, -forward)
      case 'ArrowRight':
        return addDays(date, forward)
      case 'ArrowUp':
        return addDays(date, -7)
      case 'ArrowDown':
        return addDays(date, 7)
      case 'Home':
        return addDays(date, -this.daysIntoWeek(date))
      case 'End':
        return addDays(date, 6 - this.daysIntoWeek(date))
      case 'PageUp':
        return addMonths(date, event.shiftKey ? -12 : -1)
      case 'PageDown':
        return addMonths(date, event.shiftKey ? 12 : 1)
      default:
        return undefined
    }
  }

  private isAvailable(date: string): boolean {
    return (
      clampDate(date, this.min(), this.max()) === date &&
      !this.isDateDisabled()(date)
    )
  }

  private moveTo(date: string) {
    this.active.set(clampDate(date, this.min(), this.max()))
  }

  private focusActive() {
    afterNextRender(
      () =>
        this.host
          .querySelector<HTMLElement>('.hn-calendar-day[tabindex="0"]')
          ?.focus({ preventScroll: true }),
      { injector: this.injector },
    )
  }

  private daysIntoWeek(date: string): number {
    return (weekdayOf(date) - this.settings().firstDayOfWeek + 7) % 7
  }

  private write(date: string, options: Intl.DateTimeFormatOptions): string {
    return formatDate(date, this.settings().locale, options)
  }
}

function range(from: number, to: number): number[] {
  return Array.from({ length: to - from + 1 }, (_, index) => from + index)
}
