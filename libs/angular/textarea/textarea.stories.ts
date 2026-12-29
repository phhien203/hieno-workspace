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
import { description, example } from '../.storybook/example'
import { FeedbackField } from './examples/feedback-field'
import feedbackFieldSource from './examples/feedback-field.ts?raw'
import { ReactiveTextarea } from './examples/reactive-textarea'
import reactiveTextareaSource from './examples/reactive-textarea.ts?raw'
import { HnTextarea } from './textarea'

const meta: Meta<HnTextarea> = {
  title: 'Components/Textarea',
  component: HnTextarea,
  subcomponents: { HnField, HnLabel, HnHelperText, HnFieldError },
  // textarea.mdx is the documentation page.
  tags: ['!autodocs'],
  decorators: [
    moduleMetadata({ imports: [HnField, HnHelperText, HnLabel, HnTextarea] }),
  ],
  parameters: { controls: { disable: true } },
}

export default meta

type Story = StoryObj<HnTextarea>

/** The native `rows` attribute sets the height. People can make it higher. */
export const Default: Story = {
  render: () => ({
    template: `<hn-field>
  <label hnLabel>Feedback</label>
  <textarea hnTextarea rows="4"></textarea>
  <hn-helper-text>Do not include personal information.</hn-helper-text>
</hn-field>`,
  }),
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
  parameters: { pseudo: { hover: true } },
  render: () => ({
    template: `<hn-field>
  <label hnLabel>Feedback</label>
  <textarea hnTextarea rows="4"></textarea>
</hn-field>`,
  }),
}

export const Focus: Story = {
  parameters: { pseudo: { focus: true, focusVisible: true } },
  render: () => ({
    template: `<hn-field>
  <label hnLabel>Feedback</label>
  <textarea hnTextarea rows="4"></textarea>
</hn-field>`,
  }),
}

/** With Signal Forms, use the `disabled()` rule. */
export const Disabled: Story = {
  render: () => ({
    template: `<hn-field>
  <label hnLabel>Feedback</label>
  <textarea hnTextarea rows="4" disabled>The park is lovely.</textarea>
</hn-field>`,
  }),
  play: async ({ canvasElement }) => {
    const textarea = within(canvasElement).getByRole('textbox')
    await expect(textarea).toHaveValue('The park is lovely.')
    await userEvent.tab()
    await expect(textarea).not.toHaveFocus()
  },
}

/** Without an edge, but people can focus and copy the value. */
export const ReadOnly: Story = {
  render: () => ({
    template: `<hn-field>
  <label hnLabel>Feedback</label>
  <textarea hnTextarea rows="4" readonly>The park is lovely.</textarea>
</hn-field>`,
  }),
  play: async ({ canvasElement }) => {
    const textarea = within(canvasElement).getByRole('textbox')
    await userEvent.tab()
    await expect(textarea).toHaveFocus()
    await userEvent.keyboard('No')
    await expect(textarea).toHaveValue('The park is lovely.')
    await userEvent.tab()
  },
}

/** A field with Signal Forms. The error appears after people leave it. */
export const Invalid: Story = {
  ...example(FeedbackField, feedbackFieldSource),
  render: () => ({ template: `<app-feedback-field />` }),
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
  render: () => ({
    template: `<hn-field>
  <label hnLabel>Feedback</label>
  <textarea hnTextarea rows="4">The park is lovely.</textarea>
  <hn-helper-text variant="success">We saved your draft.</hn-helper-text>
</hn-field>`,
  }),
}

/** The same field with Reactive Forms. */
export const ReactiveForms: Story = {
  ...example(ReactiveTextarea, reactiveTextareaSource),
  render: () => ({ template: `<app-reactive-textarea />` }),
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
  render: () => ({
    template: `<div dir="rtl" lang="ar">
  <hn-field>
    <label hnLabel>ملاحظات</label>
    <textarea hnTextarea rows="4">الحديقة جميلة.</textarea>
  </hn-field>
</div>`,
  }),
}

/** Long text scrolls inside the text area. */
export const LongTexts: Story = {
  render: () => ({
    template: `<div style="inline-size: 16rem">
  <hn-field>
    <label hnLabel>Reasons why your association needs support this year</label>
    <textarea hnTextarea required rows="3">We repair old wooden boats and teach young people how to do it. The roof of our workshop leaks, and we cannot work when it rains.</textarea>
    <hn-helper-text>Write in Finnish, Swedish or English, and keep it short.</hn-helper-text>
  </hn-field>
</div>`,
  }),
}
