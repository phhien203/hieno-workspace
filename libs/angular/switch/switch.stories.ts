import {
  type Meta,
  type StoryObj,
  moduleMetadata,
} from '@storybook/angular-vite'
import { expect, userEvent, within } from 'storybook/test'
import { HnField, HnHelperText, HnLabel } from '@hieno/angular/field'
import { description, example } from '../.storybook/example'
import { NotificationSetting } from './examples/notification-setting'
import notificationSettingSource from './examples/notification-setting.ts?raw'
import { ReactiveSwitch } from './examples/reactive-switch'
import { TwoStepLogin } from './examples/two-step-login'
import reactiveSwitchSource from './examples/reactive-switch.ts?raw'
import twoStepLoginSource from './examples/two-step-login.ts?raw'
import { HnSwitch } from './switch'

const meta: Meta<HnSwitch> = {
  title: 'Components/Switch',
  component: HnSwitch,
  subcomponents: { HnField, HnLabel, HnHelperText },
  // switch.mdx is the documentation page.
  tags: ['!autodocs'],
  decorators: [
    moduleMetadata({ imports: [HnField, HnHelperText, HnLabel, HnSwitch] }),
  ],
  parameters: { controls: { disable: true } },
}

export default meta

type Story = StoryObj<HnSwitch>

/** Turns one setting on or off, with immediate effect. */
export const Default: Story = {
  render: () => ({
    template: `<hn-field>
  <label hnLabel>Notifications</label>
  <input type="checkbox" hnSwitch />
  <hn-helper-text>We tell you about changes by email.</hn-helper-text>
</hn-field>`,
  }),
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
  render: () => ({
    template: `<hn-field>
  <label hnLabel>Notifications</label>
  <input type="checkbox" hnSwitch checked />
</hn-field>`,
  }),
}

/** On the same line as its label, for lists of settings. */
export const Inline: Story = {
  render: () => ({
    template: `<div style="inline-size: 20rem">
  <hn-field>
    <label hnLabel>Notifications</label>
    <input type="checkbox" hnSwitch inline checked />
    <hn-helper-text>We tell you about changes by email.</hn-helper-text>
  </hn-field>
</div>`,
  }),
  play: async ({ canvasElement }) => {
    const label = canvasElement.querySelector('label')
    const control = canvasElement.querySelector('input')
    await expect(control?.getBoundingClientRect().left).toBeGreaterThan(
      label?.getBoundingClientRect().right ?? Infinity,
    )
  },
}

export const Hover: Story = {
  parameters: { pseudo: { hover: true } },
  render: () => ({
    template: `<hn-field>
  <label hnLabel>Off</label>
  <input type="checkbox" hnSwitch />
</hn-field>
<br />
<hn-field>
  <label hnLabel>On</label>
  <input type="checkbox" hnSwitch checked />
</hn-field>`,
  }),
}

export const Focus: Story = {
  parameters: { pseudo: { focus: true, focusVisible: true } },
  render: () => ({
    template: `<hn-field>
  <label hnLabel>Off</label>
  <input type="checkbox" hnSwitch />
</hn-field>
<br />
<hn-field>
  <label hnLabel>On</label>
  <input type="checkbox" hnSwitch checked />
</hn-field>`,
  }),
}

/** With Signal Forms, use the `disabled()` rule. */
export const Disabled: Story = {
  render: () => ({
    template: `<hn-field>
  <label hnLabel>Off</label>
  <input type="checkbox" hnSwitch disabled />
</hn-field>
<br />
<hn-field>
  <label hnLabel>On</label>
  <input type="checkbox" hnSwitch disabled checked />
</hn-field>`,
  }),
  play: async ({ canvasElement }) => {
    await userEvent.tab()
    await expect(canvasElement).not.toContainElement(
      document.activeElement as HTMLElement,
    )
  },
}

/** For the rare setting that a form does not accept. The error says why. */
export const Invalid: Story = {
  ...example(TwoStepLogin, twoStepLoginSource),
  render: () => ({ template: `<app-two-step-login />` }),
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

/** A setting with Signal Forms. */
export const SignalForms: Story = {
  ...example(NotificationSetting, notificationSettingSource),
  render: () => ({ template: `<app-notification-setting />` }),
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

/** A setting with Reactive Forms. */
export const ReactiveForms: Story = {
  ...example(ReactiveSwitch, reactiveSwitchSource),
  render: () => ({ template: `<app-reactive-switch />` }),
  play: async ({ canvasElement }) => {
    await expect(within(canvasElement).getByRole('switch')).toBeChecked()
  },
}

/** The switch moves to the other side. */
export const RightToLeft: Story = {
  render: () => ({
    template: `<div dir="rtl" lang="ar">
  <hn-field>
    <label hnLabel>الإشعارات</label>
    <input type="checkbox" hnSwitch checked />
  </hn-field>
</div>`,
  }),
}

/** A long label wraps, and the switch keeps its size. */
export const LongTexts: Story = {
  render: () => ({
    template: `<div style="inline-size: 16rem">
  <hn-field>
    <label hnLabel>Tell me when somebody comments on my application</label>
    <input type="checkbox" hnSwitch inline />
  </hn-field>
</div>`,
  }),
  play: async ({ canvasElement }) => {
    await expect(canvasElement.querySelector('input')).toHaveStyle({
      height: '32px',
      width: '56px',
    })
  },
}
