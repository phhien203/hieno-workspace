import {
  type Meta,
  type StoryObj,
  moduleMetadata,
} from '@storybook/angular-vite'
import { expect } from 'storybook/test'
import { HnColumns } from './columns'

const meta: Meta<HnColumns> = {
  title: 'Components/Columns',
  component: HnColumns,
  // columns.mdx is the documentation page.
  tags: ['!autodocs'],
  decorators: [moduleMetadata({ imports: [HnColumns] })],
  parameters: { controls: { disable: true } },
}

export default meta

type Story = StoryObj<HnColumns>

/** Each child is a column. */
export const Default: Story = {
  render: () => ({
    template: `<div hnColumns style="font-family: var(--hn-body-font-family)">
  <div>
    <h2 style="margin-block-start: 0">Visit us</h2>
    <p>The library is open every day. You can also use the reading room without a card.</p>
  </div>
  <div>
    <h2 style="margin-block-start: 0">Online</h2>
    <p>Borrow books and films at home. You only need a card and a PIN code.</p>
  </div>
</div>`,
  }),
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
  render: () => ({
    template: `<ul hnColumns style="font-family: var(--hn-body-font-family); list-style: none; padding: 0">
  <li>Books</li>
  <li>Films</li>
  <li>Music</li>
  <li>Tools</li>
</ul>`,
  }),
}

export const RightToLeft: Story = {
  render: () => ({
    template: `<div dir="rtl" lang="ar">
  <div hnColumns style="font-family: var(--hn-body-font-family)">
    <p>العمود الأول</p>
    <p>العمود الثاني</p>
  </div>
</div>`,
  }),
}
