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
import { ContactPhone } from './examples/contact-phone'
import contactPhoneSource from './examples/contact-phone.ts?raw'
import { ReactivePhoneInput } from './examples/reactive-phone-input'
import reactivePhoneInputSource from './examples/reactive-phone-input.ts?raw'
import { HnPhoneInput } from './phone-input'

const meta: Meta<HnPhoneInput> = {
  title: 'Components/Phone Input',
  component: HnPhoneInput,
  subcomponents: { HnField, HnLabel, HnHelperText, HnFieldError },
  // phone-input.mdx is the documentation page.
  tags: ['!autodocs'],
  decorators: [
    moduleMetadata({ imports: [HnField, HnHelperText, HnLabel, HnPhoneInput] }),
  ],
  parameters: { controls: { disable: true } },
}

export default meta

type Story = StoryObj<HnPhoneInput>

/** The text stays as people type it. The form gets only the digits. */
export const Default: Story = {
  render: () => ({
    template: `<hn-field>
  <label hnLabel>Phone number</label>
  <input hnPhoneInput />
</hn-field>`,
  }),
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
  parameters: { pseudo: { hover: true } },
  render: () => ({
    template: `<hn-field>
  <label hnLabel>Phone number</label>
  <input hnPhoneInput />
</hn-field>`,
  }),
}

export const Focus: Story = {
  parameters: { pseudo: { focus: true, focusVisible: true } },
  render: () => ({
    template: `<hn-field>
  <label hnLabel>Phone number</label>
  <input hnPhoneInput />
</hn-field>`,
  }),
}

/** With Signal Forms, use the `disabled()` rule. */
export const Disabled: Story = {
  render: () => ({
    template: `<hn-field>
  <label hnLabel>Phone number</label>
  <input hnPhoneInput disabled value="+358 40 123 4567" />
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
  <label hnLabel>Phone number</label>
  <input hnPhoneInput readonly value="+358 40 123 4567" />
</hn-field>`,
  }),
}

/** A field with Signal Forms. */
export const Invalid: Story = {
  ...example(ContactPhone, contactPhoneSource),
  render: () => ({
    template: `<app-contact-phone />`,
  }),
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

/** The same field with Reactive Forms. */
export const ReactiveForms: Story = {
  ...example(ReactivePhoneInput, reactivePhoneInputSource),
  render: () => ({
    template: `<app-reactive-phone-input />`,
  }),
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
  render: () => ({
    template: `<hn-field>
  <label hnLabel>Phone number</label>
  <input hnPhoneInput value="+358 40 123 4567" />
  <hn-helper-text variant="success">We saved your change.</hn-helper-text>
</hn-field>`,
  }),
}

/** Long texts wrap, and the input keeps its size. */
export const LongTexts: Story = {
  render: () => ({
    template: `<div style="inline-size: 16rem">
<hn-field>
  <label hnLabel>Phone number of the person who applies for support</label>
  <input hnPhoneInput required value="+358 40 123 4567" />
  <hn-helper-text>You can change this later in the settings of the association.</hn-helper-text>
</hn-field>
</div>`,
  }),
}

/** The number still runs from left to right. */
export const RightToLeft: Story = {
  render: () => ({
    template: `<div dir="rtl" lang="ar">
<hn-field>
  <label hnLabel>رقم الهاتف</label>
  <input hnPhoneInput value="+358 40 123 4567" />
</hn-field>
</div>`,
  }),
  play: async ({ canvasElement }) => {
    const input = within(canvasElement).getByRole('textbox')
    await expect(input).toHaveStyle({ direction: 'ltr', textAlign: 'end' })
  },
}
