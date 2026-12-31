import type { Meta, StoryObj } from '@storybook/react-vite'
import { expect, within } from 'storybook/test'
import { HnKbd } from '@hieno/react/kbd'

const meta: Meta<typeof HnKbd> = {
  title: 'Components/Kbd',
  component: HnKbd,
  // kbd.mdx is the documentation page.
  tags: ['!autodocs'],
  parameters: { controls: { disable: true } },
}

export default meta

type Story = StoryObj<typeof HnKbd>

export const Default: Story = {
  render: () => (
    <p style={{ fontFamily: 'var(--hn-body-font-family)' }}>
      Press <HnKbd>Esc</HnKbd> to close the menu.
    </p>
  ),
  play: async ({ canvasElement }) => {
    const key = within(canvasElement).getByText('Esc')
    await expect(key.tagName).toBe('KBD')
    await expect(key).toHaveStyle({ minHeight: '24px' })
  },
}

/** Put the keys that people press together in one `<kbd>`. */
export const Combination: Story = {
  render: () => (
    <p style={{ fontFamily: 'var(--hn-body-font-family)' }}>
      Press{' '}
      <kbd style={{ font: 'inherit' }}>
        <HnKbd>Ctrl</HnKbd> + <HnKbd>K</HnKbd>
      </kbd>{' '}
      to search.
    </p>
  ),
  play: async ({ canvasElement }) => {
    await expect(canvasElement.querySelector('kbd')).toHaveTextContent(
      'Ctrl + K',
    )
  },
}

/** Each key has a name that people can read aloud. */
export const Names: Story = {
  render: () => (
    <p
      style={{
        display: 'flex',
        flexWrap: 'wrap',
        fontFamily: 'var(--hn-body-font-family)',
        gap: '0.5rem',
      }}
    >
      <HnKbd>Enter</HnKbd>
      <HnKbd>Space</HnKbd>
      <HnKbd>Page down</HnKbd>
      <HnKbd>A</HnKbd>
      <HnKbd>/</HnKbd>
    </p>
  ),
}

export const RightToLeft: Story = {
  render: () => (
    <div dir="rtl" lang="ar">
      <p style={{ fontFamily: 'var(--hn-body-font-family)' }}>
        اضغط على <HnKbd>Esc</HnKbd> لإغلاق القائمة.
      </p>
    </div>
  ),
}
