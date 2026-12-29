import {
  type Meta,
  type StoryObj,
  moduleMetadata,
} from '@storybook/angular-vite'
import { expect, userEvent, waitFor, within } from 'storybook/test'
import {
  HnField,
  HnFieldError,
  HnHelperText,
  HnLabel,
} from '@hieno/angular/field'
import { example, description } from '../.storybook/example'
import { VisitTime } from './examples/visit-time'
import visitTimeSource from './examples/visit-time.ts?raw'
import { ReactiveTimeInput } from './examples/reactive-time-input'
import reactiveTimeInputSource from './examples/reactive-time-input.ts?raw'
import { HnTimeInput } from './time-input'

const meta: Meta<HnTimeInput> = {
  title: 'Components/Time Input',
  component: HnTimeInput,
  subcomponents: { HnField, HnLabel, HnHelperText, HnFieldError },
  // time-input.mdx is the documentation page.
  tags: ['!autodocs'],
  decorators: [
    moduleMetadata({ imports: [HnField, HnHelperText, HnLabel, HnTimeInput] }),
  ],
  parameters: { controls: { disable: true } },
}

export default meta

type Story = StoryObj<HnTimeInput>

/** People can leave out the separator. The text changes to the usual form when they leave. */
export const Default: Story = {
  render: () => ({
    template: `<hn-field>
  <label hnLabel>Time</label>
  <input hnTimeInput />
</hn-field>`,
  }),
  play: async ({ canvasElement }) => {
    const input = within(canvasElement).getByRole('textbox', { name: 'Time' })
    await userEvent.tab()
    await expect(input).toHaveFocus()
    await expect(input).toHaveStyle({ outlineStyle: 'solid' })
    await userEvent.keyboard('930')
    await userEvent.tab()
    await waitFor(() => expect(input).toHaveValue('09:30'))
  },
}

export const Hover: Story = {
  parameters: { pseudo: { hover: true } },
  render: () => ({
    template: `<hn-field>
  <label hnLabel>Time</label>
  <input hnTimeInput />
</hn-field>`,
  }),
}

export const Focus: Story = {
  parameters: { pseudo: { focus: true, focusVisible: true } },
  render: () => ({
    template: `<hn-field>
  <label hnLabel>Time</label>
  <input hnTimeInput />
</hn-field>`,
  }),
}

/** With Signal Forms, use the `disabled()` rule. */
export const Disabled: Story = {
  render: () => ({
    template: `<hn-field>
  <label hnLabel>Time</label>
  <input hnTimeInput disabled value="14:30" />
</hn-field>`,
  }),
  play: async ({ canvasElement }) => {
    await expect(within(canvasElement).getByRole('textbox')).toBeDisabled()
    await userEvent.tab()
    await expect(document.body).toHaveFocus()
  },
}

/** People can focus and copy the value. With Signal Forms, use the `readonly()` rule. */
export const ReadOnly: Story = {
  render: () => ({
    template: `<hn-field>
  <label hnLabel>Time</label>
  <input hnTimeInput readonly value="14:30" />
</hn-field>`,
  }),
}

/** A field with Signal Forms. */
export const Invalid: Story = {
  ...example(VisitTime, visitTimeSource),
  render: () => ({
    template: `<app-visit-time />`,
  }),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement)
    const input = canvas.getByRole('textbox')
    await expect(input).toBeRequired()

    await userEvent.tab()
    await userEvent.tab()
    await expect(await canvas.findByText('Enter a time')).toBeVisible()

    await userEvent.tab({ shift: true })
    await userEvent.keyboard('25:00')
    const message = 'Enter a time, such as 14:30'
    await expect(await canvas.findByText(message)).toBeVisible()
    await expect(input).toBeInvalid()
    await waitFor(() => expect(description(input)).toContain(message))
    await userEvent.tab()
    await expect(input).toHaveValue('25:00')
  },
}

/** The same field with Reactive Forms. */
export const ReactiveForms: Story = {
  ...example(ReactiveTimeInput, reactiveTimeInputSource),
  render: () => ({
    template: `<app-reactive-time-input />`,
  }),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement)
    await userEvent.tab()
    await userEvent.keyboard('25:00')
    await userEvent.tab()
    await expect(
      await canvas.findByText('Enter a time, such as 14:30'),
    ).toBeVisible()
  },
}

/** Helper text with the variant `success` also changes the edge. */
export const Success: Story = {
  render: () => ({
    template: `<hn-field>
  <label hnLabel>Time</label>
  <input hnTimeInput value="14:30" />
  <hn-helper-text variant="success">We saved your change.</hn-helper-text>
</hn-field>`,
  }),
}

/** Long texts wrap, and the input keeps its size. */
export const LongTexts: Story = {
  render: () => ({
    template: `<div style="inline-size: 16rem">
<hn-field>
  <label hnLabel>Time when you want to come to the meeting of the association</label>
  <input hnTimeInput required value="14:30" />
  <hn-helper-text>You can change this later in the settings of the association.</hn-helper-text>
</hn-field>
</div>`,
  }),
}

/** The text starts at the right. */
export const RightToLeft: Story = {
  render: () => ({
    template: `<div dir="rtl" lang="ar">
<hn-field>
  <label hnLabel>الوقت</label>
  <input hnTimeInput value="14:30" />
</hn-field>
</div>`,
  }),
  play: async ({ canvasElement }) => {
    const input = within(canvasElement).getByRole('textbox')
    await expect(input).toHaveStyle({ direction: 'rtl' })
  },
}
