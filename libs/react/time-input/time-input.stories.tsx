import type { Meta, StoryObj } from '@storybook/react-vite'
import { expect, userEvent, waitFor, within } from 'storybook/test'
import {
  HnField,
  HnFieldError,
  HnHelperText,
  HnLabel,
} from '@hieno/react/field'
import { description, example } from '../.storybook/example'
import { VisitTime } from './examples/visit-time'
import visitTimeSource from './examples/visit-time.tsx?raw'
import { HookFormTimeInput } from './examples/hook-form-time-input'
import hookFormTimeInputSource from './examples/hook-form-time-input.tsx?raw'
import { HnTimeInput } from '@hieno/react/time-input'

const meta: Meta<typeof HnTimeInput> = {
  title: 'Components/Time Input',
  component: HnTimeInput,
  subcomponents: { HnField, HnLabel, HnHelperText, HnFieldError },
  // time-input.mdx is the documentation page.
  tags: ['!autodocs'],
  parameters: { controls: { disable: true } },
}

export default meta

type Story = StoryObj<typeof HnTimeInput>

/** People can leave out the separator. The text changes to the usual form when they leave. */
export const Default: Story = {
  render: () => (
    <HnField>
      <HnLabel>Time</HnLabel>
      <HnTimeInput />
    </HnField>
  ),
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
  globals: { pseudo: { hover: true } },
  render: () => (
    <HnField>
      <HnLabel>Time</HnLabel>
      <HnTimeInput />
    </HnField>
  ),
}

export const Focus: Story = {
  globals: { pseudo: { focus: true, focusVisible: true } },
  render: () => (
    <HnField>
      <HnLabel>Time</HnLabel>
      <HnTimeInput />
    </HnField>
  ),
}

/** */
export const Disabled: Story = {
  render: () => (
    <HnField>
      <HnLabel>Time</HnLabel>
      <HnTimeInput disabled defaultValue="14:30" />
    </HnField>
  ),
  play: async ({ canvasElement }) => {
    await expect(within(canvasElement).getByRole('textbox')).toBeDisabled()
    await userEvent.tab()
    await expect(document.body).toHaveFocus()
  },
}

/** People can focus and copy the value. */
export const ReadOnly: Story = {
  render: () => (
    <HnField>
      <HnLabel>Time</HnLabel>
      <HnTimeInput readOnly defaultValue="14:30" />
    </HnField>
  ),
}

/** A field that the browser checks. */
export const Invalid: Story = {
  ...example(visitTimeSource),
  render: () => <VisitTime />,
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

/** The same field with React Hook Form. */
export const ReactHookForm: Story = {
  ...example(hookFormTimeInputSource),
  render: () => <HookFormTimeInput />,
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
  render: () => (
    <HnField>
      <HnLabel>Time</HnLabel>
      <HnTimeInput defaultValue="14:30" />
      <HnHelperText variant="success">We saved your change.</HnHelperText>
    </HnField>
  ),
}

/** Long texts wrap, and the input keeps its size. */
export const LongTexts: Story = {
  render: () => (
    <div style={{ inlineSize: '16rem' }}>
      <HnField>
        <HnLabel>
          Time when you want to come to the meeting of the association
        </HnLabel>
        <HnTimeInput required defaultValue="14:30" />
        <HnHelperText>
          You can change this later in the settings of the association.
        </HnHelperText>
      </HnField>
    </div>
  ),
}

/** The text starts at the right. */
export const RightToLeft: Story = {
  render: () => (
    <div dir="rtl" lang="ar">
      <HnField>
        <HnLabel>الوقت</HnLabel>
        <HnTimeInput defaultValue="14:30" />
      </HnField>
    </div>
  ),
  play: async ({ canvasElement }) => {
    const input = within(canvasElement).getByRole('textbox')
    await expect(input).toHaveStyle({ direction: 'rtl' })
  },
}
