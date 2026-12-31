import type { Meta, StoryObj } from '@storybook/react-vite'
import { expect, userEvent, within } from 'storybook/test'
import { Star } from 'lucide-react'
import { HnToggle } from '@hieno/react/toggle'

const meta: Meta<typeof HnToggle> = {
  title: 'Components/Toggle',
  component: HnToggle,
  // toggle.mdx is the documentation page.
  tags: ['!autodocs'],
  parameters: { controls: { include: ['pressed', 'disabled'] } },
  args: { pressed: false, disabled: false },
}

export default meta

type Story = StoryObj<typeof HnToggle>

/** `Enter` and `Space` press and release it. */
export const Default: Story = {
  // The control changes how the toggle starts.
  render: ({ pressed, disabled }) => (
    <HnToggle
      key={String(pressed)}
      defaultPressed={pressed}
      disabled={disabled}
    >
      Bold
    </HnToggle>
  ),
  play: async ({ canvasElement }) => {
    const toggle = within(canvasElement).getByRole('button', { name: 'Bold' })
    await expect(toggle).toHaveAttribute('aria-pressed', 'false')
    await userEvent.tab()
    await expect(toggle).toHaveFocus()
    await expect(toggle).toHaveStyle({ outlineStyle: 'solid' })
    await userEvent.keyboard('{Enter}')
    await expect(toggle).toHaveAttribute('aria-pressed', 'true')
    await userEvent.keyboard(' ')
    await expect(toggle).toHaveAttribute('aria-pressed', 'false')
    toggle.blur()
  },
}

export const Pressed: Story = {
  render: () => <HnToggle defaultPressed>Bold</HnToggle>,
}

/** Without a visible text, the toggle needs an `aria-label`. */
export const Icons: Story = {
  render: () => (
    <div style={{ display: 'flex', gap: '0.5rem' }}>
      <HnToggle iconStart={<Star />}>Favourite</HnToggle>
      <HnToggle aria-label="Favourite" defaultPressed iconStart={<Star />} />
    </div>
  ),
  play: async ({ canvasElement }) => {
    const toggles = within(canvasElement).getAllByRole('button', {
      name: 'Favourite',
    })
    await expect(toggles).toHaveLength(2)
    const box = toggles[1]?.getBoundingClientRect()
    await expect(box?.width).toBeGreaterThanOrEqual(44)
    await expect(box?.height).toBeGreaterThanOrEqual(44)
  },
}

export const Disabled: Story = {
  render: () => (
    <div style={{ display: 'flex', gap: '0.5rem' }}>
      <HnToggle disabled>Bold</HnToggle>
      <HnToggle disabled defaultPressed>
        Italic
      </HnToggle>
    </div>
  ),
  play: async ({ canvasElement }) => {
    const [toggle] = within(canvasElement).getAllByRole('button')
    await expect(toggle).toBeDisabled()
    await userEvent.tab()
    await expect(toggle).not.toHaveFocus()
  },
}

export const Hover: Story = {
  globals: { pseudo: { hover: true } },
  render: () => (
    <div style={{ display: 'flex', gap: '0.5rem' }}>
      <HnToggle>Bold</HnToggle>
      <HnToggle defaultPressed>Italic</HnToggle>
    </div>
  ),
}

export const Focus: Story = {
  globals: { pseudo: { focusVisible: true } },
  render: () => (
    <div style={{ display: 'flex', gap: '1rem', padding: '0.5rem' }}>
      <HnToggle>Bold</HnToggle>
      <HnToggle defaultPressed>Italic</HnToggle>
    </div>
  ),
}

export const LongTexts: Story = {
  render: () => (
    <div style={{ inlineSize: '12rem' }}>
      <HnToggle iconStart={<Star />}>
        Follow the Donaudampfschifffahrtsgesellschaft
      </HnToggle>
    </div>
  ),
}

export const RightToLeft: Story = {
  render: () => (
    <div dir="rtl" lang="ar">
      <HnToggle defaultPressed iconStart={<Star />}>
        المفضلة
      </HnToggle>
    </div>
  ),
}
