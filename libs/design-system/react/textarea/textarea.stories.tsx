import type { Meta, StoryObj } from '@storybook/react-vite'
import { expect, userEvent, waitFor, within } from 'storybook/test'
import {
  HnField,
  HnFieldError,
  HnHelperText,
  HnLabel,
} from '@hieno/react/field'
import { description, example } from '../.storybook/example'
import { FeedbackField } from './examples/feedback-field'
import feedbackFieldSource from './examples/feedback-field.tsx?raw'
import { HookTextarea } from './examples/hook-textarea'
import hookTextareaSource from './examples/hook-textarea.tsx?raw'
import { HnTextarea } from '@hieno/react/textarea'

const meta: Meta<typeof HnTextarea> = {
  title: 'Components/Textarea',
  component: HnTextarea,
  subcomponents: { HnField, HnLabel, HnHelperText, HnFieldError },
  // textarea.mdx is the documentation page.
  tags: ['!autodocs'],
  parameters: { controls: { disable: true } },
}

export default meta

type Story = StoryObj<typeof HnTextarea>

/** The native `rows` attribute sets the height. People can make it higher. */
export const Default: Story = {
  render: () => (
    <HnField>
      <HnLabel>Feedback</HnLabel>
      <HnTextarea rows={4} />
      <HnHelperText>Do not include personal information.</HnHelperText>
    </HnField>
  ),
  play: async ({ canvasElement }) => {
    const textarea = within(canvasElement).getByRole('textbox', {
      name: 'Feedback',
    })
    await expect(description(textarea)).toBe(
      'Do not include personal information.',
    )

    await userEvent.tab()
    await expect(textarea).toHaveFocus()
    await expect(textarea).toHaveStyle({ outlineStyle: 'solid' })
    await userEvent.keyboard('One{Enter}Two')
    await expect(textarea).toHaveValue('One\nTwo')

    await userEvent.clear(textarea)
    await userEvent.tab()
    await expect(textarea).not.toHaveFocus()
  },
}

export const Hover: Story = {
  globals: { pseudo: { hover: true } },
  render: () => (
    <HnField>
      <HnLabel>Feedback</HnLabel>
      <HnTextarea rows={4} />
    </HnField>
  ),
}

export const Focus: Story = {
  globals: { pseudo: { focus: true, focusVisible: true } },
  render: () => (
    <HnField>
      <HnLabel>Feedback</HnLabel>
      <HnTextarea rows={4} />
    </HnField>
  ),
}

export const Disabled: Story = {
  render: () => (
    <HnField>
      <HnLabel>Feedback</HnLabel>
      <HnTextarea rows={4} disabled defaultValue="The park is lovely." />
    </HnField>
  ),
  play: async ({ canvasElement }) => {
    const textarea = within(canvasElement).getByRole('textbox')
    await expect(textarea).toHaveValue('The park is lovely.')
    await userEvent.tab()
    await expect(textarea).not.toHaveFocus()
  },
}

/** Without an edge, but people can focus and copy the value. */
export const ReadOnly: Story = {
  render: () => (
    <HnField>
      <HnLabel>Feedback</HnLabel>
      <HnTextarea rows={4} readOnly defaultValue="The park is lovely." />
    </HnField>
  ),
  play: async ({ canvasElement }) => {
    const textarea = within(canvasElement).getByRole('textbox')
    await userEvent.tab()
    await expect(textarea).toHaveFocus()
    await userEvent.keyboard('No')
    await expect(textarea).toHaveValue('The park is lovely.')
    await userEvent.tab()
  },
}

/** A field. The error appears after people leave it. */
export const Invalid: Story = {
  ...example(feedbackFieldSource),
  render: () => <FeedbackField />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement)
    const textarea = canvas.getByRole('textbox', { name: 'Feedback' })
    await expect(textarea).toBeRequired()

    await userEvent.tab()
    await userEvent.tab()
    await expect(await canvas.findByText('Write your feedback')).toBeVisible()
    await expect(textarea).toBeInvalid()
    await waitFor(() =>
      expect(description(textarea)).toContain('Write your feedback'),
    )
  },
}

/** Helper text with the variant `success` also changes the edge. */
export const Success: Story = {
  render: () => (
    <HnField>
      <HnLabel>Feedback</HnLabel>
      <HnTextarea rows={4} defaultValue="The park is lovely." />
      <HnHelperText variant="success">We saved your draft.</HnHelperText>
    </HnField>
  ),
}

/** The same field with React Hook Form. */
export const ReactHookForm: Story = {
  ...example(hookTextareaSource),
  render: () => <HookTextarea />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement)
    await expect(canvas.getByRole('textbox')).toBeRequired()
    await userEvent.tab()
    await userEvent.tab()
    await expect(await canvas.findByText('Fill in this field')).toBeVisible()
  },
}

/** The text and the handle that changes the height change sides. */
export const RightToLeft: Story = {
  render: () => (
    <div dir="rtl" lang="ar">
      <HnField>
        <HnLabel>ملاحظات</HnLabel>
        <HnTextarea rows={4} defaultValue="الحديقة جميلة." />
      </HnField>
    </div>
  ),
}

/** Long text scrolls inside the text area. */
export const LongTexts: Story = {
  render: () => (
    <div style={{ inlineSize: '16rem' }}>
      <HnField>
        <HnLabel>Reasons why your association needs support this year</HnLabel>
        <HnTextarea
          required
          rows={3}
          defaultValue="We repair old wooden boats and teach young people how to do it. The roof of our workshop leaks, and we cannot work when it rains."
        />
        <HnHelperText>
          Write in Finnish, Swedish or English, and keep it short.
        </HnHelperText>
      </HnField>
    </div>
  ),
}
