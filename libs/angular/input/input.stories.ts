import type { Type } from '@angular/core'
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
import { ContactForm } from './examples/contact-form'
import contactFormSource from './examples/contact-form.ts?raw'
import { EmailField } from './examples/email-field'
import emailFieldSource from './examples/email-field.ts?raw'
import { OwnErrorContent } from './examples/own-error-content'
import ownErrorContentSource from './examples/own-error-content.ts?raw'
import { OwnTexts } from './examples/own-texts'
import ownTextsSource from './examples/own-texts.ts?raw'
import { ReactiveForm } from './examples/reactive-form'
import reactiveFormSource from './examples/reactive-form.ts?raw'
import { HnInput } from './input'

const meta: Meta<HnInput> = {
  title: 'Components/Text Input',
  component: HnInput,
  subcomponents: { HnField, HnLabel, HnHelperText, HnFieldError },
  // input.mdx is the documentation page.
  tags: ['!autodocs'],
  decorators: [
    moduleMetadata({
      imports: [HnField, HnFieldError, HnHelperText, HnInput, HnLabel],
    }),
  ],
  parameters: { controls: { disable: true } },
}

export default meta

type Story = StoryObj<HnInput>

// An example with a form is a component of its own, and its file is the example code.
function example(component: Type<unknown>, code: string): Story {
  return {
    decorators: [moduleMetadata({ imports: [component] })],
    parameters: { docs: { source: { code, language: 'ts' } } },
  }
}

/** The text that `aria-describedby` points to, in the order of the ids. */
function description(input: HTMLElement) {
  return (input.getAttribute('aria-describedby') ?? '')
    .split(' ')
    .map((id) => document.getElementById(id)?.textContent?.trim())
    .join(' ')
}

/** A label, a native input and helper text. The field links them. */
export const Default: Story = {
  render: () => ({
    template: `<hn-field>
  <label hnLabel>Street address</label>
  <input hnInput autocomplete="street-address" />
  <hn-helper-text>Include the number of your home.</hn-helper-text>
</hn-field>`,
  }),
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
  parameters: { pseudo: { hover: true } },
  render: () => ({
    template: `<hn-field>
  <label hnLabel>Street address</label>
  <input hnInput />
</hn-field>`,
  }),
}

export const Focus: Story = {
  parameters: { pseudo: { focus: true, focusVisible: true } },
  render: () => ({
    template: `<hn-field>
  <label hnLabel>Street address</label>
  <input hnInput />
</hn-field>`,
  }),
}

/** With Signal Forms, use the `disabled()` rule. */
export const Disabled: Story = {
  render: () => ({
    template: `<hn-field>
  <label hnLabel>Street address</label>
  <input hnInput disabled value="Main Street 1" />
</hn-field>`,
  }),
  play: async ({ canvasElement }) => {
    const input = within(canvasElement).getByRole('textbox')
    await expect(input).toBeDisabled()
    await userEvent.tab()
    await expect(input).not.toHaveFocus()
  },
}

/** Without an edge, but people can focus and copy the value. With Signal Forms, use the `readonly()` rule. */
export const ReadOnly: Story = {
  render: () => ({
    template: `<hn-field>
  <label hnLabel>Street address</label>
  <input hnInput readonly value="Main Street 1" />
</hn-field>`,
  }),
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

/** The mark appears by itself. With Signal Forms, use the `required()` rule. */
export const Required: Story = {
  render: () => ({
    template: `<hn-field>
  <label hnLabel>Street address</label>
  <input hnInput required />
</hn-field>`,
  }),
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
  ...example(EmailField, emailFieldSource),
  render: () => ({ template: `<app-email-field />` }),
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
  render: () => ({
    template: `<hn-field>
  <label hnLabel>Username</label>
  <input hnInput autocomplete="username" value="ada" />
  <hn-helper-text variant="success">This username is available.</hn-helper-text>
</hn-field>`,
  }),
  play: async ({ canvasElement }) => {
    const input = within(canvasElement).getByRole('textbox')
    await expect(input).toHaveStyle({ borderColor: 'rgb(0, 122, 100)' })
    await expect(description(input)).toBe('This username is available.')
  },
}

/** A form with Signal Forms. Submitting it shows every error and moves focus to the first. */
export const SignalForms: Story = {
  ...example(ContactForm, contactFormSource),
  render: () => ({ template: `<app-contact-form />` }),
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

/** The same field with Reactive Forms. */
export const ReactiveForms: Story = {
  ...example(ReactiveForm, reactiveFormSource),
  render: () => ({ template: `<app-reactive-form />` }),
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

/** Content inside `hn-field-error` replaces the message of one field. */
export const OwnErrorMessage: Story = {
  ...example(OwnErrorContent, ownErrorContentSource),
  render: () => ({ template: `<app-own-error-content />` }),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement)
    await userEvent.tab()
    await userEvent.keyboard('123')
    await expect(canvas.queryByRole('link')).toBeNull()

    await userEvent.tab()
    await expect(await canvas.findByRole('link')).toBeVisible()
  },
}

/** `hnProvideFieldErrorTexts` replaces the built-in texts, and `texts` those of one field. */
export const OwnBuiltInTexts: Story = {
  ...example(OwnTexts, ownTextsSource),
  render: () => ({ template: `<app-own-texts />` }),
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
  render: () => ({
    template: `<div dir="rtl" lang="ar">
  <hn-field>
    <label hnLabel>اسم المستخدم</label>
    <input hnInput required value="ada" />
    <hn-helper-text variant="success">اسم المستخدم متاح.</hn-helper-text>
  </hn-field>
</div>`,
  }),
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
  render: () => ({
    template: `<div style="inline-size: 16rem">
  <hn-field>
    <label hnLabel>Name of the person or organisation that applies</label>
    <input hnInput required value="The Association of Friends of Old Wooden Boats" />
    <hn-helper-text variant="success">We found this organisation in the register, so you do not need to add an attachment.</hn-helper-text>
  </hn-field>
</div>`,
  }),
}
