import {
  type Meta,
  type StoryObj,
  moduleMetadata,
} from '@storybook/angular-vite'
import { expect, within } from 'storybook/test'
import { HnSeparator } from './separator'

const meta: Meta<HnSeparator> = {
  title: 'Components/Separator',
  component: HnSeparator,
  // separator.mdx is the documentation page.
  tags: ['!autodocs'],
  decorators: [moduleMetadata({ imports: [HnSeparator] })],
  parameters: { controls: { disable: true } },
}

export default meta

type Story = StoryObj<HnSeparator>

/** A line between parts of the page. Screen readers skip it. */
export const Default: Story = {
  render: () => ({
    template: `<div style="display: grid; font-family: var(--hn-body-font-family); gap: 1rem">
  <span>Opening hours</span>
  <hr hnSeparator>
  <span>Contact</span>
</div>`,
  }),
  play: async ({ canvasElement }) => {
    await expect(within(canvasElement).queryByRole('separator')).toBeNull()
    const line = canvasElement.querySelector('hr')
    await expect(line?.getBoundingClientRect().height).toBe(1)
  },
}

/** In a row, the line is as high as the row. */
export const Vertical: Story = {
  render: () => ({
    template: `<div style="display: flex; font-family: var(--hn-body-font-family); gap: 1rem">
  <span>Finnish</span>
  <span hnSeparator orientation="vertical"></span>
  <span>Swedish</span>
  <span hnSeparator orientation="vertical"></span>
  <span>English</span>
</div>`,
  }),
  play: async ({ canvasElement }) => {
    const line = canvasElement.querySelector('.hn-separator')
    const box = line?.getBoundingClientRect()
    await expect(box?.width).toBe(1)
    await expect(box?.height).toBe(
      line?.parentElement?.getBoundingClientRect().height,
    )
  },
}

/** With `decorative` off, screen readers say that another subject starts. */
export const Meaningful: Story = {
  render: () => ({
    template: `<div style="display: grid; font-family: var(--hn-body-font-family); gap: 1rem">
  <span>She closed the door behind her.</span>
  <hr hnSeparator [decorative]="false">
  <span>The next morning, the snow had melted.</span>
</div>`,
  }),
  play: async ({ canvasElement }) => {
    await expect(within(canvasElement).getByRole('separator')).toBeVisible()
  },
}

export const RightToLeft: Story = {
  render: () => ({
    template: `<div dir="rtl" lang="ar">
  <div style="display: flex; font-family: var(--hn-body-font-family); gap: 1rem">
    <span>العربية</span>
    <span hnSeparator orientation="vertical"></span>
    <span>الفنلندية</span>
  </div>
</div>`,
  }),
}
