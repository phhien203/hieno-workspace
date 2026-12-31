import { Component, type Type, signal } from '@angular/core'
import { TestBed } from '@angular/core/testing'
import { FormControl, ReactiveFormsModule, Validators } from '@angular/forms'
import { FormField, disabled, form, required } from '@angular/forms/signals'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { HnField, HnFieldError, HnLabel } from '../field'
import { HnDateInput, HnDatePicker, hnProvideDateSettings } from './index'

const PARTS = [HnField, HnFieldError, HnLabel, HnDateInput, HnDatePicker]

afterEach(() => {
  vi.useRealTimers()
  document.body.replaceChildren()
})

interface FormHost {
  value(): string
  setValue(value: string): void
  setDisabled(): void
}

@Component({
  imports: [...PARTS, FormField],
  template: `
    <hn-field>
      <label hnLabel>Date</label>
      <hn-date-picker>
        <input hnDateInput [formField]="visit.date" />
      </hn-date-picker>
      <hn-field-error />
    </hn-field>
  `,
})
class SignalHost implements FormHost {
  private readonly model = signal({ date: '' })
  private readonly off = signal(false)
  readonly visit = form(this.model, (path) => {
    required(path.date)
    disabled(path.date, { when: () => this.off() })
  })
  value = () => this.model().date
  setValue = (date: string) => this.model.set({ date })
  setDisabled = () => this.off.set(true)
}

@Component({
  imports: [...PARTS, ReactiveFormsModule],
  template: `
    <hn-field>
      <label hnLabel>Date</label>
      <hn-date-picker>
        <input hnDateInput [formControl]="date" />
      </hn-date-picker>
      <hn-field-error />
    </hn-field>
  `,
})
class ReactiveHost implements FormHost {
  readonly date = new FormControl('', {
    nonNullable: true,
    validators: Validators.required,
  })
  value = () => this.date.value
  setValue = (date: string) => this.date.setValue(date)
  setDisabled = () => this.date.disable()
}

async function setup<T>(type: Type<T>) {
  const fixture = TestBed.createComponent(type)
  document.body.append(fixture.nativeElement)
  await fixture.whenStable()
  const host = fixture.nativeElement as HTMLElement
  const input = host.querySelector('input') as HTMLInputElement
  const button = host.querySelector('button') as HTMLButtonElement
  const dialog = () => document.querySelector<HTMLElement>('[role=dialog]')
  const settle = async () => {
    await fixture.whenStable()
    await fixture.whenStable()
  }
  return {
    fixture,
    app: fixture.componentInstance,
    host,
    input,
    button,
    dialog,
    settle,
    error: () => host.querySelector('hn-field-error')?.textContent?.trim(),
    focused: () => document.activeElement?.getAttribute('aria-label'),
    day: (label: string) =>
      dialog()?.querySelector(
        `button[aria-label="${label}"]`,
      ) as HTMLButtonElement,
    month: () => dialog()?.querySelector('table')?.getAttribute('aria-label'),
    async type(text: string) {
      input.value = text
      input.dispatchEvent(new Event('input', { bubbles: true }))
      await settle()
    },
    async leave() {
      input.focus()
      input.blur()
      await settle()
    },
    async open() {
      button.focus()
      button.click()
      await settle()
    },
    async press(key: string, shiftKey = false) {
      const event = new KeyboardEvent('keydown', {
        key,
        keyCode: key === 'Escape' ? 27 : 0,
        shiftKey,
        bubbles: true,
        cancelable: true,
      })
      document.activeElement?.dispatchEvent(event)
      await settle()
    },
  }
}

const HOSTS: [string, Type<FormHost>][] = [
  ['Signal Forms', SignalHost],
  ['Reactive Forms', ReactiveHost],
]

describe.each(HOSTS)('HnDateInput with %s', (_, type) => {
  it('shows the date of the form', async () => {
    const page = await setup(type)
    page.app.setValue('2026-06-04')
    await page.settle()
    expect(page.input.value).toBe('4.6.2026')
  })

  it.each([
    ['4.6.2026', '2026-06-04'],
    ['04.06.2026', '2026-06-04'],
    ['4/6/2026', '2026-06-04'],
    ['4 6 2026', '2026-06-04'],
    ['04062026', '2026-06-04'],
    ['2026-06-04', '2026-06-04'],
    ['29.2.2028', '2028-02-29'],
  ])('understands %j, and tidies it after people leave', async (text, date) => {
    const page = await setup(type)
    await page.type(text)
    expect(page.app.value()).toBe(date)
    expect(page.input.value).toBe(text)

    await page.leave()
    expect(page.input.value).toBe(
      date === '2028-02-29' ? '29.2.2028' : '4.6.2026',
    )
    expect(page.error()).toBe('')
  })

  it.each(['29.2.2026', '31.4.2026', '1.13.2026', '4.6.26', '4.6.', 'today'])(
    'does not guess what %j means',
    async (text) => {
      const page = await setup(type)
      await page.type(text)
      await page.leave()
      expect(page.app.value()).toBe('')
      expect(page.input.value).toBe(text)
      expect(page.error()).toBe('Enter a date, such as 31.12.2026')
    },
  )

  it('gives the date that people choose in the calendar, and returns focus', async () => {
    const page = await setup(type)
    page.app.setValue('2026-06-04')
    await page.settle()
    expect(page.button.getAttribute('aria-label')).toBe('Choose a date')
    await page.open()

    expect(page.dialog()?.getAttribute('aria-label')).toBe('Choose a date')
    expect(page.month()).toBe('June 2026')
    expect(page.focused()).toBe('Thursday, June 4, 2026')
    const chosen = page.dialog()?.querySelector('[aria-selected=true]')
    expect(chosen?.textContent?.trim()).toBe('4')

    await page.press('ArrowRight')
    page.day('Friday, June 5, 2026').click()
    await page.settle()
    expect(page.app.value()).toBe('2026-06-05')
    expect(page.input.value).toBe('5.6.2026')
    expect(page.dialog()).toBeNull()
    expect(document.activeElement).toBe(page.button)
  })

  it('shows an error after people leave, not when the calendar opens or closes', async () => {
    const page = await setup(type)
    page.input.focus()
    await page.open()
    await page.press('Escape')
    expect(page.dialog()).toBeNull()
    expect(document.activeElement).toBe(page.button)
    expect(page.error()).toBe('')

    page.button.blur()
    await page.settle()
    expect(page.error()).toBe('Fill in this field')
  })

  it('disables its button with the input', async () => {
    const page = await setup(type)
    page.app.setDisabled()
    await page.settle()
    await expect.poll(() => page.button.disabled).toBe(true)
  })
})

@Component({
  imports: PARTS,
  template: `<hn-date-picker
    [min]="min()"
    [max]="max()"
    [isDateDisabled]="isDateDisabled"
  >
    <input hnDateInput aria-label="Date" [(value)]="date" />
  </hn-date-picker>`,
})
class PlainHost {
  readonly date = signal('2026-03-31')
  readonly min = signal('')
  readonly max = signal('')
  readonly isDateDisabled = (date: string) => date === '2026-03-17'
}

describe('the calendar', () => {
  it('starts weeks on Monday, and hides the days of other months', async () => {
    const page = await setup(PlainHost)
    await page.open()
    const names = [...(page.dialog()?.querySelectorAll('th') ?? [])].map(
      (cell) => cell.getAttribute('abbr'),
    )
    expect(names[0]).toBe('Monday')
    expect(names[6]).toBe('Sunday')
    // 1 March 2026 is a Sunday.
    const firstWeek = page.dialog()?.querySelector('tbody tr')
    expect(
      [...(firstWeek?.children ?? [])].map((cell) => cell.textContent?.trim()),
    ).toEqual(['', '', '', '', '', '', '1'])
    expect(page.dialog()?.querySelectorAll('td button')).toHaveLength(31)
  })

  it.each([
    ['ArrowLeft', false, 'Monday, March 30, 2026'],
    ['ArrowRight', false, 'Wednesday, April 1, 2026'],
    ['ArrowUp', false, 'Tuesday, March 24, 2026'],
    ['ArrowDown', false, 'Tuesday, April 7, 2026'],
    ['Home', false, 'Monday, March 30, 2026'],
    ['End', false, 'Sunday, April 5, 2026'],
    ['PageUp', false, 'Saturday, February 28, 2026'],
    ['PageDown', false, 'Thursday, April 30, 2026'],
    ['PageUp', true, 'Monday, March 31, 2025'],
    ['PageDown', true, 'Wednesday, March 31, 2027'],
  ])('moves with %s (shift: %s)', async (key, shift, label) => {
    const page = await setup(PlainHost)
    await page.open()
    await page.press(key, shift)
    expect(page.focused()).toBe(label)
  })

  it('stays inside the limits', async () => {
    const page = await setup(PlainHost)
    page.app.min.set('2026-03-10')
    page.app.max.set('2026-04-02')
    await page.settle()
    await page.open()

    await page.press('ArrowDown')
    expect(page.focused()).toBe('Thursday, April 2, 2026')
    await page.press('PageUp', true)
    expect(page.focused()).toBe('Tuesday, March 10, 2026')

    const early = page.day('Monday, March 9, 2026')
    expect(early.getAttribute('aria-disabled')).toBe('true')
    early.click()
    await page.settle()
    expect(page.app.date()).toBe('2026-03-31')
    const previous = page
      .dialog()
      ?.querySelector('button[aria-label="Previous month"]')
    expect(previous?.getAttribute('aria-disabled')).toBe('true')
  })

  it('does not choose a date that the app disables', async () => {
    const page = await setup(PlainHost)
    await page.open()
    const day = page.day('Tuesday, March 17, 2026')
    expect(day.getAttribute('aria-disabled')).toBe('true')
    day.click()
    await page.settle()
    expect(page.app.date()).toBe('2026-03-31')
    expect(page.dialog()).not.toBeNull()
  })

  it('changes the month without taking focus from the button', async () => {
    const page = await setup(PlainHost)
    await page.open()
    const next = page
      .dialog()
      ?.querySelector('button[aria-label="Next month"]') as HTMLButtonElement
    next.focus()
    next.click()
    await page.settle()
    expect(page.month()).toBe('April 2026')
    expect(document.activeElement).toBe(next)
    // One day stays reachable with Tab.
    expect(
      page.dialog()?.querySelectorAll('td button[tabindex="0"]'),
    ).toHaveLength(1)
  })

  it('goes to a month and year', async () => {
    const page = await setup(PlainHost)
    await page.open()
    const [month, year] = page.dialog()?.querySelectorAll('select') ?? []
    month.value = '2'
    month.dispatchEvent(new Event('change', { bubbles: true }))
    await page.settle()
    expect(page.month()).toBe('February 2026')
    year.value = '2030'
    year.dispatchEvent(new Event('change', { bubbles: true }))
    await page.settle()
    expect(page.month()).toBe('February 2030')
  })

  it('keeps focus inside while people press Tab', async () => {
    const page = await setup(PlainHost)
    await page.open()
    const first = page.dialog()?.querySelector('button') as HTMLButtonElement
    expect(first.getAttribute('aria-label')).toBe('Previous month')
    first.focus()
    await page.press('Tab', true)
    expect(document.activeElement?.textContent?.trim()).toBe('Close')
    await page.press('Tab')
    expect(document.activeElement).toBe(first)
  })

  it('marks today on the calendar of this device, and starts there', async () => {
    // Half past midnight local time, which is another day in UTC east of Greenwich.
    vi.useFakeTimers({
      now: new Date(2026, 6, 15, 0, 30),
      toFake: ['Date'],
    })
    const page = await setup(PlainHost)
    page.app.date.set('')
    await page.settle()
    await page.open()
    expect(page.focused()).toBe('Wednesday, July 15, 2026')
    expect(document.activeElement?.getAttribute('aria-current')).toBe('date')
  })
})

it('uses the format, language and first day of the week of the app', async () => {
  TestBed.configureTestingModule({
    providers: [
      hnProvideDateSettings({
        format: 'YYYY-MM-DD',
        locale: 'sv',
        firstDayOfWeek: 0,
      }),
    ],
  })
  const page = await setup(PlainHost)
  expect(page.input.value).toBe('2026-03-31')
  await page.open()
  expect(page.month()).toBe('mars 2026')
  expect(page.dialog()?.querySelector('th')?.getAttribute('abbr')).toBe(
    'söndag',
  )
})

it.each([
  ['YYYY年M月D日', '2026年3月31日'],
  ['D. M. YYYY', '31. 3. 2026'],
  ['MM/DD/YYYY', '03/31/2026'],
])('reads the dates that it writes as %s', async (format, text) => {
  TestBed.configureTestingModule({
    providers: [hnProvideDateSettings({ format })],
  })
  const page = await setup(PlainHost)
  expect(page.input.value).toBe(text)
  await page.leave()
  expect(page.app.date()).toBe('2026-03-31')
  await page.type(text)
  expect(page.app.date()).toBe('2026-03-31')
})

it.each(['fa', 'th', 'ar-SA'])(
  'uses the Gregorian calendar, as the form does, in %s',
  async (locale) => {
    TestBed.configureTestingModule({
      providers: [hnProvideDateSettings({ locale: `${locale}-u-nu-latn` })],
    })
    const page = await setup(PlainHost)
    await page.open()
    expect(page.month()).toContain('2026')
    expect(page.focused()).toContain('31')
  },
)

describe('quick keys and far dates', () => {
  it('chooses the day of the last arrow key, also before it has focus', async () => {
    const page = await setup(PlainHost)
    await page.open()
    const day = document.activeElement as HTMLElement
    for (const key of ['ArrowLeft', 'Enter']) {
      day.dispatchEvent(
        new KeyboardEvent('keydown', { key, bubbles: true, cancelable: true }),
      )
    }
    await page.settle()
    expect(page.app.date()).toBe('2026-03-30')
    expect(page.dialog()).toBeNull()
  })

  it.each([
    ['9999-12-31', 'Next month', 'December 9999'],
    ['0001-01-01', 'Previous month', 'January 1'],
  ])('stops at %s', async (date, button, month) => {
    const page = await setup(PlainHost)
    page.app.date.set(date)
    await page.settle()
    await page.open()
    await page.press(button === 'Next month' ? 'ArrowDown' : 'ArrowUp')
    page
      .dialog()
      ?.querySelector<HTMLElement>(`button[aria-label="${button}"]`)
      ?.click()
    await page.settle()
    expect(page.month()).toBe(month)
    expect(page.dialog()?.querySelectorAll('td button')).toHaveLength(31)
  })
})
