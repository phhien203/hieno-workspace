import type { Meta, StoryObj } from '@storybook/react-vite'
import { expect, userEvent, waitFor, within } from 'storybook/test'
import {
  HnResizable,
  HnResizableEnd,
  HnResizableHandle,
  HnResizableStart,
} from '@hieno/react/resizable'

const meta: Meta<typeof HnResizable> = {
  title: 'Components/Resizable',
  component: HnResizable,
  subcomponents: { HnResizableStart, HnResizableHandle, HnResizableEnd },
  // resizable.mdx is the documentation page.
  tags: ['!autodocs'],
  parameters: { controls: { disable: true } },
}

export default meta

type Story = StoryObj<typeof HnResizable>

/** People drag the handle, press it, or move it with the arrow keys. */
export const Default: Story = {
  render: () => (
    <HnResizable
      defaultSize={40}
      min={20}
      max={70}
      style={{ blockSize: '12rem', fontFamily: 'var(--hn-body-font-family)' }}
    >
      <HnResizableStart>Messages</HnResizableStart>
      <HnResizableHandle label="Width of the list" />
      <HnResizableEnd>
        Your book is waiting for you at the library.
      </HnResizableEnd>
    </HnResizable>
  ),
  play: async ({ canvasElement }) => {
    const handle = within(canvasElement).getByRole('separator', {
      name: 'Width of the list',
    })
    await userEvent.tab()
    await expect(handle).toHaveFocus()
    await expect(handle).toHaveStyle({ outlineStyle: 'solid' })
    await userEvent.keyboard('{ArrowRight}')
    await expect(handle).toHaveAttribute('aria-valuenow', '45')
    await userEvent.keyboard('{ArrowLeft}')
    await expect(handle).toHaveAttribute('aria-valuenow', '40')
    await userEvent.keyboard('{End}')
    await expect(handle).toHaveAttribute('aria-valuenow', '70')
    await userEvent.keyboard('{Home}')
    await expect(handle).toHaveAttribute('aria-valuenow', '20')
    const panel = document.getElementById(
      handle.getAttribute('aria-controls') ?? '',
    )
    const share =
      (panel?.getBoundingClientRect().width ?? 0) /
      (handle.parentElement?.getBoundingClientRect().width ?? 1)
    await expect(share).toBeGreaterThan(0.17)
    await expect(share).toBeLessThan(0.21)
    handle.blur()
  },
}

/** Give a vertical one a height. */
export const Vertical: Story = {
  render: () => (
    <HnResizable
      orientation="vertical"
      style={{ blockSize: '20rem', fontFamily: 'var(--hn-body-font-family)' }}
    >
      <HnResizableStart>Map</HnResizableStart>
      <HnResizableHandle label="Height of the map" />
      <HnResizableEnd>Libraries</HnResizableEnd>
    </HnResizable>
  ),
  play: async ({ canvasElement }) => {
    const handle = within(canvasElement).getByRole('separator')
    await expect(handle).toHaveAttribute('aria-orientation', 'horizontal')
    await userEvent.tab()
    await userEvent.keyboard('{ArrowDown}')
    await expect(handle).toHaveAttribute('aria-valuenow', '55')
    await userEvent.keyboard('{ArrowUp}')
    await expect(handle).toHaveAttribute('aria-valuenow', '50')
    handle.blur()
  },
}

const messages: Story['render'] = () => (
  <HnResizable
    style={{ blockSize: '8rem', fontFamily: 'var(--hn-body-font-family)' }}
  >
    <HnResizableStart>Messages</HnResizableStart>
    <HnResizableHandle label="Width of the list" />
    <HnResizableEnd>Your book is waiting.</HnResizableEnd>
  </HnResizable>
)

export const Hover: Story = {
  globals: { pseudo: { hover: true } },
  render: messages,
}

export const Focus: Story = {
  globals: { pseudo: { focusVisible: true } },
  render: messages,
}

/** A panel scrolls when its content does not fit. */
export const LongTexts: Story = {
  render: () => (
    <HnResizable
      defaultSize={30}
      style={{
        blockSize: '5rem',
        fontFamily: 'var(--hn-body-font-family)',
        inlineSize: '20rem',
      }}
    >
      <HnResizableStart>Donaudampfschifffahrtsgesellschaft</HnResizableStart>
      <HnResizableHandle label="Width of the list" />
      <HnResizableEnd>
        You are responsible for everything that you borrow with your card. Tell
        the library at once when you lose the card. We then send you a new one.
      </HnResizableEnd>
    </HnResizable>
  ),
  play: async ({ canvasElement }) => {
    const root = canvasElement.querySelector('.hn-resizable') as HTMLElement
    await expect(root.scrollWidth).toBe(root.clientWidth)
    await waitFor(() =>
      expect(
        root.querySelector('[tabindex="0"].hn-resizable-panel'),
      ).toBeTruthy(),
    )
  },
}

/** The first panel is on the right, and the left arrow makes it larger. */
export const RightToLeft: Story = {
  render: () => (
    <div dir="rtl" lang="ar">
      <HnResizable
        defaultSize={30}
        style={{ blockSize: '8rem', fontFamily: 'var(--hn-body-font-family)' }}
      >
        <HnResizableStart>الرسائل</HnResizableStart>
        <HnResizableHandle label="عرض القائمة" />
        <HnResizableEnd>كتابك في انتظارك.</HnResizableEnd>
      </HnResizable>
    </div>
  ),
  play: async ({ canvasElement }) => {
    const handle = within(canvasElement).getByRole('separator')
    await userEvent.tab()
    await userEvent.keyboard('{ArrowLeft}')
    await expect(handle).toHaveAttribute('aria-valuenow', '35')
    await userEvent.keyboard('{ArrowRight}')
    handle.blur()
  },
}
