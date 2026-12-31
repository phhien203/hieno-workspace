import { act, fireEvent, render, screen } from '@testing-library/react'
import { userEvent } from '@testing-library/user-event'
import { useState } from 'react'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { HnField, HnFieldError, HnLabel } from '../field'
import {
  HnDateInput,
  type HnDateInputProps,
  HnDatePicker,
  type HnDatePickerProps,
  type HnDateSettings,
  HnDateSettingsProvider,
} from './index'

afterEach(() => {
  vi.useRealTimers()
})

type Props = Pick<
  HnDateInputProps,
  'defaultValue' | 'disabled' | 'onBlur' | 'onValueChange'
> &
  HnDatePickerProps & { settings?: Partial<HnDateSettings> }

function Visit({
  defaultValue = '',
  disabled,
  onBlur,
  onValueChange,
  settings = {},
  ...props
}: Props) {
  const [date, setDate] = useState(defaultValue)
  return (
    <HnDateSettingsProvider settings={settings}>
      <form data-testid="form">
        <HnField>
          <HnLabel>Date</HnLabel>
          <HnDatePicker {...props}>
            <HnDateInput
              name="date"
              required
              disabled={disabled}
              onBlur={onBlur}
              value={date}
              onValueChange={(value) => {
                setDate(value)
                onValueChange?.(value)
              }}
            />
          </HnDatePicker>
          <HnFieldError />
        </HnField>
      </form>
    </HnDateSettingsProvider>
  )
}

const input = () => screen.getByLabelText<HTMLInputElement>('Date')
const button = () =>
  screen.getByTestId('form').querySelector('button') as HTMLButtonElement
const dialog = () => screen.queryByRole('dialog')
const day = (name: string) => screen.getByRole('button', { name })
const month = () => screen.getByRole('grid').getAttribute('aria-label')
const focused = () => document.activeElement?.getAttribute('aria-label')
const value = () =>
  new FormData(screen.getByTestId<HTMLFormElement>('form')).get('date')
const settle = () => act(() => new Promise((done) => setTimeout(done, 30)))

async function open() {
  await userEvent.click(button())
  await settle()
}

describe('HnDateInput', () => {
  it.each([
    ['4.6.2026', '2026-06-04'],
    ['04.06.2026', '2026-06-04'],
    ['4/6/2026', '2026-06-04'],
    ['4 6 2026', '2026-06-04'],
    ['04062026', '2026-06-04'],
    ['2026-06-04', '2026-06-04'],
    ['29.2.2028', '2028-02-29'],
  ])('understands %j, and tidies it after people leave', async (text, date) => {
    render(<Visit />)
    await userEvent.type(input(), text)
    expect(value()).toBe(date)
    expect(input().value).toBe(text)

    await userEvent.click(document.body)
    expect(input().value).toBe(date === '2028-02-29' ? '29.2.2028' : '4.6.2026')
  })

  it.each(['29.2.2026', '31.4.2026', '1.13.2026', '4.6.26', '4.6.', 'today'])(
    'does not guess what %j means',
    async (text) => {
      render(<Visit />)
      await userEvent.type(input(), text)
      await userEvent.click(document.body)
      await settle()
      expect(value()).toBe('')
      expect(input().value).toBe(text)
      expect(screen.getByText('Enter a date, such as 31.12.2026')).toBeTruthy()
    },
  )

  it.each([
    ['YYYY年M月D日', '2026年3月31日'],
    ['D. M. YYYY', '31. 3. 2026'],
    ['MM/DD/YYYY', '03/31/2026'],
  ])('reads the dates that it writes as %s', async (format, text) => {
    const onValueChange = vi.fn()
    render(<Visit settings={{ format }} onValueChange={onValueChange} />)
    await userEvent.type(input(), text)
    await userEvent.click(document.body)
    expect(input().value).toBe(text)
    expect(value()).toBe('2026-03-31')
  })

  it('writes the same date again when the format changes', () => {
    const { rerender } = render(<Visit defaultValue="2026-03-31" />)
    expect(input().value).toBe('31.3.2026')
    rerender(
      <Visit defaultValue="2026-03-31" settings={{ format: 'YYYY-MM-DD' }} />,
    )
    expect(input().value).toBe('2026-03-31')
  })
})

describe('HnDatePicker', () => {
  it('gives the date that people choose, and returns focus', async () => {
    render(<Visit defaultValue="2026-06-04" />)
    await open()
    expect(dialog()?.getAttribute('aria-label')).toBe('Choose a date')
    expect(month()).toBe('June 2026')
    expect(focused()).toBe('Thursday, June 4, 2026')
    expect(dialog()?.querySelector('[aria-selected=true]')?.textContent).toBe(
      '4',
    )

    await userEvent.click(day('Friday, June 5, 2026'))
    await settle()
    expect(value()).toBe('2026-06-05')
    expect(input().value).toBe('5.6.2026')
    expect(dialog()).toBeNull()
    expect(document.activeElement).toBe(button())
  })

  it('replaces a text with a problem', async () => {
    render(<Visit />)
    await userEvent.type(input(), 'today')
    await open()
    await userEvent.keyboard('{Enter}')
    await settle()
    expect(input().validity.valid).toBe(true)
    expect(value()).not.toBe('')
  })

  it('shows an error after people leave, not when the calendar opens or closes', async () => {
    const onBlur = vi.fn()
    render(<Visit onBlur={onBlur} />)
    await userEvent.click(input())
    await open()
    await userEvent.keyboard('{Escape}')
    await settle()
    expect(dialog()).toBeNull()
    expect(document.activeElement).toBe(button())
    expect(screen.queryByText('Fill in this field')).toBeNull()
    expect(onBlur).not.toHaveBeenCalled()

    await userEvent.tab()
    await settle()
    expect(screen.getByText('Fill in this field')).toBeTruthy()
    expect(onBlur).toHaveBeenCalledTimes(1)
  })

  it('counts a press outside the calendar as leaving the field', async () => {
    const onBlur = vi.fn()
    render(<Visit onBlur={onBlur} />)
    await open()
    await userEvent.click(document.body)
    await settle()
    expect(dialog()).toBeNull()
    expect(screen.getByText('Fill in this field')).toBeTruthy()
    expect(onBlur).toHaveBeenCalledTimes(1)
  })

  it('disables its button with the input', () => {
    render(<Visit disabled />)
    expect(button().disabled).toBe(true)
    expect(value()).toBeNull()
  })

  it('starts weeks on Monday, and hides the days of other months', async () => {
    render(<Visit defaultValue="2026-03-31" />)
    await open()
    const names = [...(dialog()?.querySelectorAll('th') ?? [])].map(
      (cell) => cell.abbr,
    )
    expect(names[0]).toBe('Monday')
    expect(names[6]).toBe('Sunday')
    // 1 March 2026 is a Sunday.
    const firstWeek = dialog()?.querySelector('tbody tr')
    expect(
      [...(firstWeek?.children ?? [])].map((cell) => cell.textContent),
    ).toEqual(['', '', '', '', '', '', '1'])
    expect(dialog()?.querySelectorAll('td button')).toHaveLength(31)
  })

  it.each([
    ['{ArrowLeft}', 'Monday, March 30, 2026'],
    ['{ArrowRight}', 'Wednesday, April 1, 2026'],
    ['{ArrowUp}', 'Tuesday, March 24, 2026'],
    ['{ArrowDown}', 'Tuesday, April 7, 2026'],
    ['{Home}', 'Monday, March 30, 2026'],
    ['{End}', 'Sunday, April 5, 2026'],
    ['{PageUp}', 'Saturday, February 28, 2026'],
    ['{PageDown}', 'Thursday, April 30, 2026'],
    ['{Shift>}{PageUp}', 'Monday, March 31, 2025'],
    ['{Shift>}{PageDown}', 'Wednesday, March 31, 2027'],
  ])('moves with %s', async (keys, name) => {
    render(<Visit defaultValue="2026-03-31" />)
    await open()
    await userEvent.keyboard(keys)
    expect(focused()).toBe(name)
  })

  it('stays inside the limits', async () => {
    render(
      <Visit defaultValue="2026-03-31" min="2026-03-10" max="2026-04-02" />,
    )
    await open()
    await userEvent.keyboard('{ArrowDown}')
    expect(focused()).toBe('Thursday, April 2, 2026')
    await userEvent.keyboard('{Shift>}{PageUp}{/Shift}')
    expect(focused()).toBe('Tuesday, March 10, 2026')

    const early = day('Monday, March 9, 2026')
    expect(early.getAttribute('aria-disabled')).toBe('true')
    await userEvent.click(early)
    expect(value()).toBe('2026-03-31')
    expect(day('Previous month').getAttribute('aria-disabled')).toBe('true')
  })

  it('does not choose a date that the app disables', async () => {
    render(
      <Visit
        defaultValue="2026-03-31"
        isDateDisabled={(date) => date === '2026-03-17'}
      />,
    )
    await open()
    await userEvent.click(day('Tuesday, March 17, 2026'))
    expect(value()).toBe('2026-03-31')
    expect(dialog()).not.toBeNull()
  })

  it('changes the month and year without taking focus', async () => {
    render(<Visit defaultValue="2026-03-31" />)
    await open()
    await userEvent.click(day('Next month'))
    expect(month()).toBe('April 2026')
    expect(focused()).toBe('Next month')
    // One day stays reachable with Tab.
    expect(dialog()?.querySelectorAll('td button[tabindex="0"]')).toHaveLength(
      1,
    )

    await userEvent.selectOptions(screen.getByLabelText('Month'), '2')
    await userEvent.selectOptions(screen.getByLabelText('Year'), '2030')
    expect(month()).toBe('February 2030')
  })

  it('keeps focus inside while people press Tab', async () => {
    render(<Visit defaultValue="2026-03-31" />)
    await open()
    day('Previous month').focus()
    await userEvent.tab({ shift: true })
    expect(document.activeElement?.textContent).toBe('Close')
    await userEvent.tab()
    expect(focused()).toBe('Previous month')
  })

  it('marks today on the calendar of this device, and starts there', async () => {
    // Half past midnight local time, which is another day in UTC east of Greenwich.
    vi.useFakeTimers({ now: new Date(2026, 6, 15, 0, 30), toFake: ['Date'] })
    render(<Visit />)
    await open()
    expect(focused()).toBe('Wednesday, July 15, 2026')
    expect(document.activeElement?.getAttribute('aria-current')).toBe('date')
  })

  it('uses the language and first day of the week of the app', async () => {
    render(
      <Visit
        defaultValue="2026-03-31"
        settings={{ locale: 'sv', firstDayOfWeek: 0 }}
      />,
    )
    await open()
    expect(month()).toBe('mars 2026')
    expect(dialog()?.querySelector('th')?.abbr).toBe('söndag')
  })

  it.each(['fa', 'th', 'ar-SA'])(
    'uses the Gregorian calendar, as the form does, in %s',
    async (locale) => {
      render(
        <Visit
          defaultValue="2026-03-31"
          settings={{ locale: `${locale}-u-nu-latn` }}
        />,
      )
      await open()
      expect(month()).toContain('2026')
    },
  )

  it('chooses the day of the last arrow key, also before it has focus', async () => {
    render(<Visit defaultValue="2026-03-31" />)
    await open()
    const start = document.activeElement as HTMLElement
    fireEvent.keyDown(start, { key: 'ArrowLeft' })
    fireEvent.keyDown(start, { key: 'Enter' })
    await settle()
    expect(value()).toBe('2026-03-30')
    expect(dialog()).toBeNull()
  })

  it.each([
    ['9999-12-31', '{ArrowDown}', 'Next month', 'December 9999'],
    ['0001-01-01', '{ArrowUp}', 'Previous month', 'January 1'],
  ])('stops at %s', async (date, key, name, title) => {
    render(<Visit defaultValue={date} />)
    await open()
    await userEvent.keyboard(key)
    await userEvent.click(day(name))
    expect(month()).toBe(title)
    expect(dialog()?.querySelectorAll('td button')).toHaveLength(31)
  })
})
