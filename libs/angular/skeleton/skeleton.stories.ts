import {
  type Meta,
  type StoryObj,
  moduleMetadata,
} from '@storybook/angular-vite'
import { expect } from 'storybook/test'
import { HnCard } from '@hieno/angular/card'
import { HnSkeleton } from './skeleton'

const meta: Meta<HnSkeleton> = {
  title: 'Components/Skeleton',
  component: HnSkeleton,
  // skeleton.mdx is the documentation page.
  tags: ['!autodocs'],
  decorators: [moduleMetadata({ imports: [HnCard, HnSkeleton] })],
  argTypes: {
    shape: {
      control: 'inline-radio',
      options: ['text', 'rectangle', 'circle'],
    },
  },
}

export default meta

type Story = StoryObj<HnSkeleton>

/** Use the controls to try each shape. */
export const Default: Story = {
  args: { shape: 'text' },
  render: (args) => ({
    props: args,
    template: `<hn-skeleton [shape]="shape" />`,
  }),
  play: async ({ canvasElement }) => {
    await expect(canvasElement.querySelector('hn-skeleton')).toHaveAttribute(
      'aria-hidden',
      'true',
    )
  },
}

export const Shapes: Story = {
  render: () => ({
    template: `<div style="display: grid; gap: 1rem">
  <hn-skeleton shape="circle" />
  <hn-skeleton shape="rectangle" />
  <hn-skeleton shape="text" />
</div>`,
  }),
  play: async ({ canvasElement }) => {
    const circle = canvasElement.querySelector('[data-shape=circle]')
    await expect(circle).toHaveStyle({ height: '48px', width: '48px' })
  },
}

/** A line of a skeleton is as high as a line of text, so nothing jumps. */
export const InCard: Story = {
  render: () => ({
    template: `<div style="display: grid; gap: 1rem; grid-template-columns: repeat(2, 1fr)">
  <div hnCard border aria-busy="true">
    <hn-skeleton style="inline-size: 60%" />
    <div><hn-skeleton /><hn-skeleton style="inline-size: 80%" /></div>
  </div>
  <div hnCard border>
    <strong>Library card</strong>
    <div>Borrow books and films<br>with one card.</div>
  </div>
</div>`,
  }),
  play: async ({ canvasElement }) => {
    const [loading, loaded] = canvasElement.querySelectorAll('.hn-card')
    const lines = loading?.querySelector('div')?.getBoundingClientRect()
    const text = loaded?.querySelector('div')?.getBoundingClientRect()
    await expect(lines?.height).toBeCloseTo(text?.height ?? 0, 0)
  },
}

/** A line fills the space next to a circle. */
export const InRow: Story = {
  render: () => ({
    template: `<div style="align-items: center; display: flex; gap: 1rem">
  <hn-skeleton shape="circle" />
  <hn-skeleton />
</div>`,
  }),
  play: async ({ canvasElement }) => {
    const row = canvasElement.querySelector('div')?.getBoundingClientRect()
    const [circle, line] = canvasElement.querySelectorAll('hn-skeleton')
    await expect(circle).toHaveStyle({ width: '48px' })
    await expect(line?.getBoundingClientRect().right).toBeCloseTo(
      row?.right ?? 0,
      0,
    )
  },
}

export const RightToLeft: Story = {
  render: () => ({
    template: `<div dir="rtl" lang="ar">
  <div style="align-items: center; display: flex; gap: 1rem">
    <hn-skeleton shape="circle" />
    <hn-skeleton style="inline-size: 50%" />
  </div>
</div>`,
  }),
}
