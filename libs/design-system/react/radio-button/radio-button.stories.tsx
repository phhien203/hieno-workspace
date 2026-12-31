import type { Meta, StoryObj } from '@storybook/react-vite'
import { expect, userEvent, waitFor, within } from 'storybook/test'
import {
  HnField,
  HnFieldError,
  HnHelperText,
  HnLabel,
  HnLegend,
} from '@hieno/react/field'
import { HnSelectionGroup } from '@hieno/react/selection-group'
import { description, example } from '../.storybook/example'
import { DeliveryGroup } from './examples/delivery-group'
import deliveryGroupSource from './examples/delivery-group.tsx?raw'
import { HookRadioButtons } from './examples/hook-radio-buttons'
import hookRadioButtonsSource from './examples/hook-radio-buttons.tsx?raw'
import { HnRadioButton } from '@hieno/react/radio-button'

const meta: Meta<typeof HnRadioButton> = {
  title: 'Components/Radio Button',
  component: HnRadioButton,
  subcomponents: {
    HnSelectionGroup,
    HnLegend,
    HnField,
    HnLabel,
    HnHelperText,
    HnFieldError,
  },
  // radio-button.mdx is the documentation page.
  tags: ['!autodocs'],
  parameters: { controls: { disable: true } },
}

export default meta

type Story = StoryObj<typeof HnRadioButton>

/** Radio buttons are always in a group, so that arrow keys move between them. */
export const Default: Story = {
  render: () => (
    <HnSelectionGroup>
      <HnLegend>Delivery</HnLegend>
      <HnField>
        <HnRadioButton value="post" defaultChecked />
        <HnLabel>Post</HnLabel>
      </HnField>
      <HnField>
        <HnRadioButton value="pickup" />
        <HnLabel>Pick up from the library</HnLabel>
      </HnField>
    </HnSelectionGroup>
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement)
    await expect(
      canvas.getByRole('radiogroup', { name: 'Delivery' }),
    ).toBeVisible()
    const post = canvas.getByRole('radio', { name: 'Post' })
    const pickup = canvas.getByRole('radio', {
      name: 'Pick up from the library',
    })
    await expect(post).toHaveStyle({ height: '24px', width: '24px' })

    await userEvent.tab()
    await expect(post).toHaveFocus()
    await expect(post).toHaveStyle({ outlineStyle: 'solid' })
    await userEvent.keyboard('{ArrowDown}')
    await expect(pickup).toHaveFocus()
    await expect(pickup).toBeChecked()
    await expect(post).not.toBeChecked()

    // The group is one tab stop.
    await userEvent.tab()
    await expect(canvasElement).not.toContainElement(
      document.activeElement as HTMLElement,
    )

    await userEvent.click(canvas.getByText('Post'))
    await expect(post).toBeChecked()
    post.blur()
  },
}

export const Hover: Story = {
  globals: { pseudo: { hover: true } },
  render: () => (
    <HnSelectionGroup>
      <HnLegend>Delivery</HnLegend>
      <HnField>
        <HnRadioButton value="post" defaultChecked />
        <HnLabel>Post</HnLabel>
      </HnField>
      <HnField>
        <HnRadioButton value="pickup" />
        <HnLabel>Pick up from the library</HnLabel>
      </HnField>
    </HnSelectionGroup>
  ),
}

export const Focus: Story = {
  globals: { pseudo: { focus: true, focusVisible: true } },
  render: () => (
    <HnSelectionGroup>
      <HnLegend>Delivery</HnLegend>
      <HnField>
        <HnRadioButton value="post" defaultChecked />
        <HnLabel>Post</HnLabel>
      </HnField>
      <HnField>
        <HnRadioButton value="pickup" />
        <HnLabel>Pick up from the library</HnLabel>
      </HnField>
    </HnSelectionGroup>
  ),
}

export const Disabled: Story = {
  render: () => (
    <HnSelectionGroup>
      <HnLegend>Delivery</HnLegend>
      <HnField>
        <HnRadioButton value="post" disabled defaultChecked />
        <HnLabel>Post</HnLabel>
      </HnField>
      <HnField>
        <HnRadioButton value="pickup" disabled />
        <HnLabel>Pick up from the library</HnLabel>
      </HnField>
    </HnSelectionGroup>
  ),
  play: async ({ canvasElement }) => {
    await userEvent.tab()
    await expect(canvasElement).not.toContainElement(
      document.activeElement as HTMLElement,
    )
  },
}

/** A group. The group shows one error for all of its options. */
export const Invalid: Story = {
  ...example(deliveryGroupSource),
  render: () => <DeliveryGroup />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement)
    const group = canvas.getByRole('radiogroup', { name: 'Delivery' })
    const message = 'Choose how you want your order'
    await expect(group).toBeRequired()

    await userEvent.tab()
    await expect(canvas.queryByText(message)).toBeNull()
    await userEvent.tab()
    await expect(await canvas.findByText(message)).toBeVisible()
    await expect(group).toBeInvalid()
    await waitFor(() => expect(description(group)).toBe(message))
    await expect(description(canvas.getByRole('radio', { name: 'Post' }))).toBe(
      'Takes three days.',
    )
  },
}

/** The same group with React Hook Form. */
export const ReactHookForm: Story = {
  ...example(hookRadioButtonsSource),
  render: () => <HookRadioButtons />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement)
    await expect(canvas.getByRole('radiogroup')).toBeRequired()

    await userEvent.tab()
    await userEvent.keyboard(' ')
    await expect(canvas.getByRole('radio', { name: 'Post' })).toBeChecked()
    await userEvent.keyboard('{ArrowDown}')
    await expect(
      canvas.getByRole('radio', { name: 'Pick up from the library' }),
    ).toBeChecked()
    await userEvent.tab()
    await expect(canvas.getByRole('radiogroup')).toBeValid()
  },
}

export const RightToLeft: Story = {
  render: () => (
    <div dir="rtl" lang="ar">
      <HnSelectionGroup>
        <HnLegend>التسليم</HnLegend>
        <HnField>
          <HnRadioButton value="post" defaultChecked />
          <HnLabel>البريد</HnLabel>
        </HnField>
        <HnField>
          <HnRadioButton value="pickup" />
          <HnLabel>الاستلام من المكتبة</HnLabel>
        </HnField>
      </HnSelectionGroup>
    </div>
  ),
  play: async ({ canvasElement }) => {
    const radio = canvasElement.querySelector('input')
    const label = canvasElement.querySelector('label')
    await expect(radio?.getBoundingClientRect().left).toBeGreaterThanOrEqual(
      label?.getBoundingClientRect().right ?? Infinity,
    )
  },
}

/** A long label wraps next to the radio button, which keeps its size. */
export const LongTexts: Story = {
  render: () => (
    <div style={{ inlineSize: '16rem' }}>
      <HnSelectionGroup required>
        <HnLegend>
          How do you want to receive the decision on your application?
        </HnLegend>
        <HnField>
          <HnRadioButton value="post" />
          <HnLabel>
            By post to the address of the association that applies
          </HnLabel>
          <HnHelperText>
            Letters arrive three to five working days after the decision.
          </HnHelperText>
        </HnField>
      </HnSelectionGroup>
    </div>
  ),
}
