import type { Meta, StoryObj } from '@storybook/react-vite'
import { CircleAlert, CircleCheck, Info, TriangleAlert } from 'lucide-react'
import { expect, within } from 'storybook/test'
import { HnStatusLabel } from '@hieno/react/status-label'

const meta: Meta<typeof HnStatusLabel> = {
  title: 'Components/Status Label',
  component: HnStatusLabel,
  // status-label.mdx is the documentation page.
  tags: ['!autodocs'],
  argTypes: {
    variant: {
      control: 'select',
      options: ['neutral', 'info', 'success', 'alert', 'error'],
    },
  },
}

export default meta

type Story = StoryObj<typeof HnStatusLabel>

/** Use the controls to try each variant. */
export const Default: Story = {
  args: { variant: 'neutral' },
  render: (args) => <HnStatusLabel {...args}>Draft</HnStatusLabel>,
  play: async ({ canvasElement }) => {
    const text = within(canvasElement).getByText('Draft')
    await expect(text.closest('.hn-status-label')).toHaveStyle({
      backgroundColor: 'rgb(230, 230, 230)',
      minHeight: '32px',
    })
  },
}

export const Variants: Story = {
  render: () => (
    <div style={{ display: 'flex', flexWrap: 'wrap', gap: '1rem' }}>
      <HnStatusLabel>Draft</HnStatusLabel>
      <HnStatusLabel variant="info">Received</HnStatusLabel>
      <HnStatusLabel variant="success">Approved</HnStatusLabel>
      <HnStatusLabel variant="alert">Needs an answer</HnStatusLabel>
      <HnStatusLabel variant="error">Rejected</HnStatusLabel>
    </div>
  ),
}

/** `iconStart` places a decorative icon before the text. */
export const Icons: Story = {
  render: () => (
    <div style={{ display: 'flex', flexWrap: 'wrap', gap: '1rem' }}>
      <HnStatusLabel iconStart={<Info />} variant="info">
        Received
      </HnStatusLabel>
      <HnStatusLabel iconStart={<CircleCheck />} variant="success">
        Approved
      </HnStatusLabel>
      <HnStatusLabel iconStart={<CircleAlert />} variant="alert">
        Needs an answer
      </HnStatusLabel>
      <HnStatusLabel iconStart={<TriangleAlert />} variant="error">
        Rejected
      </HnStatusLabel>
    </div>
  ),
}

export const LongTexts: Story = {
  render: () => (
    <div style={{ inlineSize: '10rem' }}>
      <HnStatusLabel variant="info">
        Waiting for the other authority
      </HnStatusLabel>
    </div>
  ),
}

export const RightToLeft: Story = {
  render: () => (
    <div dir="rtl" lang="ar">
      <HnStatusLabel iconStart={<CircleCheck />} variant="success">
        تمت الموافقة
      </HnStatusLabel>
    </div>
  ),
}
