import type { Meta, StoryObj } from '@storybook/react-vite'
import { expect, userEvent, waitFor, within } from 'storybook/test'
import { HnCheckbox } from '@hieno/react/checkbox'
import {
  HnField,
  HnFieldError,
  HnHelperText,
  HnLabel,
  HnLegend,
} from '@hieno/react/field'
import { HnRadioButton } from '@hieno/react/radio-button'
import { description, example } from '../.storybook/example'
import { LanguagesGroup } from './examples/languages-group'
import languagesGroupSource from './examples/languages-group.tsx?raw'
import { HookGroup } from './examples/hook-group'
import hookGroupSource from './examples/hook-group.tsx?raw'
import { HnSelectionGroup } from '@hieno/react/selection-group'

const meta: Meta<typeof HnSelectionGroup> = {
  title: 'Components/Selection Group',
  component: HnSelectionGroup,
  subcomponents: { HnLegend, HnField, HnLabel, HnHelperText, HnFieldError },
  // selection-group.mdx is the documentation page.
  tags: ['!autodocs'],
  parameters: { controls: { disable: true } },
}

export default meta

type Story = StoryObj<typeof HnSelectionGroup>

/** The legend names the group, and its helper text describes it. */
export const Default: Story = {
  render: () => (
    <HnSelectionGroup>
      <HnLegend>Topics</HnLegend>
      <HnField>
        <HnCheckbox defaultChecked />
        <HnLabel>Culture</HnLabel>
      </HnField>
      <HnField>
        <HnCheckbox />
        <HnLabel>Sports</HnLabel>
      </HnField>
      <HnField>
        <HnCheckbox />
        <HnLabel>Nature</HnLabel>
      </HnField>
      <HnHelperText>You can change these later.</HnHelperText>
    </HnSelectionGroup>
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement)
    const group = canvas.getByRole('group', { name: 'Topics' })
    await expect(description(group)).toBe('You can change these later.')

    // Each checkbox is a tab stop.
    for (const name of ['Culture', 'Sports', 'Nature']) {
      await userEvent.tab()
      await expect(canvas.getByRole('checkbox', { name })).toHaveFocus()
    }
    await userEvent.tab()
  },
}

/** For a few short options. They wrap when there is no room. */
export const Horizontal: Story = {
  render: () => (
    <HnSelectionGroup direction="horizontal">
      <HnLegend>Size</HnLegend>
      <HnField>
        <HnRadioButton value="small" />
        <HnLabel>Small</HnLabel>
      </HnField>
      <HnField>
        <HnRadioButton value="medium" defaultChecked />
        <HnLabel>Medium</HnLabel>
      </HnField>
      <HnField>
        <HnRadioButton value="large" />
        <HnLabel>Large</HnLabel>
      </HnField>
      <HnHelperText>The size of the locker.</HnHelperText>
    </HnSelectionGroup>
  ),
  play: async ({ canvasElement }) => {
    const [small, medium] = canvasElement.querySelectorAll('.hn-field')
    await expect(small?.getBoundingClientRect().top).toBe(
      medium?.getBoundingClientRect().top,
    )
  },
}

/** `required` marks the legend. Radio buttons in a form with a rule do this themselves. */
export const Required: Story = {
  render: () => (
    <HnSelectionGroup required>
      <HnLegend>Topics</HnLegend>
      <HnField>
        <HnCheckbox />
        <HnLabel>Culture</HnLabel>
      </HnField>
      <HnField>
        <HnCheckbox />
        <HnLabel>Sports</HnLabel>
      </HnField>
      <HnHelperText>Choose at least one.</HnHelperText>
    </HnSelectionGroup>
  ),
  play: async ({ canvasElement }) => {
    const legend = canvasElement.querySelector('legend') as HTMLElement
    await expect(getComputedStyle(legend, '::after').content).toContain('*')
    // The options themselves are not required.
    const label = canvasElement.querySelector('label') as HTMLElement
    await expect(getComputedStyle(label, '::after').content).toBe('none')
  },
}

/** The native `disabled` attribute disables every option. */
export const Disabled: Story = {
  render: () => (
    <HnSelectionGroup disabled>
      <HnLegend>Topics</HnLegend>
      <HnField>
        <HnCheckbox defaultChecked />
        <HnLabel>Culture</HnLabel>
      </HnField>
      <HnField>
        <HnCheckbox />
        <HnLabel>Sports</HnLabel>
      </HnField>
    </HnSelectionGroup>
  ),
  play: async ({ canvasElement }) => {
    for (const box of within(canvasElement).getAllByRole('checkbox')) {
      await expect(box).toBeDisabled()
    }
    await userEvent.tab()
    await expect(canvasElement).not.toContainElement(
      document.activeElement as HTMLElement,
    )
  },
}

/** A group. The error waits until people leave the whole group. */
export const Invalid: Story = {
  ...example(languagesGroupSource),
  render: () => <LanguagesGroup />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement)
    const message = 'Choose the languages that you speak'
    const group = canvas.getByRole('group')

    await userEvent.tab()
    await userEvent.tab()
    await expect(
      canvas.getByRole('checkbox', { name: 'Swedish' }),
    ).toHaveFocus()
    await expect(canvas.queryByText(message)).toBeNull()

    await userEvent.tab()
    await expect(await canvas.findByText(message)).toBeVisible()
    await waitFor(() =>
      expect(description(group)).toBe(`Choose at least one. ${message}`),
    )
    await expect(canvas.getByRole('checkbox', { name: 'Finnish' })).toHaveStyle(
      { borderTopColor: 'rgb(176, 16, 56)' },
    )

    await userEvent.tab({ shift: true })
    await userEvent.keyboard(' ')
    await waitFor(() => expect(canvas.queryByText(message)).toBeNull())
    await userEvent.keyboard(' ')
    await userEvent.tab()
    await expect(await canvas.findByText(message)).toBeVisible()
  },
}

/** The same group with React Hook Form. */
export const ReactHookForm: Story = {
  ...example(hookGroupSource),
  render: () => <HookGroup />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement)
    await userEvent.tab()
    await userEvent.tab()
    await userEvent.tab()
    await expect(
      await canvas.findByText('Choose the languages that you speak'),
    ).toBeVisible()
  },
}

export const RightToLeft: Story = {
  render: () => (
    <div dir="rtl" lang="ar">
      <HnSelectionGroup direction="horizontal" required>
        <HnLegend>المواضيع</HnLegend>
        <HnField>
          <HnCheckbox defaultChecked />
          <HnLabel>الثقافة</HnLabel>
        </HnField>
        <HnField>
          <HnCheckbox />
          <HnLabel>الرياضة</HnLabel>
        </HnField>
      </HnSelectionGroup>
    </div>
  ),
}

/** Options next to each other wrap in a narrow place. */
export const LongTexts: Story = {
  render: () => (
    <div style={{ inlineSize: '16rem' }}>
      <HnSelectionGroup direction="horizontal">
        <HnLegend>
          Topics that the association wants to receive news about
        </HnLegend>
        <HnField>
          <HnCheckbox />
          <HnLabel>Culture and events for children</HnLabel>
        </HnField>
        <HnField>
          <HnCheckbox />
          <HnLabel>Sports facilities and their opening hours</HnLabel>
        </HnField>
        <HnHelperText>
          We send at most one message in a week for each topic.
        </HnHelperText>
      </HnSelectionGroup>
    </div>
  ),
}
