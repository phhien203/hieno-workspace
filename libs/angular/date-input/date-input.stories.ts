import {
  type Meta,
  type StoryObj,
  moduleMetadata,
} from '@storybook/angular-vite'
import { expect, screen, userEvent, waitFor, within } from 'storybook/test'
import {
  HnField,
  HnFieldError,
  HnHelperText,
  HnLabel,
} from '@hieno/angular/field'
import { example, description } from '../.storybook/example'
import { VisitDate } from './examples/visit-date'
import visitDateSource from './examples/visit-date.ts?raw'
import { ReactiveDateInput } from './examples/reactive-date-input'
import reactiveDateInputSource from './examples/reactive-date-input.ts?raw'
import { HnDateInput } from './date-input'
import { HnDatePicker } from './date-picker'
import { hnProvideDatePickerTexts } from './date-picker-texts'
import { hnProvideDateSettings } from './date-settings'

const meta: Meta<HnDateInput> = {
  title: 'Components/Date Input',
  component: HnDateInput,
  subcomponents: { HnDatePicker, HnField, HnLabel, HnHelperText, HnFieldError },
  // date-input.mdx is the documentation page.
  tags: ['!autodocs'],
  decorators: [
    moduleMetadata({
      imports: [HnDateInput, HnDatePicker, HnField, HnHelperText, HnLabel],
    }),
  ],
  parameters: { controls: { disable: true } },
}

export default meta

type Story = StoryObj<HnDateInput>

/** People can type a date or choose it in the calendar. */
export const Default: Story = {
  render: () => ({
    template: `<hn-field>
  <label hnLabel>Date</label>
  <hn-date-picker>
    <input hnDateInput />
  </hn-date-picker>
</hn-field>`,
  }),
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
  render: () => ({
    template: `<hn-field>
  <label hnLabel>Date</label>
  <hn-date-picker>
    <input hnDateInput value="2024-06-14" />
  </hn-date-picker>
</hn-field>`,
  }),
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
  render: () => ({
    template: `<hn-field>
  <label hnLabel>Date</label>
  <hn-date-picker>
    <input hnDateInput value="2024-06-14" />
  </hn-date-picker>
</hn-field>`,
  }),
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
  render: () => ({
    props: { isHoliday: (date: string) => date === '2024-06-22' },
    template: `<hn-field>
  <label hnLabel>Date</label>
  <hn-date-picker min="2024-06-10" max="2024-06-28" [isDateDisabled]="isHoliday">
    <input hnDateInput value="2024-06-14" />
  </hn-date-picker>
</hn-field>`,
  }),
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

/** Without `hn-date-picker`, there is no button. This is right for a date that people know, such as a date of birth. */
export const WithoutCalendar: Story = {
  render: () => ({
    template: `<hn-field>
  <label hnLabel>Date of birth</label>
  <input hnDateInput autocomplete="bday" />
</hn-field>`,
  }),
}

export const Hover: Story = {
  parameters: { pseudo: { hover: true } },
  render: () => ({
    template: `<hn-field>
  <label hnLabel>Date</label>
  <hn-date-picker>
    <input hnDateInput />
  </hn-date-picker>
</hn-field>`,
  }),
}

export const Focus: Story = {
  parameters: { pseudo: { focus: true, focusVisible: true } },
  render: () => ({
    template: `<hn-field>
  <label hnLabel>Date</label>
  <hn-date-picker>
    <input hnDateInput />
  </hn-date-picker>
</hn-field>`,
  }),
}

/** The button follows the input. With Signal Forms, use the `disabled()` rule. */
export const Disabled: Story = {
  render: () => ({
    template: `<hn-field>
  <label hnLabel>Date</label>
  <hn-date-picker>
    <input hnDateInput disabled value="2024-06-14" />
  </hn-date-picker>
</hn-field>`,
  }),
  play: async ({ canvasElement }) => {
    const button = within(canvasElement).getByRole('button')
    await waitFor(() => expect(button).toBeDisabled())
    await userEvent.tab()
    await expect(document.body).toHaveFocus()
  },
}

/** People can focus and copy the value. There is no button, because it would do nothing. */
export const ReadOnly: Story = {
  render: () => ({
    template: `<hn-field>
  <label hnLabel>Date</label>
  <hn-date-picker>
    <input hnDateInput readonly value="2024-06-14" />
  </hn-date-picker>
</hn-field>`,
  }),
  play: async ({ canvasElement }) => {
    await expect(within(canvasElement).queryByRole('button')).toBeNull()
  },
}

/** A field with Signal Forms, which also checks the limits. */
export const Invalid: Story = {
  ...example(VisitDate, visitDateSource),
  render: () => ({
    template: `<app-visit-date />`,
  }),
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

/** The same field with Reactive Forms. */
export const ReactiveForms: Story = {
  ...example(ReactiveDateInput, reactiveDateInputSource),
  render: () => ({
    template: `<app-reactive-date-input />`,
  }),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement)
    for (let press = 0; press < 3; press++) await userEvent.tab()
    await expect(await canvas.findByText('Fill in this field')).toBeVisible()
  },
}

/** Helper text with the variant `success` also changes the edge. */
export const Success: Story = {
  render: () => ({
    template: `<hn-field>
  <label hnLabel>Date</label>
  <hn-date-picker>
    <input hnDateInput value="2024-06-14" />
  </hn-date-picker>
  <hn-helper-text variant="success">We saved your change.</hn-helper-text>
</hn-field>`,
  }),
}

/** Long texts wrap, and the button keeps its size. */
export const LongTexts: Story = {
  render: () => ({
    template: `<div style="inline-size: 16rem">
<hn-field>
  <label hnLabel>Date when the association held its last meeting</label>
  <hn-date-picker>
    <input hnDateInput required value="2024-06-14" />
  </hn-date-picker>
  <hn-helper-text>You can change this later in the settings of the association.</hn-helper-text>
</hn-field>
</div>`,
  }),
}

/** The app sets the format, the language and the texts. The arrow keys follow the direction. */
export const RightToLeft: Story = {
  decorators: [
    moduleMetadata({
      providers: [
        hnProvideDateSettings({
          format: 'DD/MM/YYYY',
          locale: 'ar-u-nu-latn',
          firstDayOfWeek: 6,
        }),
        hnProvideDatePickerTexts({
          open: 'اختيار تاريخ',
          close: 'إغلاق',
          previousMonth: 'الشهر السابق',
          nextMonth: 'الشهر التالي',
          month: 'الشهر',
          year: 'السنة',
        }),
      ],
    }),
  ],
  render: () => ({
    template: `<div dir="rtl" lang="ar">
<hn-field>
  <label hnLabel>التاريخ</label>
  <hn-date-picker>
    <input hnDateInput value="2024-06-14" />
  </hn-date-picker>
</hn-field>
</div>`,
  }),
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
