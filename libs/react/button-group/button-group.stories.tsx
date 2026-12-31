import type { Meta, StoryObj } from '@storybook/react-vite'
import { expect, fn, userEvent, within } from 'storybook/test'
import { HnButton } from '@hieno/react/button'
import { HnButtonGroup } from '@hieno/react/button-group'

const meta: Meta<typeof HnButtonGroup> = {
  title: 'Components/Button Group',
  component: HnButtonGroup,
  // button-group.mdx is the documentation page.
  tags: ['!autodocs'],
  argTypes: {
    orientation: {
      control: 'inline-radio',
      options: ['horizontal', 'vertical'],
    },
  },
}

export default meta

type Story = StoryObj<typeof HnButtonGroup>

/** Buttons with an edge share it. */
export const Default: Story = {
  args: { orientation: 'horizontal' },
  render: (args) => (
    <HnButtonGroup {...args} aria-label="Loan">
      <HnButton type="button" variant="secondary">
        Renew
      </HnButton>
      <HnButton type="button" variant="secondary">
        Return
      </HnButton>
      <HnButton type="button" variant="secondary">
        Report a problem
      </HnButton>
    </HnButtonGroup>
  ),
  play: async ({ canvasElement }) => {
    const group = within(canvasElement).getByRole('group', { name: 'Loan' })
    const buttons = within(group).getAllByRole('button')
    const [first, second] = buttons.map((button) =>
      button.getBoundingClientRect(),
    )
    // The edges are 2 pixels wide.
    await expect((first?.right ?? 0) - (second?.left ?? 0)).toBeCloseTo(2, 1)

    for (const button of buttons) {
      await userEvent.tab()
      await expect(button).toHaveFocus()
      await expect(button).toHaveStyle({ outlineStyle: 'solid', zIndex: '3' })
      const pressed = fn()
      button.addEventListener('click', pressed, { once: true })
      await userEvent.keyboard('{Enter}')
      await expect(pressed).toHaveBeenCalledTimes(1)
      button.addEventListener('click', pressed, { once: true })
      await userEvent.keyboard(' ')
      await expect(pressed).toHaveBeenCalledTimes(2)
    }
    buttons.at(-1)?.blur()
  },
}

export const Vertical: Story = {
  render: () => (
    <HnButtonGroup aria-label="Loan" orientation="vertical">
      <HnButton type="button" variant="secondary">
        Renew
      </HnButton>
      <HnButton type="button" variant="secondary">
        Return
      </HnButton>
      <HnButton type="button" variant="secondary">
        Report a problem
      </HnButton>
    </HnButtonGroup>
  ),
  play: async ({ canvasElement }) => {
    const [first, second] = within(canvasElement)
      .getAllByRole('button')
      .map((button) => button.getBoundingClientRect())
    await expect((first?.bottom ?? 0) - (second?.top ?? 0)).toBeCloseTo(2, 1)
    await expect(second?.width).toBe(first?.width)
  },
}

/** Buttons with a background have a thin line between them. */
export const Variants: Story = {
  render: () => (
    <div style={{ display: 'grid', gap: '1rem', justifyItems: 'start' }}>
      <HnButtonGroup aria-label="Primary">
        <HnButton type="button">Previous</HnButton>
        <HnButton type="button">Next</HnButton>
      </HnButtonGroup>
      <HnButtonGroup aria-label="Supplementary">
        <HnButton type="button" variant="supplementary">
          Previous
        </HnButton>
        <HnButton type="button" variant="supplementary">
          Next
        </HnButton>
      </HnButtonGroup>
      <HnButtonGroup aria-label="Small">
        <HnButton type="button" size="small" variant="secondary">
          Previous
        </HnButton>
        <HnButton type="button" size="small" variant="secondary">
          Next
        </HnButton>
      </HnButtonGroup>
    </div>
  ),
}

/** The edge of the enabled button is on top. */
export const Disabled: Story = {
  render: () => (
    <HnButtonGroup aria-label="Pages">
      <HnButton type="button" variant="secondary" disabled>
        Previous
      </HnButton>
      <HnButton type="button" variant="secondary">
        Next
      </HnButton>
    </HnButtonGroup>
  ),
}

export const Hover: Story = {
  globals: { pseudo: { hover: ['#middle'] } },
  render: () => (
    <HnButtonGroup aria-label="Loan">
      <HnButton type="button" variant="secondary">
        Renew
      </HnButton>
      <HnButton type="button" variant="secondary" id="middle">
        Return
      </HnButton>
      <HnButton type="button" variant="secondary">
        Report a problem
      </HnButton>
    </HnButtonGroup>
  ),
}

export const Active: Story = {
  globals: { pseudo: { active: ['#middle'], hover: ['#middle'] } },
  render: () => (
    <HnButtonGroup aria-label="Loan">
      <HnButton type="button" variant="secondary">
        Renew
      </HnButton>
      <HnButton type="button" variant="secondary" id="middle">
        Return
      </HnButton>
      <HnButton type="button" variant="secondary">
        Report a problem
      </HnButton>
    </HnButtonGroup>
  ),
}

export const Focus: Story = {
  globals: { pseudo: { focusVisible: ['#middle'] } },
  render: () => (
    <HnButtonGroup aria-label="Loan">
      <HnButton type="button" variant="secondary">
        Renew
      </HnButton>
      <HnButton type="button" variant="secondary" id="middle">
        Return
      </HnButton>
      <HnButton type="button" variant="secondary">
        Report a problem
      </HnButton>
    </HnButtonGroup>
  ),
}

/** Buttons that do not fit continue on the next row. */
export const LongTexts: Story = {
  render: () => (
    <div style={{ inlineSize: '18rem' }}>
      <HnButtonGroup aria-label="Loan">
        <HnButton type="button" variant="secondary">
          Renew
        </HnButton>
        <HnButton type="button" variant="secondary">
          Return
        </HnButton>
        <HnButton type="button" variant="secondary">
          Report a problem
        </HnButton>
      </HnButtonGroup>
    </div>
  ),
  play: async ({ canvasElement }) => {
    const box = canvasElement.querySelector('.hn-button-group')?.parentElement
    await expect(box?.scrollWidth).toBe(box?.clientWidth)
  },
}

export const RightToLeft: Story = {
  render: () => (
    <div dir="rtl" lang="ar">
      <HnButtonGroup aria-label="إعارة">
        <HnButton type="button" variant="secondary">
          تجديد
        </HnButton>
        <HnButton type="button" variant="secondary">
          إرجاع
        </HnButton>
      </HnButtonGroup>
    </div>
  ),
}
