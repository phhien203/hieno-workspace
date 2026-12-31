import type { Meta, StoryObj } from '@storybook/react-vite'
import type { CSSProperties } from 'react'
import { expect, userEvent, waitFor, within } from 'storybook/test'
import { HnScrollArea } from '@hieno/react/scroll-area'

const meta: Meta<typeof HnScrollArea> = {
  title: 'Components/Scroll Area',
  component: HnScrollArea,
  // scroll-area.mdx is the documentation page.
  tags: ['!autodocs'],
  parameters: { controls: { disable: true } },
}

export default meta

type Story = StoryObj<typeof HnScrollArea>

const paragraphs = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10]

/** People reach it with `Tab`, and scroll it with the arrow keys. */
export const Default: Story = {
  render: () => (
    <HnScrollArea
      aria-label="Terms"
      style={{
        fontFamily: 'var(--hn-body-font-family)',
        inlineSize: '24rem',
        maxInlineSize: '100%',
      }}
    >
      {paragraphs.map((paragraph) => (
        <p key={paragraph}>
          {paragraph}. You are responsible for everything that you borrow with
          your card.
        </p>
      ))}
    </HnScrollArea>
  ),
  play: async ({ canvasElement }) => {
    const area = await within(canvasElement).findByRole('region', {
      name: 'Terms',
    })
    await waitFor(() => expect(area).toHaveAttribute('tabindex', '0'))
    await userEvent.tab()
    await expect(area).toHaveFocus()
    await expect(area).toHaveStyle({ outlineStyle: 'solid' })
    area.blur()
  },
}

/** Content that fits is not a stop for the keyboard. */
export const Fits: Story = {
  render: () => (
    <HnScrollArea
      aria-label="Terms"
      style={{ fontFamily: 'var(--hn-body-font-family)' }}
    >
      <p>You are responsible for your card.</p>
    </HnScrollArea>
  ),
  play: async ({ canvasElement }) => {
    await expect(within(canvasElement).queryByRole('region')).toBeNull()
  },
}

/** Wide content scrolls sideways, here from right to left. */
export const RightToLeft: Story = {
  render: () => (
    <div dir="rtl" lang="ar">
      <HnScrollArea
        aria-label="الأيام"
        style={{
          fontFamily: 'var(--hn-body-font-family)',
          inlineSize: '16rem',
        }}
      >
        <p style={{ whiteSpace: 'nowrap' }}>
          الاثنين، الثلاثاء، الأربعاء، الخميس، الجمعة، السبت، الأحد، الاثنين،
          الثلاثاء
        </p>
      </HnScrollArea>
    </div>
  ),
  play: async ({ canvasElement }) => {
    const area = await within(canvasElement).findByRole('region')
    await waitFor(() => expect(area).toHaveAttribute('tabindex', '0'))
    await expect(area.scrollWidth).toBeGreaterThan(area.clientWidth)
  },
}

export const Focus: Story = {
  globals: { pseudo: { focusVisible: true } },
  render: () => (
    <div style={{ padding: '0.5rem' }}>
      <HnScrollArea
        aria-label="Terms"
        style={
          {
            fontFamily: 'var(--hn-body-font-family)',
            '--hn-scroll-area-max-size': '8rem',
          } as CSSProperties
        }
      >
        {paragraphs.map((paragraph) => (
          <p key={paragraph}>{paragraph}. You are responsible for your card.</p>
        ))}
      </HnScrollArea>
    </div>
  ),
  play: async ({ canvasElement }) => {
    const area = await within(canvasElement).findByRole('region')
    await waitFor(() => expect(area).toHaveAttribute('tabindex', '0'))
  },
}
