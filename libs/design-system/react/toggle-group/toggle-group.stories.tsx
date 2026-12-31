import type { Meta, StoryObj } from '@storybook/react-vite'
import { expect, userEvent, within } from 'storybook/test'
import { HnToggleGroup, HnToggleGroupItem } from '@hieno/react/toggle-group'

const meta: Meta<typeof HnToggleGroup> = {
  title: 'Components/Toggle Group',
  component: HnToggleGroup,
  subcomponents: { HnToggleGroupItem },
  // toggle-group.mdx is the documentation page.
  tags: ['!autodocs'],
  parameters: { controls: { disable: true } },
}

export default meta

type Story = StoryObj<typeof HnToggleGroup>

/** At most one toggle is pressed. */
export const Default: Story = {
  render: () => (
    <HnToggleGroup required aria-label="Calendar view" defaultValue={['month']}>
      <HnToggleGroupItem value="day">Day</HnToggleGroupItem>
      <HnToggleGroupItem value="week">Week</HnToggleGroupItem>
      <HnToggleGroupItem value="month">Month</HnToggleGroupItem>
    </HnToggleGroup>
  ),
  play: async ({ canvasElement }) => {
    const group = within(
      within(canvasElement).getByRole('group', { name: 'Calendar view' }),
    )
    const day = group.getByRole('button', { name: 'Day' })
    const month = group.getByRole('button', { name: 'Month' })
    await expect(month).toHaveAttribute('aria-pressed', 'true')

    await userEvent.tab()
    await expect(day).toHaveFocus()
    await expect(day).toHaveStyle({ outlineStyle: 'solid' })
    await userEvent.keyboard(' ')
    await expect(day).toHaveAttribute('aria-pressed', 'true')
    await expect(month).toHaveAttribute('aria-pressed', 'false')

    // One choice is required.
    await userEvent.keyboard(' ')
    await expect(day).toHaveAttribute('aria-pressed', 'true')
    await userEvent.tab()
    await userEvent.tab()
    await expect(month).toHaveFocus()
    await userEvent.keyboard('{Enter}')
    await expect(month).toHaveAttribute('aria-pressed', 'true')
    month.blur()
  },
}

/** With `multiple`, people can press several. */
export const Multiple: Story = {
  render: () => (
    <HnToggleGroup
      multiple
      aria-label="Text style"
      defaultValue={['bold', 'italic']}
    >
      <HnToggleGroupItem value="bold">Bold</HnToggleGroupItem>
      <HnToggleGroupItem value="italic">Italic</HnToggleGroupItem>
      <HnToggleGroupItem value="underline">Underline</HnToggleGroupItem>
    </HnToggleGroup>
  ),
  play: async ({ canvasElement }) => {
    const toggles = within(canvasElement).getAllByRole('button')
    await expect(toggles.map((toggle) => toggle.ariaPressed)).toEqual([
      'true',
      'true',
      'false',
    ])
  },
}

export const Disabled: Story = {
  render: () => (
    <HnToggleGroup disabled aria-label="Calendar view" defaultValue={['day']}>
      <HnToggleGroupItem value="day">Day</HnToggleGroupItem>
      <HnToggleGroupItem value="week">Week</HnToggleGroupItem>
    </HnToggleGroup>
  ),
  play: async ({ canvasElement }) => {
    for (const toggle of within(canvasElement).getAllByRole('button')) {
      await expect(toggle).toBeDisabled()
    }
  },
}

/** The toggles go to the next line. */
export const LongTexts: Story = {
  render: () => (
    <div style={{ inlineSize: '16rem' }}>
      <HnToggleGroup aria-label="What you see" defaultValue={['near']}>
        <HnToggleGroupItem value="near">Libraries near you</HnToggleGroupItem>
        <HnToggleGroupItem value="open">
          Libraries that are open now
        </HnToggleGroupItem>
      </HnToggleGroup>
    </div>
  ),
}

export const RightToLeft: Story = {
  render: () => (
    <div dir="rtl" lang="ar">
      <HnToggleGroup aria-label="عرض التقويم" defaultValue={['day']}>
        <HnToggleGroupItem value="day">يوم</HnToggleGroupItem>
        <HnToggleGroupItem value="week">أسبوع</HnToggleGroupItem>
      </HnToggleGroup>
    </div>
  ),
}
