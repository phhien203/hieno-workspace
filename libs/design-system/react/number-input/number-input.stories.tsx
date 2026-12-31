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
import { GuestsField } from './examples/guests-field'
import guestsFieldSource from './examples/guests-field.tsx?raw'
import { HookFormNumberInput } from './examples/hook-form-number-input'
import hookFormNumberInputSource from './examples/hook-form-number-input.tsx?raw'
import { HnNumberInput } from '@hieno/react/number-input'

const meta: Meta<typeof HnNumberInput> = {
  title: 'Components/Number Input',
  component: HnNumberInput,
  subcomponents: { HnInput, HnField, HnLabel, HnHelperText, HnFieldError },
  // number-input.mdx is the documentation page.
  tags: ['!autodocs'],
  parameters: { controls: { disable: true } },
}

export default meta

type Story = StoryObj<typeof HnNumberInput>

/** The buttons use the native `min`, `max` and `step` of the input. */
export const Default: Story = {
  render: () => (
    <HnField>
      <HnLabel>Guests</HnLabel>
      <HnNumberInput>
        <HnInput type="number" min={1} max={12} defaultValue="2" />
      </HnNumberInput>
      <HnHelperText>The sauna has room for 12 people.</HnHelperText>
    </HnField>
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement)
    const group = within(canvas.getByRole('group', { name: 'Guests' }))
    const input = group.getByRole('spinbutton', { name: 'Guests' })
    const decrease = group.getByRole('button', { name: 'Decrease' })
    const increase = group.getByRole('button', { name: 'Increase' })

    await userEvent.tab()
    await expect(input).toHaveFocus()
    await expect(input).toHaveStyle({ outlineStyle: 'solid' })

    await userEvent.tab()
    await expect(decrease).toHaveFocus()
    await expect(decrease).toHaveStyle({ outlineStyle: 'solid' })
    await userEvent.keyboard('{Enter}')
    await expect(input).toHaveValue(1)
    // At the limit, the value stays the same.
    await userEvent.keyboard('{Enter}')
    await expect(input).toHaveValue(1)

    await userEvent.tab()
    await expect(increase).toHaveFocus()
    await expect(increase).toHaveStyle({ outlineStyle: 'solid' })
    await userEvent.keyboard(' ')
    await expect(input).toHaveValue(2)
    await expect(
      canvasElement.querySelector('.hn-number-input-status'),
    ).toHaveTextContent('2')
    await userEvent.tab()
  },
}

/** Without the buttons, for numbers that people know, such as a year. */
export const WithoutButtons: Story = {
  render: () => (
    <HnField>
      <HnLabel>Year of birth</HnLabel>
      <HnInput type="number" />
    </HnField>
  ),
}

/** Write the unit in the label. */
export const UnitAndStep: Story = {
  render: () => (
    <HnField>
      <HnLabel>Rent (€)</HnLabel>
      <HnNumberInput>
        <HnInput type="number" min={0} step={50} defaultValue="600" />
      </HnNumberInput>
    </HnField>
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement)
    await userEvent.click(canvas.getByRole('button', { name: 'Increase' }))
    await expect(canvas.getByRole('spinbutton')).toHaveValue(650)
    await userEvent.click(canvas.getByRole('button', { name: 'Decrease' }))
    await expect(canvas.getByRole('spinbutton')).toHaveValue(600)
    await userEvent.tab()
    await userEvent.tab()
  },
}

export const Hover: Story = {
  globals: { pseudo: { hover: true } },
  render: () => (
    <HnField>
      <HnLabel>Guests</HnLabel>
      <HnNumberInput>
        <HnInput type="number" defaultValue="2" />
      </HnNumberInput>
    </HnField>
  ),
}

export const Focus: Story = {
  globals: { pseudo: { focus: true, focusVisible: true } },
  render: () => (
    <HnField>
      <HnLabel>Guests</HnLabel>
      <HnNumberInput>
        <HnInput type="number" defaultValue="2" />
      </HnNumberInput>
    </HnField>
  ),
}

/** The buttons follow the input. */
export const Disabled: Story = {
  render: () => (
    <HnField>
      <HnLabel>Guests</HnLabel>
      <HnNumberInput>
        <HnInput type="number" disabled defaultValue="2" />
      </HnNumberInput>
    </HnField>
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement)
    for (const button of canvas.getAllByRole('button')) {
      await waitFor(() => expect(button).toBeDisabled())
    }
    await userEvent.tab()
    await expect(canvasElement).not.toContainElement(
      document.activeElement as HTMLElement,
    )
  },
}

/** Without buttons, because people cannot change the value. */
export const ReadOnly: Story = {
  render: () => (
    <HnField>
      <HnLabel>Guests</HnLabel>
      <HnNumberInput>
        <HnInput type="number" readOnly defaultValue="2" />
      </HnNumberInput>
    </HnField>
  ),
  play: async ({ canvasElement }) => {
    await expect(within(canvasElement).queryByRole('button')).toBeNull()
  },
}

/** A field with a rule. The rules `min()` and `max()` also limit the buttons. */
export const Invalid: Story = {
  ...example(guestsFieldSource),
  render: () => <GuestsField />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement)
    const input = canvas.getByRole('spinbutton')
    await userEvent.tab()
    await userEvent.keyboard('13')
    await userEvent.tab()
    await expect(canvas.queryByText('Enter 12 or less')).toBeNull()
    await userEvent.tab()
    await userEvent.tab()
    await expect(await canvas.findByText('Enter 12 or less')).toBeVisible()
    await expect(input).toBeInvalid()
    await waitFor(() =>
      expect(description(input)).toContain('Enter 12 or less'),
    )

    await userEvent.click(canvas.getByRole('button', { name: 'Decrease' }))
    await expect(input).toHaveValue(12)
    await waitFor(() =>
      expect(canvas.queryByText('Enter 12 or less')).toBeNull(),
    )

    await userEvent.clear(input)
    await userEvent.tab()
    await userEvent.tab()
    await userEvent.tab()
    await expect(
      await canvas.findByText('Enter the number of guests'),
    ).toBeVisible()
  },
}

/** The same field with React Hook Form, where the input needs its own `min` and `max`. */
export const ReactHookForm: Story = {
  ...example(hookFormNumberInputSource),
  render: () => <HookFormNumberInput />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement)
    await userEvent.click(canvas.getByRole('button', { name: 'Increase' }))
    await expect(canvas.getByRole('spinbutton')).toHaveValue(1)
    await userEvent.tab()
    await expect(canvas.getByRole('spinbutton')).toBeValid()
  },
}

/** The buttons change sides. */
export const RightToLeft: Story = {
  render: () => (
    <div dir="rtl" lang="ar">
      <HnField>
        <HnLabel>الضيوف</HnLabel>
        <HnNumberInput texts={{ decrease: 'تقليل', increase: 'زيادة' }}>
          <HnInput type="number" defaultValue="2" />
        </HnNumberInput>
      </HnField>
    </div>
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement)
    const decrease = canvas.getByRole('button', { name: 'تقليل' })
    const increase = canvas.getByRole('button', { name: 'زيادة' })
    await expect(decrease.getBoundingClientRect().left).toBeGreaterThan(
      increase.getBoundingClientRect().left,
    )
  },
}

/** Helper text with the variant `success` also changes the edge. */
export const Success: Story = {
  render: () => (
    <HnField>
      <HnLabel>Members</HnLabel>
      <HnNumberInput>
        <HnInput type="number" defaultValue="1234567" />
      </HnNumberInput>
      <HnHelperText variant="success">We saved your change.</HnHelperText>
    </HnField>
  ),
}

/** Long texts wrap, and the buttons keep their size. */
export const LongTexts: Story = {
  render: () => (
    <div style={{ inlineSize: '16rem' }}>
      <HnField>
        <HnLabel>Members of the association that applies for support</HnLabel>
        <HnNumberInput>
          <HnInput type="number" defaultValue="1234567" />
        </HnNumberInput>
        <HnHelperText>
          You can change this later in the settings of the association.
        </HnHelperText>
      </HnField>
    </div>
  ),
}
