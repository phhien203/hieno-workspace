import type { Meta, StoryObj } from '@storybook/react-vite'
import { expect, screen, userEvent, waitFor, within } from 'storybook/test'
import { HnLink } from '@hieno/react/link'
import {
  HnHoverCard,
  HnHoverCardContent,
  HnHoverCardTrigger,
} from '@hieno/react/hover-card'

const meta: Meta<typeof HnHoverCard> = {
  title: 'Components/Hover Card',
  component: HnHoverCard,
  subcomponents: { HnHoverCardTrigger, HnHoverCardContent },
  // hover-card.mdx is the documentation page.
  tags: ['!autodocs'],
  parameters: { controls: { disable: true } },
}

export default meta

type Story = StoryObj<typeof HnHoverCard>

const card = () => document.querySelector('.hn-hover-card')

/** It opens with the pointer and with the keyboard, and closes with `Escape`. */
export const Default: Story = {
  render: () => (
    <HnHoverCard>
      <p style={{ fontFamily: 'var(--hn-body-font-family)' }}>
        Next event:{' '}
        <HnHoverCardTrigger render={<HnLink href="#oodi" />}>
          Reading group
        </HnHoverCardTrigger>
      </p>
      <HnHoverCardContent>
        <strong>Reading group</strong>
        <p>Every Tuesday at 17 in the main library. Everybody is welcome.</p>
      </HnHoverCardContent>
    </HnHoverCard>
  ),
  play: async ({ canvasElement }) => {
    const link = within(canvasElement).getByRole('link')
    await userEvent.tab()
    await expect(link).toHaveFocus()
    await expect(link).toHaveStyle({ outlineStyle: 'solid' })
    await waitFor(() => expect(card()).toBeVisible())
    await expect(link).toHaveAccessibleDescription(/Every Tuesday at 17/)
    await userEvent.keyboard('{Escape}')
    await waitFor(() => expect(card()).toBeNull())
    await expect(link).toHaveFocus()

    await userEvent.hover(link)
    await waitFor(() => expect(card()).toBeVisible())
    await userEvent.unhover(link)
    await waitFor(() => expect(card()).toBeNull())
    link.blur()
  },
}

export const Open: Story = {
  render: () => (
    <HnHoverCard>
      <p
        style={{ blockSize: '12rem', fontFamily: 'var(--hn-body-font-family)' }}
      >
        Next event:{' '}
        <HnHoverCardTrigger render={<HnLink href="#oodi" />}>
          Reading group
        </HnHoverCardTrigger>
      </p>
      <HnHoverCardContent>
        <strong>Reading group</strong>
        <p>Every Tuesday at 17 in the main library. Everybody is welcome.</p>
      </HnHoverCardContent>
    </HnHoverCard>
  ),
  play: async ({ canvasElement }) => {
    within(canvasElement).getByRole('link').focus()
    await waitFor(() => expect(card()).toBeVisible())
  },
}

export const RightToLeft: Story = {
  render: () => (
    <div
      dir="rtl"
      lang="ar"
      style={{ blockSize: '12rem', fontFamily: 'var(--hn-body-font-family)' }}
    >
      <HnHoverCard>
        <p>
          <HnHoverCardTrigger render={<HnLink href="#oodi" />}>
            مجموعة القراءة
          </HnHoverCardTrigger>
        </p>
        <HnHoverCardContent>
          <p>كل يوم ثلاثاء في المكتبة.</p>
        </HnHoverCardContent>
      </HnHoverCard>
    </div>
  ),
  play: async ({ canvasElement }) => {
    within(canvasElement).getByRole('link').focus()
    await waitFor(() => expect(card()).toBeVisible())
    await expect(card()).toHaveAttribute('dir', 'rtl')
    await expect(screen.getByText('كل يوم ثلاثاء في المكتبة.')).toBeVisible()
  },
}
