import type { Meta, StoryObj } from '@storybook/react-vite'
import { expect, userEvent, waitFor, within } from 'storybook/test'
import {
  HnField,
  HnFieldError,
  HnHelperText,
  HnLabel,
} from '@hieno/react/field'
import { description, example } from '../.storybook/example'
import { ContactPhone } from './examples/contact-phone'
import contactPhoneSource from './examples/contact-phone.tsx?raw'
import { HookFormPhoneInput } from './examples/hook-form-phone-input'
import hookFormPhoneInputSource from './examples/hook-form-phone-input.tsx?raw'
import { HnPhoneInput } from '@hieno/react/phone-input'

const meta: Meta<typeof HnPhoneInput> = {
  title: 'Components/Phone Input',
  component: HnPhoneInput,
  subcomponents: { HnField, HnLabel, HnHelperText, HnFieldError },
  // phone-input.mdx is the documentation page.
  tags: ['!autodocs'],
  parameters: { controls: { disable: true } },
}

export default meta

type Story = StoryObj<typeof HnPhoneInput>

/** The text stays as people type it. The form gets only the digits. */
export const Default: Story = {
  render: () => (
    <HnField>
      <HnLabel>Phone number</HnLabel>
      <HnPhoneInput />
    </HnField>
  ),
  play: async ({ canvasElement }) => {
    const input = within(canvasElement).getByRole('textbox', {
      name: 'Phone number',
    })
    await userEvent.tab()
    await expect(input).toHaveFocus()
    await expect(input).toHaveStyle({ outlineStyle: 'solid' })
    await userEvent.keyboard('050 123 4567')
    await userEvent.tab()
    await waitFor(() => expect(input).toHaveValue('050 123 4567'))
  },
}

export const Hover: Story = {
  globals: { pseudo: { hover: true } },
  render: () => (
    <HnField>
      <HnLabel>Phone number</HnLabel>
      <HnPhoneInput />
    </HnField>
  ),
}

export const Focus: Story = {
  globals: { pseudo: { focus: true, focusVisible: true } },
  render: () => (
    <HnField>
      <HnLabel>Phone number</HnLabel>
      <HnPhoneInput />
    </HnField>
  ),
}

/** */
export const Disabled: Story = {
  render: () => (
    <HnField>
      <HnLabel>Phone number</HnLabel>
      <HnPhoneInput disabled defaultValue="+358 40 123 4567" />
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
      <HnLabel>Phone number</HnLabel>
      <HnPhoneInput readOnly defaultValue="+358 40 123 4567" />
    </HnField>
  ),
}

/** A field that the browser checks. */
export const Invalid: Story = {
  ...example(contactPhoneSource),
  render: () => <ContactPhone />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement)
    const input = canvas.getByRole('textbox')
    await expect(input).toBeRequired()

    await userEvent.tab()
    await userEvent.tab()
    await expect(
      await canvas.findByText('Enter your phone number'),
    ).toBeVisible()

    await userEvent.tab({ shift: true })
    await userEvent.keyboard('call me')
    const message = 'Enter a phone number, such as +358 40 123 4567'
    await expect(await canvas.findByText(message)).toBeVisible()
    await expect(input).toBeInvalid()
    await waitFor(() => expect(description(input)).toContain(message))
    await userEvent.tab()
    await expect(input).toHaveValue('call me')
  },
}

/** The same field with React Hook Form. */
export const ReactHookForm: Story = {
  ...example(hookFormPhoneInputSource),
  render: () => <HookFormPhoneInput />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement)
    await userEvent.tab()
    await userEvent.keyboard('call me')
    await userEvent.tab()
    await expect(
      await canvas.findByText('Enter a phone number, such as +358 40 123 4567'),
    ).toBeVisible()
  },
}

/** Helper text with the variant `success` also changes the edge. */
export const Success: Story = {
  render: () => (
    <HnField>
      <HnLabel>Phone number</HnLabel>
      <HnPhoneInput defaultValue="+358 40 123 4567" />
      <HnHelperText variant="success">We saved your change.</HnHelperText>
    </HnField>
  ),
}

/** Long texts wrap, and the input keeps its size. */
export const LongTexts: Story = {
  render: () => (
    <div style={{ inlineSize: '16rem' }}>
      <HnField>
        <HnLabel>Phone number of the person who applies for support</HnLabel>
        <HnPhoneInput required defaultValue="+358 40 123 4567" />
        <HnHelperText>
          You can change this later in the settings of the association.
        </HnHelperText>
      </HnField>
    </div>
  ),
}

/** The number still runs from left to right. */
export const RightToLeft: Story = {
  render: () => (
    <div dir="rtl" lang="ar">
      <HnField>
        <HnLabel>رقم الهاتف</HnLabel>
        <HnPhoneInput defaultValue="+358 40 123 4567" />
      </HnField>
    </div>
  ),
  play: async ({ canvasElement }) => {
    const input = within(canvasElement).getByRole('textbox')
    await expect(input).toHaveStyle({ direction: 'ltr', textAlign: 'end' })
  },
}
