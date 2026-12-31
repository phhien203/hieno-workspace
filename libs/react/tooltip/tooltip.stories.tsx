import type { Meta, StoryObj } from '@storybook/react-vite'
import { expect, userEvent, waitFor, within } from 'storybook/test'
import { HnTooltip } from '@hieno/react/tooltip'

const meta: Meta<typeof HnTooltip> = {
  title: 'Components/Tooltip',
  component: HnTooltip,
  // tooltip.mdx is the documentation page.
  tags: ['!autodocs'],
  parameters: { controls: { disable: true } },
}

export default meta

type Story = StoryObj<typeof HnTooltip>

const popup = () => document.querySelector('.hn-tooltip-popup')

/** People open it with a press or with the keyboard, and close it in the same way. */
export const Default: Story = {
  render: () => (
    <p style={{ fontFamily: 'var(--hn-body-font-family)' }}>
      Reference number{' '}
      <HnTooltip label="About the reference number">
        It is at the top of the letter that you got.
      </HnTooltip>
    </p>
  ),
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
  render: () => (
    <p
      style={{
        blockSize: '10rem',
        fontFamily: 'var(--hn-body-font-family)',
        paddingInlineStart: '8rem',
      }}
    >
      Reference number{' '}
      <HnTooltip label="About the reference number">
        It is at the top of the letter that you got.
      </HnTooltip>
    </p>
  ),
  play: async ({ canvasElement }) => {
    await userEvent.click(within(canvasElement).getByRole('button'))
    await waitFor(() => expect(popup()).toBeVisible())
  },
}

export const Hover: Story = {
  globals: { pseudo: { hover: true } },
  render: () => (
    <HnTooltip label="About the reference number">
      It is at the top of the letter.
    </HnTooltip>
  ),
}

export const Focus: Story = {
  globals: { pseudo: { focusVisible: true } },
  render: () => (
    <div style={{ padding: '0.5rem' }}>
      <HnTooltip label="About the reference number">
        It is at the top of the letter.
      </HnTooltip>
    </div>
  ),
}

/** A long text wraps. Put a text that everybody needs on the page instead. */
export const LongTexts: Story = {
  render: () => (
    <div style={{ blockSize: '14rem', paddingInlineStart: '12rem' }}>
      <HnTooltip label="About the reference number">
        The reference number is at the top of the letter that you got from the
        Donaudampfschifffahrtsgesellschaftskapitän. If you do not have the
        letter, ask for a new one.
      </HnTooltip>
    </div>
  ),
  play: async ({ canvasElement }) => {
    await userEvent.click(within(canvasElement).getByRole('button'))
    await waitFor(() => expect(popup()).toBeVisible())
    await expect(popup()?.scrollWidth).toBe(popup()?.clientWidth)
  },
}

export const RightToLeft: Story = {
  render: () => (
    <p
      dir="rtl"
      lang="ar"
      style={{ blockSize: '10rem', paddingInlineStart: '8rem' }}
    >
      الرقم المرجعي{' '}
      <HnTooltip label="حول الرقم المرجعي">يوجد في أعلى الرسالة.</HnTooltip>
    </p>
  ),
  play: async ({ canvasElement }) => {
    await userEvent.click(within(canvasElement).getByRole('button'))
    await waitFor(() => expect(popup()).toBeVisible())
    await expect(popup()).toHaveAttribute('dir', 'rtl')
  },
}
