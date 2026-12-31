import type { Meta, StoryObj } from '@storybook/react-vite'
import { expect, userEvent, waitFor, within } from 'storybook/test'
import {
  HnField,
  HnFieldError,
  HnHelperText,
  HnLabel,
} from '@hieno/react/field'
import { HnInput } from '@hieno/react/input'
import { description, example } from '../.storybook/example'
import { NewPasswordField } from './examples/new-password-field'
import newPasswordFieldSource from './examples/new-password-field.tsx?raw'
import { HookFormPasswordInput } from './examples/hook-form-password-input'
import hookFormPasswordInputSource from './examples/hook-form-password-input.tsx?raw'
import { HnPasswordInput } from '@hieno/react/password-input'

const meta: Meta<typeof HnPasswordInput> = {
  title: 'Components/Password Input',
  component: HnPasswordInput,
  subcomponents: { HnInput, HnField, HnLabel, HnHelperText, HnFieldError },
  // password-input.mdx is the documentation page.
  tags: ['!autodocs'],
  parameters: { controls: { disable: true } },
}

export default meta

type Story = StoryObj<typeof HnPasswordInput>

/** The button shows and hides the password. Leaving the field hides it. */
export const Default: Story = {
  render: () => (
    <HnField>
      <HnLabel>Password</HnLabel>
      <HnPasswordInput>
        <HnInput type="password" autoComplete="current-password" />
      </HnPasswordInput>
    </HnField>
  ),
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
  render: () => (
    <HnField>
      <HnLabel>Password</HnLabel>
      <HnPasswordInput defaultRevealed>
        <HnInput type="password" defaultValue="correct horse battery" />
      </HnPasswordInput>
    </HnField>
  ),
  play: async ({ canvasElement }) => {
    await expect(within(canvasElement).getByRole('textbox')).toHaveValue(
      'correct horse battery',
    )
  },
}

/** Without `HnPasswordInput`, there is no button. */
export const WithoutButton: Story = {
  render: () => (
    <HnField>
      <HnLabel>Password</HnLabel>
      <HnInput type="password" defaultValue="secret" />
    </HnField>
  ),
}

export const Hover: Story = {
  globals: { pseudo: { hover: true } },
  render: () => (
    <HnField>
      <HnLabel>Password</HnLabel>
      <HnPasswordInput>
        <HnInput type="password" defaultValue="secret" />
      </HnPasswordInput>
    </HnField>
  ),
}

export const Focus: Story = {
  globals: { pseudo: { focus: true, focusVisible: true } },
  render: () => (
    <HnField>
      <HnLabel>Password</HnLabel>
      <HnPasswordInput>
        <HnInput type="password" defaultValue="secret" />
      </HnPasswordInput>
    </HnField>
  ),
}

/** The button follows the input. */
export const Disabled: Story = {
  render: () => (
    <HnField>
      <HnLabel>Password</HnLabel>
      <HnPasswordInput>
        <HnInput type="password" disabled defaultValue="secret" />
      </HnPasswordInput>
    </HnField>
  ),
  play: async ({ canvasElement }) => {
    const button = within(canvasElement).getByRole('button')
    await waitFor(() => expect(button).toBeDisabled())
    await userEvent.tab()
    await expect(canvasElement).not.toContainElement(
      document.activeElement as HTMLElement,
    )
  },
}

/** A field with a rule. */
export const Invalid: Story = {
  ...example(newPasswordFieldSource),
  render: () => <NewPasswordField />,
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

/** The same field with React Hook Form. */
export const ReactHookForm: Story = {
  ...example(hookFormPasswordInputSource),
  render: () => <HookFormPasswordInput />,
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
  render: () => (
    <div dir="rtl" lang="ar">
      <HnField>
        <HnLabel>كلمة المرور</HnLabel>
        <HnPasswordInput
          texts={{ show: 'إظهار كلمة المرور', hide: 'إخفاء كلمة المرور' }}
        >
          <HnInput type="password" defaultValue="secret" />
        </HnPasswordInput>
      </HnField>
    </div>
  ),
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
  render: () => (
    <HnField>
      <HnLabel>Password</HnLabel>
      <HnPasswordInput>
        <HnInput type="password" defaultValue="secret" />
      </HnPasswordInput>
      <HnHelperText variant="success">We saved your change.</HnHelperText>
    </HnField>
  ),
}

/** Long texts wrap, and the buttons keep their size. */
export const LongTexts: Story = {
  render: () => (
    <div style={{ inlineSize: '16rem' }}>
      <HnField>
        <HnLabel>Password of the association that applies for support</HnLabel>
        <HnPasswordInput>
          <HnInput type="password" defaultValue="secret" />
        </HnPasswordInput>
        <HnHelperText>
          You can change this later in the settings of the association.
        </HnHelperText>
      </HnField>
    </div>
  ),
}

/** People can still show and copy the value. The button does not cover it. */
export const ReadOnly: Story = {
  render: () => (
    <HnField>
      <HnLabel>Password</HnLabel>
      <HnPasswordInput defaultRevealed>
        <HnInput
          type="password"
          readOnly
          defaultValue="correct horse battery"
        />
      </HnPasswordInput>
    </HnField>
  ),
  play: async ({ canvasElement }) => {
    await expect(within(canvasElement).getByRole('textbox')).toHaveStyle({
      paddingRight: '64px',
    })
  },
}
