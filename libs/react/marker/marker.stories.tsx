import type { Meta, StoryObj } from '@storybook/react-vite'
import { UserPlus } from 'lucide-react'
import { expect } from 'storybook/test'
import { HnMarker } from '@hieno/react/marker'

const meta: Meta<typeof HnMarker> = {
  title: 'Components/Marker',
  component: HnMarker,
  // marker.mdx is the documentation page.
  tags: ['!autodocs'],
  argTypes: { icon: { control: false } },
}

export default meta

type Story = StoryObj<typeof HnMarker>

/** Use the control to add the lines. */
export const Default: Story = {
  args: { line: false },
  render: (args) => <HnMarker {...args}>Ada closed the conversation</HnMarker>,
}

/** Lines separate the parts of a conversation, such as days. */
export const Line: Story = {
  render: () => (
    <HnMarker render={<h2 />} line>
      Monday 4 May
    </HnMarker>
  ),
  play: async ({ canvasElement }) => {
    const marker = canvasElement.querySelector('.hn-marker') as HTMLElement
    const text = marker.querySelector('.hn-marker-text') as HTMLElement
    const box = marker.getBoundingClientRect()
    const middle = text.getBoundingClientRect()
    await expect(
      Math.abs(middle.left - box.left - (box.right - middle.right)),
    ).toBeLessThan(1)
  },
}

export const Icon: Story = {
  render: () => <HnMarker icon={<UserPlus />}>Ada joined</HnMarker>,
}

export const LongTexts: Story = {
  render: () => (
    <div style={{ inlineSize: '12rem' }}>
      <HnMarker line>
        Ada moved the conversation to Lebensmittelversicherungsgesellschaft
      </HnMarker>
    </div>
  ),
  play: async ({ canvasElement }) => {
    const marker = canvasElement.querySelector('.hn-marker')
    await expect(marker?.scrollWidth).toBe(marker?.clientWidth)
  },
}

export const RightToLeft: Story = {
  render: () => (
    <div dir="rtl" lang="ar">
      <HnMarker line icon={<UserPlus />}>
        انضمت ليلى
      </HnMarker>
    </div>
  ),
}
