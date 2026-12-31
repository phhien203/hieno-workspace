import type { Meta, StoryObj } from '@storybook/react-vite'
import { expect, userEvent, waitFor, within } from 'storybook/test'
import {
  HnField,
  HnFieldError,
  HnHelperText,
  HnLabel,
} from '@hieno/react/field'
import { description, example } from '../.storybook/example'
import { ContactForm } from './examples/contact-form'
import contactFormSource from './examples/contact-form.tsx?raw'
import { EmailField } from './examples/email-field'
import emailFieldSource from './examples/email-field.tsx?raw'
import { HookForm } from './examples/hook-form'
import hookFormSource from './examples/hook-form.tsx?raw'
import { OwnErrorContent } from './examples/own-error-content'
import ownErrorContentSource from './examples/own-error-content.tsx?raw'
import { OwnTexts } from './examples/own-texts'
import ownTextsSource from './examples/own-texts.tsx?raw'
import { HnInput } from '@hieno/react/input'

const meta: Meta<typeof HnInput> = {
  title: 'Components/Text Input',
  component: HnInput,
  subcomponents: { HnField, HnLabel, HnHelperText, HnFieldError },
  // input.mdx is the documentation page.
  tags: ['!autodocs'],
  parameters: { controls: { disable: true } },
}

export default meta

type Story = StoryObj<typeof HnInput>

/** A label, a native input and helper text. The field links them. */
export const Default: Story = {
  render: () => (
    <HnField>
      <HnLabel>Street address</HnLabel>
      <HnInput autoComplete="street-address" />
      <HnHelperText>Include the number of your home.</HnHelperText>
    </HnField>
  ),
  play: async ({ canvasElement }) => {
    const input = within(canvasElement).getByRole('textbox', {
      name: 'Street address',
    })
    await expect(input).toHaveStyle({ minHeight: '56px' })
    await expect(description(input)).toBe('Include the number of your home.')

    await userEvent.tab()
    await expect(input).toHaveFocus()
    await expect(input).toHaveStyle({ outlineStyle: 'solid' })
    await userEvent.keyboard('Main Street 1')
    await expect(input).toHaveValue('Main Street 1')

    await userEvent.tab()
    await expect(input).not.toHaveFocus()

    // A click on the label moves focus to the input.
    await userEvent.click(within(canvasElement).getByText('Street address'))
    await expect(input).toHaveFocus()
    await userEvent.clear(input)
    await userEvent.tab()
  },
}

export const Hover: Story = {
  globals: { pseudo: { hover: true } },
  render: () => (
    <HnField>
      <HnLabel>Street address</HnLabel>
      <HnInput />
    </HnField>
  ),
}

export const Focus: Story = {
  globals: { pseudo: { focus: true, focusVisible: true } },
  render: () => (
    <HnField>
      <HnLabel>Street address</HnLabel>
      <HnInput />
    </HnField>
  ),
}

/** People cannot focus it, and the form does not send it. */
export const Disabled: Story = {
  render: () => (
    <HnField>
      <HnLabel>Street address</HnLabel>
      <HnInput disabled defaultValue="Main Street 1" />
    </HnField>
  ),
  play: async ({ canvasElement }) => {
    const input = within(canvasElement).getByRole('textbox')
    await expect(input).toBeDisabled()
    await userEvent.tab()
    await expect(input).not.toHaveFocus()
  },
}

/** Without an edge, but people can focus and copy the value. */
export const ReadOnly: Story = {
  render: () => (
    <HnField>
      <HnLabel>Street address</HnLabel>
      <HnInput readOnly defaultValue="Main Street 1" />
    </HnField>
  ),
  play: async ({ canvasElement }) => {
    const input = within(canvasElement).getByRole('textbox')
    await userEvent.tab()
    await expect(input).toHaveFocus()
    await expect(input).toHaveStyle({ outlineStyle: 'solid' })
    await userEvent.keyboard('2')
    await expect(input).toHaveValue('Main Street 1')
    await userEvent.tab()
  },
}

/** The mark appears by itself. */
export const Required: Story = {
  render: () => (
    <HnField>
      <HnLabel>Street address</HnLabel>
      <HnInput required />
    </HnField>
  ),
  play: async ({ canvasElement }) => {
    // The mark is not part of the name.
    const input = within(canvasElement).getByRole('textbox', {
      name: 'Street address',
    })
    await expect(input).toBeRequired()
    const label = canvasElement.querySelector('label') as HTMLElement
    await expect(getComputedStyle(label, '::after').content).toContain('*')
  },
}

/** An error appears after the person leaves the field, and goes away when the value is right. */
export const Invalid: Story = {
  ...example(emailFieldSource),
  render: () => <EmailField />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement)
    const input = canvas.getByRole('textbox', { name: 'Email' })
    const message = 'Enter an email address, such as name@example.com'

    await userEvent.tab()
    await userEvent.keyboard('ada')
    await expect(canvas.queryByText(message)).toBeNull()

    await userEvent.tab()
    await expect(await canvas.findByText(message)).toBeVisible()
    await expect(input).toBeInvalid()
    await waitFor(() => expect(description(input)).toContain(message))

    await userEvent.tab({ shift: true })
    await userEvent.keyboard('{End}@example.com')
    await waitFor(() => expect(canvas.queryByText(message)).toBeNull())
    await expect(input).toBeValid()

    await userEvent.clear(input)
    await userEvent.tab()
    await expect(await canvas.findByText('Fill in this field')).toBeVisible()
  },
}

/** Helper text with the variant `success` also changes the edge of the input. */
export const Success: Story = {
  render: () => (
    <HnField>
      <HnLabel>Username</HnLabel>
      <HnInput autoComplete="username" defaultValue="ada" />
      <HnHelperText variant="success">This username is available.</HnHelperText>
    </HnField>
  ),
  play: async ({ canvasElement }) => {
    const input = within(canvasElement).getByRole('textbox')
    await expect(input).toHaveStyle({ borderColor: 'rgb(0, 122, 100)' })
    await expect(description(input)).toBe('This username is available.')
  },
}

/** A native form. Submitting it shows every error and moves focus to the first. */
export const NativeForm: Story = {
  ...example(contactFormSource),
  render: () => <ContactForm />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement)
    const name = canvas.getByRole('textbox', { name: 'Name' })
    const email = canvas.getByRole('textbox', { name: 'Email' })

    // Past the three inputs, to the button.
    for (let press = 0; press < 4; press++) await userEvent.tab()
    await expect(canvas.getByRole('button', { name: 'Send' })).toHaveFocus()
    await userEvent.keyboard('{Enter}')
    await expect(await canvas.findByText('Enter your name')).toBeVisible()
    await expect(canvas.getByText('Fill in this field')).toBeVisible()
    await expect(name).toHaveFocus()

    await userEvent.keyboard('Ada')
    await userEvent.tab()
    await expect(email).toHaveFocus()
    await userEvent.keyboard('ada@example.com{Enter}')
    await expect(await canvas.findByText('Thank you, Ada.')).toBeVisible()
    await expect(email).toBeValid()
  },
}

/** The same field with React Hook Form. */
export const ReactHookForm: Story = {
  ...example(hookFormSource),
  render: () => <HookForm />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement)
    const input = canvas.getByRole('textbox', { name: 'Email' })
    await expect(input).toBeRequired()

    await userEvent.tab()
    await userEvent.tab()
    await expect(await canvas.findByText('Fill in this field')).toBeVisible()
    await expect(input).toBeInvalid()
  },
}

/** Content inside `HnFieldError` replaces the message of one field. */
export const OwnErrorMessage: Story = {
  ...example(ownErrorContentSource),
  render: () => <OwnErrorContent />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement)
    await userEvent.tab()
    await userEvent.keyboard('123')
    await expect(canvas.queryByRole('link')).toBeNull()

    await userEvent.tab()
    await expect(await canvas.findByRole('link')).toBeVisible()
  },
}

/** `HnFieldErrorTextsProvider` replaces the built-in texts, and `texts` those of one field. */
export const OwnBuiltInTexts: Story = {
  ...example(ownTextsSource),
  render: () => <OwnTexts />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement)
    await userEvent.tab()
    await userEvent.tab()
    await userEvent.tab()
    await expect(await canvas.findByText('Fyll i fältet')).toBeVisible()
    await expect(await canvas.findByText('Ange ditt namn')).toBeVisible()
  },
}

/** The icon and the line of a message change sides. */
export const RightToLeft: Story = {
  render: () => (
    <div dir="rtl" lang="ar">
      <HnField>
        <HnLabel>اسم المستخدم</HnLabel>
        <HnInput required defaultValue="ada" />
        <HnHelperText variant="success">اسم المستخدم متاح.</HnHelperText>
      </HnField>
    </div>
  ),
  play: async ({ canvasElement }) => {
    const text = canvasElement.querySelector('.hn-helper-text')
    await expect(text).toHaveStyle({
      borderRightWidth: '8px',
      borderLeftWidth: '0px',
    })
  },
}

/** Long texts wrap, and the input keeps its size. */
export const LongTexts: Story = {
  render: () => (
    <div style={{ inlineSize: '16rem' }}>
      <HnField>
        <HnLabel>Name of the person or organisation that applies</HnLabel>
        <HnInput
          required
          defaultValue="The Association of Friends of Old Wooden Boats"
        />
        <HnHelperText variant="success">
          We found this organisation in the register, so you do not need to add
          an attachment.
        </HnHelperText>
      </HnField>
    </div>
  ),
}
