import type { Meta, StoryObj } from '@storybook/react-vite'
import { expect, userEvent, within } from 'storybook/test'
import { HnField, HnHelperText, HnLabel } from '@hieno/react/field'
import { description, example } from '../.storybook/example'
import { NotificationSetting } from './examples/notification-setting'
import notificationSettingSource from './examples/notification-setting.tsx?raw'
import { HookSwitch } from './examples/hook-switch'
import { TwoStepLogin } from './examples/two-step-login'
import hookSwitchSource from './examples/hook-switch.tsx?raw'
import twoStepLoginSource from './examples/two-step-login.tsx?raw'
import { HnSwitch } from '@hieno/react/switch'

const meta: Meta<typeof HnSwitch> = {
  title: 'Components/Switch',
  component: HnSwitch,
  subcomponents: { HnField, HnLabel, HnHelperText },
  // switch.mdx is the documentation page.
  tags: ['!autodocs'],
  parameters: { controls: { disable: true } },
}

export default meta

type Story = StoryObj<typeof HnSwitch>

/** Turns one setting on or off, with immediate effect. */
export const Default: Story = {
  render: () => (
    <HnField>
      <HnLabel>Notifications</HnLabel>
      <HnSwitch />
      <HnHelperText>We tell you about changes by email.</HnHelperText>
    </HnField>
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement)
    const control = canvas.getByRole('switch', { name: 'Notifications' })
    await expect(description(control)).toBe(
      'We tell you about changes by email.',
    )
    await expect(control).toHaveStyle({ height: '32px', width: '56px' })

    await userEvent.tab()
    await expect(control).toHaveFocus()
    await expect(control).toHaveStyle({ outlineStyle: 'solid' })
    await userEvent.keyboard(' ')
    await expect(control).toBeChecked()

    await userEvent.click(canvas.getByText('Notifications'))
    await expect(control).not.toBeChecked()
    control.blur()
  },
}

export const On: Story = {
  render: () => (
    <HnField>
      <HnLabel>Notifications</HnLabel>
      <HnSwitch defaultChecked />
    </HnField>
  ),
}

/** On the same line as its label, for lists of settings. */
export const Inline: Story = {
  render: () => (
    <div style={{ inlineSize: '20rem' }}>
      <HnField>
        <HnLabel>Notifications</HnLabel>
        <HnSwitch inline defaultChecked />
        <HnHelperText>We tell you about changes by email.</HnHelperText>
      </HnField>
    </div>
  ),
  play: async ({ canvasElement }) => {
    const label = canvasElement.querySelector('label')
    const control = canvasElement.querySelector('input')
    await expect(control?.getBoundingClientRect().left).toBeGreaterThan(
      label?.getBoundingClientRect().right ?? Infinity,
    )
  },
}

export const Hover: Story = {
  globals: { pseudo: { hover: true } },
  render: () => (
    <>
      <HnField>
        <HnLabel>Off</HnLabel>
        <HnSwitch />
      </HnField>
      <br />
      <HnField>
        <HnLabel>On</HnLabel>
        <HnSwitch defaultChecked />
      </HnField>
    </>
  ),
}

export const Focus: Story = {
  globals: { pseudo: { focus: true, focusVisible: true } },
  render: () => (
    <>
      <HnField>
        <HnLabel>Off</HnLabel>
        <HnSwitch />
      </HnField>
      <br />
      <HnField>
        <HnLabel>On</HnLabel>
        <HnSwitch defaultChecked />
      </HnField>
    </>
  ),
}

export const Disabled: Story = {
  render: () => (
    <>
      <HnField>
        <HnLabel>Off</HnLabel>
        <HnSwitch disabled />
      </HnField>
      <br />
      <HnField>
        <HnLabel>On</HnLabel>
        <HnSwitch disabled defaultChecked />
      </HnField>
    </>
  ),
  play: async ({ canvasElement }) => {
    await userEvent.tab()
    await expect(canvasElement).not.toContainElement(
      document.activeElement as HTMLElement,
    )
  },
}

/** For the rare setting that a form does not accept. The error says why. */
export const Invalid: Story = {
  ...example(twoStepLoginSource),
  render: () => <TwoStepLogin />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement)
    await userEvent.tab()
    await userEvent.tab()
    await expect(
      await canvas.findByText('Administrators have to use two-step login'),
    ).toBeVisible()
    await expect(canvas.getByRole('switch')).toBeInvalid()
  },
}

/** A setting. */
export const NativeForm: Story = {
  ...example(notificationSettingSource),
  render: () => <NotificationSetting />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement)
    await expect(canvas.getByText('We do not send you anything.')).toBeVisible()
    await userEvent.tab()
    await userEvent.keyboard(' ')
    await expect(
      await canvas.findByText('We tell you about changes.'),
    ).toBeVisible()
    await userEvent.tab()
  },
}

/** A setting with React Hook Form. */
export const ReactHookForm: Story = {
  ...example(hookSwitchSource),
  render: () => <HookSwitch />,
  play: async ({ canvasElement }) => {
    await expect(within(canvasElement).getByRole('switch')).toBeChecked()
  },
}

/** The switch moves to the other side. */
export const RightToLeft: Story = {
  render: () => (
    <div dir="rtl" lang="ar">
      <HnField>
        <HnLabel>الإشعارات</HnLabel>
        <HnSwitch defaultChecked />
      </HnField>
    </div>
  ),
}

/** A long label wraps, and the switch keeps its size. */
export const LongTexts: Story = {
  render: () => (
    <div style={{ inlineSize: '16rem' }}>
      <HnField>
        <HnLabel>Tell me when somebody comments on my application</HnLabel>
        <HnSwitch inline />
      </HnField>
    </div>
  ),
  play: async ({ canvasElement }) => {
    await expect(canvasElement.querySelector('input')).toHaveStyle({
      height: '32px',
      width: '56px',
    })
  },
}
