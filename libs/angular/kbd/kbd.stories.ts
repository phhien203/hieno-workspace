import {
  type Meta,
  type StoryObj,
  moduleMetadata,
} from '@storybook/angular-vite'
import { expect, within } from 'storybook/test'
import { HnKbd } from './kbd'

const meta: Meta<HnKbd> = {
  title: 'Components/Kbd',
  component: HnKbd,
  // kbd.mdx is the documentation page.
  tags: ['!autodocs'],
  decorators: [moduleMetadata({ imports: [HnKbd] })],
  parameters: { controls: { disable: true } },
}

export default meta

type Story = StoryObj<HnKbd>

export const Default: Story = {
  render: () => ({
    template: `<p style="font-family: var(--hn-body-font-family)">Press <kbd hnKbd>Esc</kbd> to close the menu.</p>`,
  }),
  play: async ({ canvasElement }) => {
    const key = within(canvasElement).getByText('Esc')
    await expect(key.tagName).toBe('KBD')
    await expect(key).toHaveStyle({ minHeight: '24px' })
  },
}

/** Put the keys that people press together in one `<kbd>`. */
export const Combination: Story = {
  render: () => ({
    template: `<p style="font-family: var(--hn-body-font-family)">Press <kbd style="font: inherit"><kbd hnKbd>Ctrl</kbd> + <kbd hnKbd>K</kbd></kbd> to search.</p>`,
  }),
  play: async ({ canvasElement }) => {
    await expect(canvasElement.querySelector('kbd')).toHaveTextContent(
      'Ctrl + K',
    )
  },
}

/** Each key has a name that people can read aloud. */
export const Names: Story = {
  render: () => ({
    template: `<p style="display: flex; flex-wrap: wrap; font-family: var(--hn-body-font-family); gap: 0.5rem">
  <kbd hnKbd>Enter</kbd>
  <kbd hnKbd>Space</kbd>
  <kbd hnKbd>Page down</kbd>
  <kbd hnKbd>A</kbd>
  <kbd hnKbd>/</kbd>
</p>`,
  }),
}

export const RightToLeft: Story = {
  render: () => ({
    template: `<div dir="rtl" lang="ar">
  <p style="font-family: var(--hn-body-font-family)">اضغط على <kbd hnKbd>Esc</kbd> لإغلاق القائمة.</p>
</div>`,
  }),
}
