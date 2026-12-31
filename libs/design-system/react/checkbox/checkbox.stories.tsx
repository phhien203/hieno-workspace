import type { Meta, StoryObj } from '@storybook/react-vite'
import { expect, userEvent, waitFor, within } from 'storybook/test'
import {
  HnField,
  HnFieldError,
  HnHelperText,
  HnLabel,
} from '@hieno/react/field'
import { description, example } from '../.storybook/example'
import { HnCheckbox } from '@hieno/react/checkbox'
import { HookCheckbox } from './examples/hook-checkbox'
import hookCheckboxSource from './examples/hook-checkbox.tsx?raw'
import { TermsField } from './examples/terms-field'
import termsFieldSource from './examples/terms-field.tsx?raw'

const meta: Meta<typeof HnCheckbox> = {
  title: 'Components/Checkbox',
  component: HnCheckbox,
  subcomponents: { HnField, HnLabel, HnHelperText, HnFieldError },
  // checkbox.mdx is the documentation page.
  tags: ['!autodocs'],
  parameters: { controls: { disable: true } },
}

export default meta

type Story = StoryObj<typeof HnCheckbox>

/** The label comes after the checkbox. Pressing either one changes it. */
export const Default: Story = {
  render: () => (
    <HnField>
      <HnCheckbox />
      <HnLabel>Send me the newsletter</HnLabel>
      <HnHelperText>Once a month, by email.</HnHelperText>
    </HnField>
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement)
    const checkbox = canvas.getByRole('checkbox', {
      name: 'Send me the newsletter',
    })
    await expect(description(checkbox)).toBe('Once a month, by email.')
    await expect(checkbox).toHaveStyle({ height: '24px', width: '24px' })

    await userEvent.tab()
    await expect(checkbox).toHaveFocus()
    await expect(checkbox).toHaveStyle({ outlineStyle: 'solid' })
    await userEvent.keyboard(' ')
    await expect(checkbox).toBeChecked()

    await userEvent.click(canvas.getByText('Send me the newsletter'))
    await expect(checkbox).not.toBeChecked()
    checkbox.blur()
  },
}

export const Checked: Story = {
  render: () => (
    <HnField>
      <HnCheckbox defaultChecked />
      <HnLabel>Send me the newsletter</HnLabel>
    </HnField>
  ),
}

/** For a checkbox that stands for several others, of which some are selected. */
export const Indeterminate: Story = {
  render: () => (
    <HnField>
      <HnCheckbox indeterminate />
      <HnLabel>All topics</HnLabel>
    </HnField>
  ),
  play: async ({ canvasElement }) => {
    await expect(
      within(canvasElement).getByRole('checkbox'),
    ).toBePartiallyChecked()
  },
}

export const Hover: Story = {
  globals: { pseudo: { hover: true } },
  render: () => (
    <>
      <HnField>
        <HnCheckbox />
        <HnLabel>Not selected</HnLabel>
      </HnField>
      <br />
      <HnField>
        <HnCheckbox defaultChecked />
        <HnLabel>Selected</HnLabel>
      </HnField>
    </>
  ),
}

export const Focus: Story = {
  globals: { pseudo: { focus: true, focusVisible: true } },
  render: () => (
    <>
      <HnField>
        <HnCheckbox />
        <HnLabel>Not selected</HnLabel>
      </HnField>
      <br />
      <HnField>
        <HnCheckbox defaultChecked />
        <HnLabel>Selected</HnLabel>
      </HnField>
    </>
  ),
}

export const Disabled: Story = {
  render: () => (
    <>
      <HnField>
        <HnCheckbox disabled />
        <HnLabel>Not selected</HnLabel>
      </HnField>
      <br />
      <HnField>
        <HnCheckbox disabled defaultChecked />
        <HnLabel>Selected</HnLabel>
      </HnField>
      <br />
      <HnField>
        <HnCheckbox disabled indeterminate />
        <HnLabel>Partly selected</HnLabel>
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

/** A field. A required checkbox has to be selected. */
export const Invalid: Story = {
  ...example(termsFieldSource),
  render: () => <TermsField />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement)
    const checkbox = canvas.getByRole('checkbox', {
      name: 'I accept the terms of use',
    })
    const message = 'Accept the terms of use to continue'
    await expect(checkbox).toBeRequired()

    await userEvent.tab()
    await expect(canvas.queryByText(message)).toBeNull()
    await userEvent.tab()
    await expect(await canvas.findByText(message)).toBeVisible()
    await expect(checkbox).toBeInvalid()
    await waitFor(() => expect(description(checkbox)).toBe(message))

    await userEvent.tab({ shift: true })
    await userEvent.keyboard(' ')
    await waitFor(() => expect(canvas.queryByText(message)).toBeNull())

    await userEvent.keyboard(' ')
    await userEvent.tab()
    await expect(await canvas.findByText(message)).toBeVisible()
  },
}

/** The same field with React Hook Form and `Validators.requiredTrue`. */
export const ReactHookForm: Story = {
  ...example(hookCheckboxSource),
  render: () => <HookCheckbox />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement)
    await expect(canvas.getByRole('checkbox')).toBeRequired()
    await userEvent.tab()
    await userEvent.tab()
    await expect(
      await canvas.findByText('Accept the terms of use to continue'),
    ).toBeVisible()
  },
}

export const RightToLeft: Story = {
  render: () => (
    <div dir="rtl" lang="ar">
      <HnField>
        <HnCheckbox defaultChecked />
        <HnLabel>أرسلوا لي النشرة الإخبارية</HnLabel>
      </HnField>
    </div>
  ),
  play: async ({ canvasElement }) => {
    const checkbox = canvasElement.querySelector('input')
    const label = canvasElement.querySelector('label')
    await expect(checkbox?.getBoundingClientRect().left).toBeGreaterThanOrEqual(
      label?.getBoundingClientRect().right ?? Infinity,
    )
  },
}

/** A long label wraps next to the checkbox, which keeps its size. */
export const LongTexts: Story = {
  render: () => (
    <div style={{ inlineSize: '16rem' }}>
      <HnField>
        <HnCheckbox required />
        <HnLabel>
          I have read how the association uses the information in this
          application
        </HnLabel>
        <HnHelperText>
          You can ask us to delete the information at any time.
        </HnHelperText>
      </HnField>
    </div>
  ),
  play: async ({ canvasElement }) => {
    await expect(canvasElement.querySelector('input')).toHaveStyle({
      height: '24px',
      width: '24px',
    })
  },
}
