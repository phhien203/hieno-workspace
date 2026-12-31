import type { Meta, StoryObj } from '@storybook/react-vite'
import { expect, within } from 'storybook/test'
import { HnSeparator } from '@hieno/react/separator'

const meta: Meta<typeof HnSeparator> = {
  title: 'Components/Separator',
  component: HnSeparator,
  // separator.mdx is the documentation page.
  tags: ['!autodocs'],
  parameters: { controls: { disable: true } },
}

export default meta

type Story = StoryObj<typeof HnSeparator>

/** A line between parts of the page. Screen readers skip it. */
export const Default: Story = {
  render: () => (
    <div
      style={{
        display: 'grid',
        fontFamily: 'var(--hn-body-font-family)',
        gap: '1rem',
      }}
    >
      <span>Opening hours</span>
      <HnSeparator />
      <span>Contact</span>
    </div>
  ),
  play: async ({ canvasElement }) => {
    await expect(within(canvasElement).queryByRole('separator')).toBeNull()
    const line = canvasElement.querySelector('hr')
    await expect(line?.getBoundingClientRect().height).toBe(1)
  },
}

/** In a row, the line is as high as the row. */
export const Vertical: Story = {
  render: () => (
    <div
      style={{
        display: 'flex',
        fontFamily: 'var(--hn-body-font-family)',
        gap: '1rem',
      }}
    >
      <span>Finnish</span>
      <HnSeparator render={<span />} orientation="vertical" />
      <span>Swedish</span>
      <HnSeparator render={<span />} orientation="vertical" />
      <span>English</span>
    </div>
  ),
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
  render: () => (
    <div
      style={{
        display: 'grid',
        fontFamily: 'var(--hn-body-font-family)',
        gap: '1rem',
      }}
    >
      <span>She closed the door behind her.</span>
      <HnSeparator decorative={false} />
      <span>The next morning, the snow had melted.</span>
    </div>
  ),
  play: async ({ canvasElement }) => {
    await expect(within(canvasElement).getByRole('separator')).toBeVisible()
  },
}

export const RightToLeft: Story = {
  render: () => (
    <div dir="rtl" lang="ar">
      <div
        style={{
          display: 'flex',
          fontFamily: 'var(--hn-body-font-family)',
          gap: '1rem',
        }}
      >
        <span>العربية</span>
        <HnSeparator render={<span />} orientation="vertical" />
        <span>الفنلندية</span>
      </div>
    </div>
  ),
}
