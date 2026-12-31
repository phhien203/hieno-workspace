import type { Meta, StoryObj } from '@storybook/react-vite'
import { expect } from 'storybook/test'
import { HnColumns } from '@hieno/react/columns'

const meta: Meta<typeof HnColumns> = {
  title: 'Components/Columns',
  component: HnColumns,
  // columns.mdx is the documentation page.
  tags: ['!autodocs'],
  parameters: { controls: { disable: true } },
}

export default meta

type Story = StoryObj<typeof HnColumns>

/** Each child is a column. */
export const Default: Story = {
  render: () => (
    <HnColumns style={{ fontFamily: 'var(--hn-body-font-family)' }}>
      <div>
        <h2 style={{ marginBlockStart: 0 }}>Visit us</h2>
        <p>
          The library is open every day. You can also use the reading room
          without a card.
        </p>
      </div>
      <div>
        <h2 style={{ marginBlockStart: 0 }}>Online</h2>
        <p>
          Borrow books and films at home. You only need a card and a PIN code.
        </p>
      </div>
    </HnColumns>
  ),
  play: async ({ canvasElement }) => {
    const [first, second] = canvasElement.querySelectorAll('.hn-columns > div')
    const isWide = matchMedia('(min-width: 768px)').matches
    const a = first?.getBoundingClientRect()
    const b = second?.getBoundingClientRect()
    if (isWide) {
      await expect(b?.top).toBe(a?.top)
      await expect(b?.left).toBe((a?.right ?? 0) + 48)
    } else {
      await expect(b?.top).toBeGreaterThanOrEqual(a?.bottom ?? Infinity)
    }
  },
}

/** More than two children continue on the next row. */
export const List: Story = {
  render: () => (
    <HnColumns
      render={<ul />}
      style={{
        fontFamily: 'var(--hn-body-font-family)',
        listStyle: 'none',
        padding: 0,
      }}
    >
      <li>Books</li>
      <li>Films</li>
      <li>Music</li>
      <li>Tools</li>
    </HnColumns>
  ),
}

export const RightToLeft: Story = {
  render: () => (
    <div dir="rtl" lang="ar">
      <HnColumns style={{ fontFamily: 'var(--hn-body-font-family)' }}>
        <p>العمود الأول</p>
        <p>العمود الثاني</p>
      </HnColumns>
    </div>
  ),
}
