import type { Meta, StoryObj } from '@storybook/react-vite'
import { expect, userEvent, waitFor, within } from 'storybook/test'
import {
  HnField,
  HnFieldError,
  HnHelperText,
  HnLabel,
} from '@hieno/react/field'
import { example } from '../.storybook/example'
import { CodeField } from './examples/code-field'
import codeFieldSource from './examples/code-field.tsx?raw'
import { HookFormInputOtp } from './examples/hook-form-input-otp'
import hookFormInputOtpSource from './examples/hook-form-input-otp.tsx?raw'
import { HnInputOtp } from '@hieno/react/input-otp'

const meta: Meta<typeof HnInputOtp> = {
  title: 'Components/Input OTP',
  component: HnInputOtp,
  subcomponents: { HnField, HnLabel, HnHelperText, HnFieldError },
  // input-otp.mdx is the documentation page.
  tags: ['!autodocs'],
  parameters: { controls: { disable: true } },
}

export default meta

type Story = StoryObj<typeof HnInputOtp>

/** One input with a box for each character. Other characters, such as spaces, disappear. */
export const Default: Story = {
  render: () => (
    <HnField>
      <HnLabel>Code</HnLabel>
      <HnInputOtp />
      <HnHelperText>We sent 6 digits to your phone.</HnHelperText>
    </HnField>
  ),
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
  render: () => (
    <HnField>
      <HnLabel>Code</HnLabel>
      <HnInputOtp defaultValue="482913" />
    </HnField>
  ),
}

/** A shorter code with letters. */
export const Letters: Story = {
  render: () => (
    <HnField>
      <HnLabel>Code on the card</HnLabel>
      <HnInputOtp letters length={4} defaultValue="A7K2" />
    </HnField>
  ),
}

export const Hover: Story = {
  globals: { pseudo: { hover: true } },
  render: () => (
    <HnField>
      <HnLabel>Code</HnLabel>
      <HnInputOtp />
    </HnField>
  ),
}

export const Focus: Story = {
  globals: { pseudo: { focus: true, focusVisible: true } },
  render: () => (
    <HnField>
      <HnLabel>Code</HnLabel>
      <HnInputOtp defaultValue="482" />
    </HnField>
  ),
}

/** */
export const Disabled: Story = {
  render: () => (
    <HnField>
      <HnLabel>Code</HnLabel>
      <HnInputOtp disabled defaultValue="482913" />
    </HnField>
  ),
  play: async ({ canvasElement }) => {
    await expect(within(canvasElement).getByRole('textbox')).toBeDisabled()
  },
}

/** People can read and copy the code, but not change it. */
export const ReadOnly: Story = {
  render: () => (
    <HnField>
      <HnLabel>Code</HnLabel>
      <HnInputOtp readOnly defaultValue="482913" />
    </HnField>
  ),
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

/** A field with a rule. The error appears after people leave it. */
export const Invalid: Story = {
  ...example(codeFieldSource),
  render: () => <CodeField />,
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

/** The same with React Hook Form. */
export const ReactHookForm: Story = {
  ...example(hookFormInputOtpSource),
  render: () => <HookFormInputOtp />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement)
    await userEvent.tab()
    await userEvent.tab()
    await expect(await canvas.findByText('Fill in this field')).toBeVisible()
  },
}

/** A code goes from left to right in every language. */
export const RightToLeft: Story = {
  render: () => (
    <div dir="rtl" lang="ar">
      <HnField>
        <HnLabel>الرمز</HnLabel>
        <HnInputOtp defaultValue="4829" />
      </HnField>
    </div>
  ),
  play: async ({ canvasElement }) => {
    await expect(within(canvasElement).getByRole('textbox')).toHaveStyle({
      direction: 'ltr',
    })
  },
}
