import type { Meta, StoryObj } from '@storybook/react-vite'
import { expect, screen, userEvent, waitFor, within } from 'storybook/test'
import {
  HnField,
  HnFieldError,
  HnHelperText,
  HnLabel,
} from '@hieno/react/field'
import { description, example } from '../.storybook/example'
import { VisitDate } from './examples/visit-date'
import visitDateSource from './examples/visit-date.tsx?raw'
import { HookFormDateInput } from './examples/hook-form-date-input'
import hookFormDateInputSource from './examples/hook-form-date-input.tsx?raw'
import { HnDateInput } from '@hieno/react/date-input'
import { HnDatePicker } from '@hieno/react/date-input'
import { HnDatePickerTextsProvider } from '@hieno/react/date-input'
import { HnDateSettingsProvider } from '@hieno/react/date-input'

const meta: Meta<typeof HnDateInput> = {
  title: 'Components/Date Input',
  component: HnDateInput,
  subcomponents: { HnDatePicker, HnField, HnLabel, HnHelperText, HnFieldError },
  // date-input.mdx is the documentation page.
  tags: ['!autodocs'],
  parameters: { controls: { disable: true } },
}

export default meta

type Story = StoryObj<typeof HnDateInput>

/** People can type a date or choose it in the calendar. */
export const Default: Story = {
  render: () => (
    <HnField>
      <HnLabel>Date</HnLabel>
      <HnDatePicker>
        <HnDateInput />
      </HnDatePicker>
    </HnField>
  ),
  play: async ({ canvasElement }) => {
    const input = within(canvasElement).getByRole('textbox', { name: 'Date' })
    await userEvent.tab()
    await expect(input).toHaveFocus()
    await expect(input).toHaveStyle({ outlineStyle: 'solid' })
    await userEvent.keyboard('14/06/2024')
    await userEvent.tab()

    const button = within(canvasElement).getByRole('button')
    await expect(button).toHaveFocus()
    await expect(button).toHaveStyle({ outlineStyle: 'solid' })
    await userEvent.keyboard('{Enter}')
    const day = await screen.findByRole('button', {
      name: 'Friday, June 14, 2024',
    })
    await waitFor(() => expect(day).toHaveFocus())
    await userEvent.keyboard('{ArrowDown}{ArrowRight}')
    await userEvent.keyboard('{Enter}')
    await waitFor(() => expect(input).toHaveValue('22.6.2024'))
    await expect(button).toHaveFocus()
    await waitFor(() => expect(screen.queryByRole('dialog')).toBeNull())
  },
}

/** The calendar, with one chosen day. Focus stays inside until it closes. */
export const Calendar: Story = {
  render: () => (
    <HnField>
      <HnLabel>Date</HnLabel>
      <HnDatePicker>
        <HnDateInput defaultValue="2024-06-14" />
      </HnDatePicker>
    </HnField>
  ),
  play: async ({ canvasElement }) => {
    await userEvent.click(within(canvasElement).getByRole('button'))
    const dialog = await screen.findByRole('dialog', { name: 'Choose a date' })
    const calendar = within(dialog)
    await waitFor(() =>
      expect(
        calendar.getByRole('button', { name: 'Friday, June 14, 2024' }),
      ).toHaveFocus(),
    )
    await expect(calendar.getByRole('grid')).toHaveAccessibleName('June 2024')

    const next = calendar.getByRole('button', { name: 'Next month' })
    await userEvent.click(next)
    await expect(next).toHaveFocus()
    await expect(calendar.getByRole('grid')).toHaveAccessibleName('July 2024')
    await userEvent.selectOptions(calendar.getByLabelText('Month'), '6')
    await expect(calendar.getByRole('grid')).toHaveAccessibleName('June 2024')
  },
}

/** The keys of the calendar. */
export const Keyboard: Story = {
  render: () => (
    <HnField>
      <HnLabel>Date</HnLabel>
      <HnDatePicker>
        <HnDateInput defaultValue="2024-06-14" />
      </HnDatePicker>
    </HnField>
  ),
  play: async ({ canvasElement }) => {
    const input = within(canvasElement).getByRole('textbox')
    const button = within(canvasElement).getByRole('button')
    const hasFocus = (name: string) =>
      waitFor(() => expect(document.activeElement).toHaveAccessibleName(name))
    await userEvent.tab()
    await userEvent.tab()
    await userEvent.keyboard(' ')
    await hasFocus('Friday, June 14, 2024')
    await expect(document.activeElement).toHaveStyle({ outlineStyle: 'solid' })

    for (const [key, name] of [
      ['{Home}', 'Monday, June 10, 2024'],
      ['{End}', 'Sunday, June 16, 2024'],
      ['{ArrowUp}', 'Sunday, June 9, 2024'],
      ['{ArrowLeft}', 'Saturday, June 8, 2024'],
      ['{PageDown}', 'Monday, July 8, 2024'],
      ['{PageUp}', 'Saturday, June 8, 2024'],
      ['{Shift>}{PageDown}{/Shift}', 'Sunday, June 8, 2025'],
      ['{Shift>}{PageUp}{/Shift}', 'Saturday, June 8, 2024'],
    ]) {
      await userEvent.keyboard(key)
      await hasFocus(name)
    }

    await userEvent.keyboard('{Escape}')
    await waitFor(() => expect(button).toHaveFocus())
    await expect(input).toHaveValue('14.6.2024')

    await userEvent.keyboard('{Enter}')
    await hasFocus('Friday, June 14, 2024')
    await userEvent.keyboard('{ArrowRight}')
    await hasFocus('Saturday, June 15, 2024')
    await userEvent.keyboard(' ')
    await waitFor(() => expect(input).toHaveValue('15.6.2024'))
    await waitFor(() => expect(screen.queryByRole('dialog')).toBeNull())
  },
}

/** People cannot choose a day outside `min` and `max`, or one that `isDateDisabled` refuses, here Midsummer Day. */
export const Limits: Story = {
  render: () => (
    <HnField>
      <HnLabel>Date</HnLabel>
      <HnDatePicker
        min="2024-06-10"
        max="2024-06-28"
        isDateDisabled={(date) => date === '2024-06-22'}
      >
        <HnDateInput defaultValue="2024-06-14" />
      </HnDatePicker>
    </HnField>
  ),
  play: async ({ canvasElement }) => {
    await userEvent.click(within(canvasElement).getByRole('button'))
    const holiday = await screen.findByRole('button', {
      name: 'Saturday, June 22, 2024',
    })
    await expect(holiday).toHaveAttribute('aria-disabled', 'true')
    await userEvent.click(holiday)
    await expect(within(canvasElement).getByRole('textbox')).toHaveValue(
      '14.6.2024',
    )
  },
}

/** Without `HnDatePicker`, there is no button. This is right for a date that people know, such as a date of birth. */
export const WithoutCalendar: Story = {
  render: () => (
    <HnField>
      <HnLabel>Date of birth</HnLabel>
      <HnDateInput autoComplete="bday" />
    </HnField>
  ),
}

export const Hover: Story = {
  globals: { pseudo: { hover: true } },
  render: () => (
    <HnField>
      <HnLabel>Date</HnLabel>
      <HnDatePicker>
        <HnDateInput />
      </HnDatePicker>
    </HnField>
  ),
}

export const Focus: Story = {
  globals: { pseudo: { focus: true, focusVisible: true } },
  render: () => (
    <HnField>
      <HnLabel>Date</HnLabel>
      <HnDatePicker>
        <HnDateInput />
      </HnDatePicker>
    </HnField>
  ),
}

/** The button follows the input. */
export const Disabled: Story = {
  render: () => (
    <HnField>
      <HnLabel>Date</HnLabel>
      <HnDatePicker>
        <HnDateInput disabled defaultValue="2024-06-14" />
      </HnDatePicker>
    </HnField>
  ),
  play: async ({ canvasElement }) => {
    const button = within(canvasElement).getByRole('button')
    await waitFor(() => expect(button).toBeDisabled())
    await userEvent.tab()
    await expect(document.body).toHaveFocus()
  },
}

/** People can focus and copy the value. There is no button, because it would do nothing. */
export const ReadOnly: Story = {
  render: () => (
    <HnField>
      <HnLabel>Date</HnLabel>
      <HnDatePicker>
        <HnDateInput readOnly defaultValue="2024-06-14" />
      </HnDatePicker>
    </HnField>
  ),
  play: async ({ canvasElement }) => {
    await expect(within(canvasElement).queryByRole('button')).toBeNull()
  },
}

/** A field with a rule, which also checks the limits. */
export const Invalid: Story = {
  ...example(visitDateSource),
  render: () => <VisitDate />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement)
    const input = canvas.getByRole('textbox')
    await userEvent.tab()
    await userEvent.keyboard('31.6.2024')
    await userEvent.tab()
    await expect(canvas.queryByText(/^Enter a date/)).toBeNull()
    await userEvent.tab()
    await expect(
      await canvas.findByText('Enter a date, such as 31.12.2026'),
    ).toBeVisible()

    await userEvent.clear(input)
    await userEvent.type(input, '1.6.2024')
    const message = 'Enter a date from 3.6.2024 to 30.8.2024'
    await expect(await canvas.findByText(message)).toBeVisible()
    await expect(input).toBeInvalid()
    await waitFor(() => expect(description(input)).toContain(message))
  },
}

/** The same field with React Hook Form. */
export const ReactHookForm: Story = {
  ...example(hookFormDateInputSource),
  render: () => <HookFormDateInput />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement)
    for (let press = 0; press < 3; press++) await userEvent.tab()
    await expect(await canvas.findByText('Fill in this field')).toBeVisible()
  },
}

/** Helper text with the variant `success` also changes the edge. */
export const Success: Story = {
  render: () => (
    <HnField>
      <HnLabel>Date</HnLabel>
      <HnDatePicker>
        <HnDateInput defaultValue="2024-06-14" />
      </HnDatePicker>
      <HnHelperText variant="success">We saved your change.</HnHelperText>
    </HnField>
  ),
}

/** Long texts wrap, and the button keeps its size. */
export const LongTexts: Story = {
  render: () => (
    <div style={{ inlineSize: '16rem' }}>
      <HnField>
        <HnLabel>Date when the association held its last meeting</HnLabel>
        <HnDatePicker>
          <HnDateInput required defaultValue="2024-06-14" />
        </HnDatePicker>
        <HnHelperText>
          You can change this later in the settings of the association.
        </HnHelperText>
      </HnField>
    </div>
  ),
}

const ARABIC = {
  format: 'DD/MM/YYYY',
  locale: 'ar-u-nu-latn',
  firstDayOfWeek: 6,
}
const ARABIC_TEXTS = {
  open: 'اختيار تاريخ',
  close: 'إغلاق',
  previousMonth: 'الشهر السابق',
  nextMonth: 'الشهر التالي',
  month: 'الشهر',
  year: 'السنة',
}

/** The app sets the format, the language and the texts. The arrow keys follow the direction. */
export const RightToLeft: Story = {
  render: () => (
    <div dir="rtl" lang="ar">
      <HnDateSettingsProvider settings={ARABIC}>
        <HnDatePickerTextsProvider texts={ARABIC_TEXTS}>
          <HnField>
            <HnLabel>التاريخ</HnLabel>
            <HnDatePicker>
              <HnDateInput defaultValue="2024-06-14" />
            </HnDatePicker>
          </HnField>
        </HnDatePickerTextsProvider>
      </HnDateSettingsProvider>
    </div>
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement)
    await expect(canvas.getByRole('textbox')).toHaveValue('14/06/2024')
    await userEvent.click(canvas.getByRole('button'))
    const dialog = await screen.findByRole('dialog')
    await expect(getComputedStyle(dialog).direction).toBe('rtl')
    const focused = () => document.activeElement?.textContent?.trim()
    await waitFor(() => expect(focused()).toBe('14'))
    await userEvent.keyboard('{ArrowLeft}')
    await waitFor(() => expect(focused()).toBe('15'))
  },
}
