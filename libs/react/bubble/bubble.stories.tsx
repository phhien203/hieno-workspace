import type { Meta, StoryObj } from '@storybook/react-vite'
import { expect, userEvent, within } from 'storybook/test'
import {
  HnBubble,
  HnBubbleReaction,
  HnBubbleReactions,
  type HnBubbleVariant,
} from '@hieno/react/bubble'

const VARIANTS: HnBubbleVariant[] = [
  'plain',
  'primary',
  'secondary',
  'tertiary',
]

const meta: Meta<typeof HnBubble> = {
  title: 'Components/Bubble',
  component: HnBubble,
  subcomponents: { HnBubbleReactions, HnBubbleReaction },
  // bubble.mdx is the documentation page.
  tags: ['!autodocs'],
  argTypes: { variant: { control: 'inline-radio', options: VARIANTS } },
}

export default meta

type Story = StoryObj<typeof HnBubble>

/** Use the control to try each variant. */
export const Default: Story = {
  args: { variant: 'tertiary' },
  render: (args) => (
    <HnBubble render={<p />} {...args}>
      The library is open until 20.00 today.
    </HnBubble>
  ),
}

/** The text and the links follow the background. */
export const Variants: Story = {
  render: () => (
    <div style={{ display: 'grid', gap: '1rem' }}>
      {VARIANTS.map((variant) => (
        <HnBubble key={variant} render={<p />} variant={variant}>
          See the <a href="#hours">opening hours</a>.
        </HnBubble>
      ))}
    </div>
  ),
}

/** People press a reaction to add theirs, and press again to take it back. */
export const Reactions: Story = {
  render: () => (
    <div style={{ display: 'grid', gap: '1rem' }}>
      {(['tertiary', 'primary'] as const).map((variant) => (
        <HnBubble key={variant} variant={variant}>
          <p>The library is open until 20.00 today.</p>
          <HnBubbleReactions aria-label="Reactions">
            <HnBubbleReaction defaultPressed>Thanks 3</HnBubbleReaction>
            <HnBubbleReaction>Helpful 1</HnBubbleReaction>
            <HnBubbleReaction disabled>Funny</HnBubbleReaction>
          </HnBubbleReactions>
        </HnBubble>
      ))}
    </div>
  ),
  play: async ({ canvasElement }) => {
    const [group] = within(canvasElement).getAllByRole('group', {
      name: 'Reactions',
    })
    const reactions = within(group as HTMLElement)
    const thanks = reactions.getByRole('button', { name: 'Thanks 3' })
    const helpful = reactions.getByRole('button', { name: 'Helpful 1' })
    await expect(thanks).toHaveAttribute('aria-pressed', 'true')

    await userEvent.tab()
    await expect(thanks).toHaveFocus()
    await expect(thanks).toHaveStyle({ outlineStyle: 'solid' })
    await userEvent.tab()
    await userEvent.keyboard(' ')
    await expect(helpful).toHaveAttribute('aria-pressed', 'true')
    await userEvent.keyboard('{Enter}')
    await expect(helpful).toHaveAttribute('aria-pressed', 'false')
    helpful.blur()
  },
}

export const Hover: Story = {
  ...Reactions,
  globals: { pseudo: { hover: true } },
  play: undefined,
}

export const Focus: Story = {
  ...Reactions,
  globals: { pseudo: { focusVisible: true } },
  play: undefined,
}

/** A bubble is never wider than most of its container, so its side stays visible. */
export const LongTexts: Story = {
  render: () => (
    <div style={{ inlineSize: '20rem' }}>
      <HnBubble>
        <p>https://example.com/a-very-long-address-without-any-space-in-it</p>
        <HnBubbleReactions aria-label="Reactions">
          <HnBubbleReaction defaultPressed>Thanks 3</HnBubbleReaction>
          <HnBubbleReaction>Helpful 1</HnBubbleReaction>
          <HnBubbleReaction disabled>Funny</HnBubbleReaction>
        </HnBubbleReactions>
      </HnBubble>
    </div>
  ),
  play: async ({ canvasElement }) => {
    const bubble = canvasElement.querySelector('.hn-bubble') as HTMLElement
    await expect(bubble.offsetWidth).toBe(272)
    await expect(bubble.scrollWidth).toBe(bubble.clientWidth)
  },
}

export const RightToLeft: Story = {
  render: () => (
    <div dir="rtl" lang="ar">
      <HnBubble>
        <p>المكتبة مفتوحة اليوم حتى المساء</p>
        <HnBubbleReactions aria-label="ردود">
          <HnBubbleReaction defaultPressed>شكرا</HnBubbleReaction>
        </HnBubbleReactions>
      </HnBubble>
    </div>
  ),
}
