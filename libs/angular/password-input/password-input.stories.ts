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
import { HnInput } from '@hieno/angular/input'
import { description, example } from '../.storybook/example'
import { NewPasswordField } from './examples/new-password-field'
import newPasswordFieldSource from './examples/new-password-field.ts?raw'
import { ReactivePasswordInput } from './examples/reactive-password-input'
import reactivePasswordInputSource from './examples/reactive-password-input.ts?raw'
import { HnPasswordInput } from './password-input'

const meta: Meta<HnPasswordInput> = {
  title: 'Components/Password Input',
  component: HnPasswordInput,
  subcomponents: { HnInput, HnField, HnLabel, HnHelperText, HnFieldError },
  // password-input.mdx is the documentation page.
  tags: ['!autodocs'],
  decorators: [
    moduleMetadata({
      imports: [HnField, HnHelperText, HnInput, HnLabel, HnPasswordInput],
    }),
  ],
  parameters: { controls: { disable: true } },
}

export default meta

type Story = StoryObj<HnPasswordInput>

/** The button shows and hides the password. Leaving the field hides it. */
export const Default: Story = {
  render: () => ({
    template: `<hn-field>
  <label hnLabel>Password</label>
  <hn-password-input>
    <input hnInput type="password" autocomplete="current-password" />
  </hn-password-input>
</hn-field>`,
  }),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement)
    const input = canvas.getByLabelText('Password')
    const button = canvas.getByRole('button', { name: 'Show password' })

    await userEvent.tab()
    await expect(input).toHaveFocus()
    await expect(input).toHaveStyle({ outlineStyle: 'solid' })
    await userEvent.keyboard('secret')

    await userEvent.tab()
    await expect(button).toHaveFocus()
    await expect(button).toHaveStyle({ outlineStyle: 'solid' })
    await userEvent.keyboard('{Enter}')
    await waitFor(() => expect(input).toHaveAttribute('type', 'text'))
    await expect(button).toHaveAccessibleName('Hide password')
    await userEvent.keyboard(' ')
    await waitFor(() => expect(input).toHaveAttribute('type', 'password'))

    await userEvent.keyboard(' ')
    await waitFor(() => expect(input).toHaveAttribute('type', 'text'))
    await userEvent.tab()
    await waitFor(() => expect(input).toHaveAttribute('type', 'password'))
    await expect(input).toHaveValue('secret')
  },
}

/** `revealed` shows the password from the start. */
export const Revealed: Story = {
  render: () => ({
    template: `<hn-field>
  <label hnLabel>Password</label>
  <hn-password-input [revealed]="true">
    <input hnInput type="password" value="correct horse battery" />
  </hn-password-input>
</hn-field>`,
  }),
  play: async ({ canvasElement }) => {
    await expect(within(canvasElement).getByRole('textbox')).toHaveValue(
      'correct horse battery',
    )
  },
}

/** Without `hn-password-input`, there is no button. */
export const WithoutButton: Story = {
  render: () => ({
    template: `<hn-field>
  <label hnLabel>Password</label>
  <input hnInput type="password" value="secret" />
</hn-field>`,
  }),
}

export const Hover: Story = {
  parameters: { pseudo: { hover: true } },
  render: () => ({
    template: `<hn-field>
  <label hnLabel>Password</label>
  <hn-password-input>
    <input hnInput type="password" value="secret" />
  </hn-password-input>
</hn-field>`,
  }),
}

export const Focus: Story = {
  parameters: { pseudo: { focus: true, focusVisible: true } },
  render: () => ({
    template: `<hn-field>
  <label hnLabel>Password</label>
  <hn-password-input>
    <input hnInput type="password" value="secret" />
  </hn-password-input>
</hn-field>`,
  }),
}

/** The button follows the input. With Signal Forms, use the `disabled()` rule. */
export const Disabled: Story = {
  render: () => ({
    template: `<hn-field>
  <label hnLabel>Password</label>
  <hn-password-input>
    <input hnInput type="password" disabled value="secret" />
  </hn-password-input>
</hn-field>`,
  }),
  play: async ({ canvasElement }) => {
    const button = within(canvasElement).getByRole('button')
    await waitFor(() => expect(button).toBeDisabled())
    await userEvent.tab()
    await expect(canvasElement).not.toContainElement(
      document.activeElement as HTMLElement,
    )
  },
}

/** A field with Signal Forms. */
export const Invalid: Story = {
  ...example(NewPasswordField, newPasswordFieldSource),
  render: () => ({ template: `<app-new-password-field />` }),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement)
    const input = canvas.getByLabelText('New password')
    await expect(input).toBeRequired()

    await userEvent.tab()
    await userEvent.keyboard('secret')
    await userEvent.tab()
    await userEvent.tab()
    const message = 'Enter at least 12 characters'
    await expect(await canvas.findByText(message)).toBeVisible()
    await expect(input).toBeInvalid()
    await waitFor(() => expect(description(input)).toContain(message))
  },
}

/** The same field with Reactive Forms. */
export const ReactiveForms: Story = {
  ...example(ReactivePasswordInput, reactivePasswordInputSource),
  render: () => ({ template: `<app-reactive-password-input />` }),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement)
    await userEvent.tab()
    await userEvent.tab()
    await userEvent.tab()
    await expect(await canvas.findByText('Fill in this field')).toBeVisible()
  },
}

/** The button changes sides. */
export const RightToLeft: Story = {
  render: () => ({
    template: `<div dir="rtl" lang="ar">
  <hn-field>
    <label hnLabel>كلمة المرور</label>
    <hn-password-input [texts]="{ show: 'إظهار كلمة المرور', hide: 'إخفاء كلمة المرور' }">
      <input hnInput type="password" value="secret" />
    </hn-password-input>
  </hn-field>
</div>`,
  }),
  play: async ({ canvasElement }) => {
    const input = canvasElement.querySelector('input')
    const button = canvasElement.querySelector('button')
    await expect(button?.getBoundingClientRect().left).toBeLessThan(
      (input?.getBoundingClientRect().left ?? 0) + 56,
    )
  },
}

/** Helper text with the variant `success` also changes the edge. */
export const Success: Story = {
  render: () => ({
    template: `<hn-field>
  <label hnLabel>Password</label>
  <hn-password-input>
    <input hnInput type="password" value="secret" />
  </hn-password-input>
  <hn-helper-text variant="success">We saved your change.</hn-helper-text>
</hn-field>`,
  }),
}

/** Long texts wrap, and the buttons keep their size. */
export const LongTexts: Story = {
  render: () => ({
    template: `<div style="inline-size: 16rem">
  <hn-field>
    <label hnLabel>Password of the association that applies for support</label>
    <hn-password-input>
      <input hnInput type="password" value="secret" />
    </hn-password-input>
    <hn-helper-text>You can change this later in the settings of the association.</hn-helper-text>
  </hn-field>
</div>`,
  }),
}

/** People can still show and copy the value. The button does not cover it. */
export const ReadOnly: Story = {
  render: () => ({
    template: `<hn-field>
  <label hnLabel>Password</label>
  <hn-password-input [revealed]="true">
    <input hnInput type="password" readonly value="correct horse battery" />
  </hn-password-input>
</hn-field>`,
  }),
  play: async ({ canvasElement }) => {
    await expect(within(canvasElement).getByRole('textbox')).toHaveStyle({
      paddingRight: '64px',
    })
  },
}
