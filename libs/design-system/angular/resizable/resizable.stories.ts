import {
  type Meta,
  type StoryObj,
  moduleMetadata,
} from '@storybook/angular-vite'
import { expect, userEvent, waitFor, within } from 'storybook/test'
import { HnResizable, HnResizableEnd, HnResizableStart } from './resizable'

const meta: Meta<HnResizable> = {
  title: 'Components/Resizable',
  component: HnResizable,
  subcomponents: { HnResizableStart, HnResizableEnd },
  // resizable.mdx is the documentation page.
  tags: ['!autodocs'],
  decorators: [
    moduleMetadata({
      imports: [HnResizable, HnResizableEnd, HnResizableStart],
    }),
  ],
  parameters: { controls: { disable: true } },
}

export default meta

type Story = StoryObj<HnResizable>

/** People drag the handle, press it, or move it with the arrow keys. */
export const Default: Story = {
  render: () => ({
    props: { size: 40 },
    template: `<hn-resizable label="Width of the list" min="20" max="70" style="block-size: 12rem; font-family: var(--hn-body-font-family)" [(size)]="size">
  <div hnResizableStart>Messages</div>
  <div hnResizableEnd>Your book is waiting for you at the library.</div>
</hn-resizable>`,
  }),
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
  render: () => ({
    template: `<hn-resizable label="Height of the map" orientation="vertical" style="block-size: 20rem; font-family: var(--hn-body-font-family)">
  <div hnResizableStart>Map</div>
  <div hnResizableEnd>Libraries</div>
</hn-resizable>`,
  }),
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

export const Hover: Story = {
  globals: { pseudo: { hover: true } },
  render: () => ({
    template: `<hn-resizable label="Width of the list" style="block-size: 8rem; font-family: var(--hn-body-font-family)">
  <div hnResizableStart>Messages</div><div hnResizableEnd>Your book is waiting.</div>
</hn-resizable>`,
  }),
}

export const Focus: Story = {
  globals: { pseudo: { focusVisible: true } },
  render: () => ({
    template: `<hn-resizable label="Width of the list" style="block-size: 8rem; font-family: var(--hn-body-font-family)">
  <div hnResizableStart>Messages</div><div hnResizableEnd>Your book is waiting.</div>
</hn-resizable>`,
  }),
}

/** A panel scrolls when its content does not fit. */
export const LongTexts: Story = {
  render: () => ({
    template: `<hn-resizable label="Width of the list" [size]="30" style="block-size: 5rem; font-family: var(--hn-body-font-family); inline-size: 20rem">
  <div hnResizableStart>Donaudampfschifffahrtsgesellschaft</div>
  <div hnResizableEnd>You are responsible for everything that you borrow with your card. Tell the library at once when you lose the card. We then send you a new one.</div>
</hn-resizable>`,
  }),
  play: async ({ canvasElement }) => {
    const root = canvasElement.querySelector('hn-resizable') as HTMLElement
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
  render: () => ({
    template: `<div dir="rtl" lang="ar">
  <hn-resizable label="عرض القائمة" [size]="30" style="block-size: 8rem; font-family: var(--hn-body-font-family)">
    <div hnResizableStart>الرسائل</div>
    <div hnResizableEnd>كتابك في انتظارك.</div>
  </hn-resizable>
</div>`,
  }),
  play: async ({ canvasElement }) => {
    const handle = within(canvasElement).getByRole('separator')
    await userEvent.tab()
    await userEvent.keyboard('{ArrowLeft}')
    await expect(handle).toHaveAttribute('aria-valuenow', '35')
    await userEvent.keyboard('{ArrowRight}')
    handle.blur()
  },
}
