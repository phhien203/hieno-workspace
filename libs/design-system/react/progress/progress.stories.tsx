import type { Meta, StoryObj } from '@storybook/react-vite'
import { expect, within } from 'storybook/test'
import { HnProgress } from '@hieno/react/progress'

const meta: Meta<typeof HnProgress> = {
  title: 'Components/Progress',
  component: HnProgress,
  // progress.mdx is the documentation page.
  tags: ['!autodocs'],
  argTypes: {
    max: { control: 'number' },
    value: { control: 'number' },
  },
}

export default meta

type Story = StoryObj<typeof HnProgress>

/** The `<label>` names the bar. Use the controls to try each prop. */
export const Default: Story = {
  args: { max: 100, value: 40 },
  render: (args) => (
    <div
      style={{
        display: 'grid',
        fontFamily: 'var(--hn-body-font-family)',
        gap: '0.5rem',
      }}
    >
      <label htmlFor="upload">Uploading 4 of 10 files</label>
      <HnProgress id="upload" {...args} />
    </div>
  ),
  play: async ({ canvasElement }) => {
    const bar = within(canvasElement).getByRole('progressbar', {
      name: 'Uploading 4 of 10 files',
    })
    await expect((bar as HTMLProgressElement).position).toBe(0.4)
    await expect(bar).toHaveStyle({ height: '12px' })
  },
}

export const Values: Story = {
  render: () => (
    <div style={{ display: 'grid', gap: '1rem' }}>
      <HnProgress aria-label="Not started" value={0} />
      <HnProgress aria-label="Half" value={50} />
      <HnProgress aria-label="Done" value={100} />
    </div>
  ),
}

/** Without a value, the bar moves. */
export const Unknown: Story = {
  render: () => <HnProgress aria-label="Waiting for the server" />,
  play: async ({ canvasElement }) => {
    const bar = within(canvasElement).getByRole('progressbar')
    await expect(bar).not.toHaveAttribute('value')
    await expect(bar).toHaveStyle({ animationName: 'hn-progress-move' })
  },
}

/** The bar grows from right to left. */
export const RightToLeft: Story = {
  render: () => (
    <div
      dir="rtl"
      lang="ar"
      style={{
        display: 'grid',
        fontFamily: 'var(--hn-body-font-family)',
        gap: '0.5rem',
      }}
    >
      <label htmlFor="upload-ar">جارٍ التحميل</label>
      <HnProgress id="upload-ar" value={40} />
    </div>
  ),
}
