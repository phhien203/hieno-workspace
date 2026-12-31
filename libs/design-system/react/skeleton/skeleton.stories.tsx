import type { Meta, StoryObj } from '@storybook/react-vite'
import { expect } from 'storybook/test'
import { HnCard } from '@hieno/react/card'
import { HnSkeleton } from '@hieno/react/skeleton'

const meta: Meta<typeof HnSkeleton> = {
  title: 'Components/Skeleton',
  component: HnSkeleton,
  // skeleton.mdx is the documentation page.
  tags: ['!autodocs'],
  argTypes: {
    shape: {
      control: 'inline-radio',
      options: ['text', 'rectangle', 'circle'],
    },
  },
}

export default meta

type Story = StoryObj<typeof HnSkeleton>

/** Use the controls to try each shape. */
export const Default: Story = {
  args: { shape: 'text' },
  render: (args) => <HnSkeleton {...args} />,
  play: async ({ canvasElement }) => {
    await expect(canvasElement.querySelector('.hn-skeleton')).toHaveAttribute(
      'aria-hidden',
      'true',
    )
  },
}

export const Shapes: Story = {
  render: () => (
    <div style={{ display: 'grid', gap: '1rem' }}>
      <HnSkeleton shape="circle" />
      <HnSkeleton shape="rectangle" />
      <HnSkeleton shape="text" />
    </div>
  ),
  play: async ({ canvasElement }) => {
    const circle = canvasElement.querySelector('[data-shape=circle]')
    await expect(circle).toHaveStyle({ height: '48px', width: '48px' })
  },
}

/** A line of a skeleton is as high as a line of text, so nothing jumps. */
export const InCard: Story = {
  render: () => (
    <div
      style={{
        display: 'grid',
        gap: '1rem',
        gridTemplateColumns: 'repeat(2, 1fr)',
      }}
    >
      <HnCard border aria-busy="true">
        <HnSkeleton style={{ inlineSize: '60%' }} />
        <div>
          <HnSkeleton />
          <HnSkeleton style={{ inlineSize: '80%' }} />
        </div>
      </HnCard>
      <HnCard border>
        <strong>Library card</strong>
        <div>
          Borrow books and films
          <br />
          with one card.
        </div>
      </HnCard>
    </div>
  ),
  play: async ({ canvasElement }) => {
    const [loading, loaded] = canvasElement.querySelectorAll('.hn-card')
    const lines = loading?.querySelector('div')?.getBoundingClientRect()
    const text = loaded?.querySelector('div')?.getBoundingClientRect()
    await expect(lines?.height).toBeCloseTo(text?.height ?? 0, 0)
  },
}

/** A line fills the space next to a circle. */
export const InRow: Story = {
  render: () => (
    <div style={{ alignItems: 'center', display: 'flex', gap: '1rem' }}>
      <HnSkeleton shape="circle" />
      <HnSkeleton />
    </div>
  ),
  play: async ({ canvasElement }) => {
    const row = canvasElement.querySelector('div')?.getBoundingClientRect()
    const [circle, line] = canvasElement.querySelectorAll('.hn-skeleton')
    await expect(circle).toHaveStyle({ width: '48px' })
    await expect(line?.getBoundingClientRect().right).toBeCloseTo(
      row?.right ?? 0,
      0,
    )
  },
}

export const RightToLeft: Story = {
  render: () => (
    <div dir="rtl" lang="ar">
      <div style={{ alignItems: 'center', display: 'flex', gap: '1rem' }}>
        <HnSkeleton shape="circle" />
        <HnSkeleton style={{ inlineSize: '50%' }} />
      </div>
    </div>
  ),
}
