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
import { example } from '../.storybook/example'
import { CodeField } from './examples/code-field'
import codeFieldSource from './examples/code-field.ts?raw'
import { ReactiveInputOtp } from './examples/reactive-input-otp'
import reactiveInputOtpSource from './examples/reactive-input-otp.ts?raw'
import { HnInputOtp } from './input-otp'

const meta: Meta<HnInputOtp> = {
  title: 'Components/Input OTP',
  component: HnInputOtp,
  subcomponents: { HnField, HnLabel, HnHelperText, HnFieldError },
  // input-otp.mdx is the documentation page.
  tags: ['!autodocs'],
  decorators: [
    moduleMetadata({ imports: [HnField, HnHelperText, HnInputOtp, HnLabel] }),
  ],
  parameters: { controls: { disable: true } },
}

export default meta

type Story = StoryObj<HnInputOtp>

/** One input with a box for each character. Other characters, such as spaces, disappear. */
export const Default: Story = {
  render: () => ({
    template: `<hn-field>
  <label hnLabel>Code</label>
  <input hnInputOtp />
  <hn-helper-text>We sent 6 digits to your phone.</hn-helper-text>
</hn-field>`,
  }),
  play: async ({ canvasElement }) => {
    const input = within(canvasElement).getByRole('textbox', { name: 'Code' })
    await expect(input).toHaveAttribute('autocomplete', 'one-time-code')
    const boxes = getComputedStyle(input).backgroundImage
    await userEvent.tab()
    await expect(input).toHaveFocus()
    // The boxes show the focus, instead of an outline.
    await expect(getComputedStyle(input).backgroundImage).not.toBe(boxes)
    await userEvent.paste('123 45')
    await expect(input).toHaveValue('12345')
    await userEvent.keyboard('a67')
    await expect(input).toHaveValue('123456')
    await userEvent.keyboard('{Backspace}')
    await expect(input).toHaveValue('12345')
    input.blur()
  },
}

export const Filled: Story = {
  render: () => ({
    template: `<hn-field><label hnLabel>Code</label><input hnInputOtp value="482913" /></hn-field>`,
  }),
}

/** A shorter code with letters. */
export const Letters: Story = {
  render: () => ({
    template: `<hn-field><label hnLabel>Code on the card</label><input hnInputOtp letters length="4" value="A7K2" /></hn-field>`,
  }),
}

export const Hover: Story = {
  globals: { pseudo: { hover: true } },
  render: () => ({
    template: `<hn-field><label hnLabel>Code</label><input hnInputOtp /></hn-field>`,
  }),
}

export const Focus: Story = {
  globals: { pseudo: { focus: true, focusVisible: true } },
  render: () => ({
    template: `<hn-field><label hnLabel>Code</label><input hnInputOtp value="482" /></hn-field>`,
  }),
}

/** With Signal Forms, use the `disabled()` rule. */
export const Disabled: Story = {
  render: () => ({
    template: `<hn-field><label hnLabel>Code</label><input hnInputOtp disabled value="482913" /></hn-field>`,
  }),
  play: async ({ canvasElement }) => {
    await expect(within(canvasElement).getByRole('textbox')).toBeDisabled()
  },
}

/** People can read and copy the code, but not change it. */
export const ReadOnly: Story = {
  render: () => ({
    template: `<hn-field><label hnLabel>Code</label><input hnInputOtp readonly value="482913" /></hn-field>`,
  }),
  play: async ({ canvasElement }) => {
    const input = within(canvasElement).getByRole('textbox')
    await userEvent.tab()
    await expect(input).toHaveFocus()
    await expect(input).toHaveStyle({ outlineStyle: 'solid' })
    await userEvent.keyboard('{Backspace}')
    await expect(input).toHaveValue('482913')
    input.blur()
  },
}

/** A field with Signal Forms. The error appears after people leave it. */
export const Invalid: Story = {
  ...example(CodeField, codeFieldSource),
  render: () => ({ template: `<app-code-field />` }),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement)
    const input = canvas.getByRole('textbox', { name: 'Code' })
    await expect(input).toBeRequired()
    await userEvent.type(input, '482')
    await userEvent.tab()
    await expect(await canvas.findByText('Enter all 6 digits')).toBeVisible()
    await waitFor(() => expect(input).toBeInvalid())
  },
}

/** The same with Reactive Forms. */
export const ReactiveForms: Story = {
  ...example(ReactiveInputOtp, reactiveInputOtpSource),
  render: () => ({ template: `<app-reactive-input-otp />` }),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement)
    await userEvent.tab()
    await userEvent.tab()
    await expect(await canvas.findByText('Fill in this field')).toBeVisible()
  },
}

/** A code goes from left to right in every language. */
export const RightToLeft: Story = {
  render: () => ({
    template: `<div dir="rtl" lang="ar">
  <hn-field><label hnLabel>الرمز</label><input hnInputOtp value="4829" /></hn-field>
</div>`,
  }),
  play: async ({ canvasElement }) => {
    await expect(within(canvasElement).getByRole('textbox')).toHaveStyle({
      direction: 'ltr',
    })
  },
}
