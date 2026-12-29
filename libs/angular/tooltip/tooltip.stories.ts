import {
  type Meta,
  type StoryObj,
  moduleMetadata,
} from '@storybook/angular-vite'
import { expect, userEvent, waitFor, within } from 'storybook/test'
import { HnTooltip } from './tooltip'

const meta: Meta<HnTooltip> = {
  title: 'Components/Tooltip',
  component: HnTooltip,
  // tooltip.mdx is the documentation page.
  tags: ['!autodocs'],
  decorators: [moduleMetadata({ imports: [HnTooltip] })],
  parameters: { controls: { disable: true } },
}

export default meta

type Story = StoryObj<HnTooltip>

const popup = () => document.querySelector('.hn-tooltip-popup')

/** People open it with a press or with the keyboard, and close it in the same way. */
export const Default: Story = {
  render: () => ({
    template: `<p style="font-family: var(--hn-body-font-family)">
  Reference number
  <hn-tooltip label="About the reference number">It is at the top of the letter that you got.</hn-tooltip>
</p>`,
  }),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement)
    const button = canvas.getByRole('button', {
      name: 'About the reference number',
    })
    await userEvent.tab()
    await expect(button).toHaveFocus()
    await expect(button).toHaveStyle({ outlineStyle: 'solid' })
    await userEvent.keyboard('{Enter}')
    await waitFor(() => expect(popup()).toBeVisible())
    await expect(canvas.getByRole('status')).toHaveTextContent(
      'It is at the top of the letter that you got.',
    )

    await userEvent.keyboard('{Escape}')
    await waitFor(() => expect(popup()).toBeNull())
    await expect(button).toHaveFocus()
  },
}

export const Open: Story = {
  render: () => ({
    template: `<p style="block-size: 10rem; font-family: var(--hn-body-font-family); padding-inline-start: 8rem">
  Reference number
  <hn-tooltip label="About the reference number">It is at the top of the letter that you got.</hn-tooltip>
</p>`,
  }),
  play: async ({ canvasElement }) => {
    await userEvent.click(within(canvasElement).getByRole('button'))
    await waitFor(() => expect(popup()).toBeVisible())
  },
}

export const Hover: Story = {
  parameters: { pseudo: { hover: true } },
  render: () => ({
    template: `<hn-tooltip label="About the reference number">It is at the top of the letter.</hn-tooltip>`,
  }),
}

export const Focus: Story = {
  parameters: { pseudo: { focusVisible: true } },
  render: () => ({
    template: `<div style="padding: 0.5rem"><hn-tooltip label="About the reference number">It is at the top of the letter.</hn-tooltip></div>`,
  }),
}

/** A long text wraps. Put a text that everybody needs on the page instead. */
export const LongTexts: Story = {
  render: () => ({
    template: `<div style="block-size: 14rem; padding-inline-start: 12rem">
  <hn-tooltip label="About the reference number">The reference number is at the top of the letter that you got from the Donaudampfschifffahrtsgesellschaftskapitän. If you do not have the letter, ask for a new one.</hn-tooltip>
</div>`,
  }),
  play: async ({ canvasElement }) => {
    await userEvent.click(within(canvasElement).getByRole('button'))
    await waitFor(() => expect(popup()).toBeVisible())
    await expect(popup()?.scrollWidth).toBe(popup()?.clientWidth)
  },
}

export const RightToLeft: Story = {
  render: () => ({
    template: `<p dir="rtl" lang="ar" style="block-size: 10rem; padding-inline-start: 8rem">
  الرقم المرجعي
  <hn-tooltip label="حول الرقم المرجعي">يوجد في أعلى الرسالة.</hn-tooltip>
</p>`,
  }),
  play: async ({ canvasElement }) => {
    await userEvent.click(within(canvasElement).getByRole('button'))
    await waitFor(() => expect(popup()).toBeVisible())
    await expect(popup()).toHaveAttribute('dir', 'rtl')
  },
}
