import { NgIcon, provideIcons } from '@ng-icons/core'
import { lucideUserPlus } from '@ng-icons/lucide'
import {
  type Meta,
  type StoryObj,
  moduleMetadata,
} from '@storybook/angular-vite'
import { expect } from 'storybook/test'
import { HnMarker, HnMarkerIcon } from './marker'

const meta: Meta<HnMarker> = {
  title: 'Components/Marker',
  component: HnMarker,
  subcomponents: { HnMarkerIcon },
  // marker.mdx is the documentation page.
  tags: ['!autodocs'],
  decorators: [
    moduleMetadata({
      imports: [HnMarker, HnMarkerIcon, NgIcon],
      providers: [provideIcons({ lucideUserPlus })],
    }),
  ],
}

export default meta

type Story = StoryObj<HnMarker>

/** Use the control to add the lines. */
export const Default: Story = {
  args: { line: false },
  render: (args) => ({
    props: args,
    template: `<p hnMarker [line]="line">Ada closed the conversation</p>`,
  }),
}

/** Lines separate the parts of a conversation, such as days. */
export const Line: Story = {
  render: () => ({
    template: `<h2 hnMarker line>Monday 4 May</h2>`,
  }),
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
  render: () => ({
    template: `<p hnMarker><ng-icon hnMarkerIcon name="lucideUserPlus" /> Ada joined</p>`,
  }),
}

export const LongTexts: Story = {
  render: () => ({
    template: `<div style="inline-size: 12rem">
  <p hnMarker line>Ada moved the conversation to Lebensmittelversicherungsgesellschaft</p>
</div>`,
  }),
  play: async ({ canvasElement }) => {
    const marker = canvasElement.querySelector('.hn-marker')
    await expect(marker?.scrollWidth).toBe(marker?.clientWidth)
  },
}

export const RightToLeft: Story = {
  render: () => ({
    template: `<div dir="rtl" lang="ar">
  <p hnMarker line><ng-icon hnMarkerIcon name="lucideUserPlus" /> انضمت ليلى</p>
</div>`,
  }),
}
