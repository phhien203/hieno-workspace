import {
  type Meta,
  type StoryObj,
  moduleMetadata,
} from '@storybook/angular-vite'
import { expect, userEvent, within } from 'storybook/test'
import { HnBubble, HnBubbleReaction, HnBubbleReactions } from './bubble'

const VARIANTS = ['plain', 'primary', 'secondary', 'tertiary']

const meta: Meta<HnBubble> = {
  title: 'Components/Bubble',
  component: HnBubble,
  subcomponents: { HnBubbleReactions, HnBubbleReaction },
  // bubble.mdx is the documentation page.
  tags: ['!autodocs'],
  decorators: [
    moduleMetadata({
      imports: [HnBubble, HnBubbleReaction, HnBubbleReactions],
    }),
  ],
  argTypes: { variant: { control: 'inline-radio', options: VARIANTS } },
}

export default meta

type Story = StoryObj<HnBubble>

/** Use the control to try each variant. */
export const Default: Story = {
  args: { variant: 'tertiary' },
  render: (args) => ({
    props: args,
    template: `<p hnBubble [variant]="variant">The library is open until 20.00 today.</p>`,
  }),
}

/** The text and the links follow the background. */
export const Variants: Story = {
  render: () => ({
    props: { variants: VARIANTS },
    template: `<div style="display: grid; gap: 1rem">
  @for (variant of variants; track variant) {
    <p hnBubble [variant]="variant">See the <a href="#hours">opening hours</a>.</p>
  }
</div>`,
  }),
}

/** People press a reaction to add theirs, and press again to take it back. */
export const Reactions: Story = {
  render: () => ({
    props: { variants: ['tertiary', 'primary'] },
    template: `<div style="display: grid; gap: 1rem">
  @for (variant of variants; track variant) {
<div hnBubble [variant]="variant">
  <p>The library is open until 20.00 today.</p>
  <div hnBubbleReactions aria-label="Reactions">
    <button hnBubbleReaction [pressed]="true">Thanks 3</button>
    <button hnBubbleReaction>Helpful 1</button>
    <button hnBubbleReaction disabled>Funny</button>
  </div>
</div>
  }
</div>`,
  }),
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
  render: () => ({
    template: `<div style="inline-size: 20rem">
  <div hnBubble>
    <p>https://example.com/a-very-long-address-without-any-space-in-it</p>
    <div hnBubbleReactions aria-label="Reactions">
    <button hnBubbleReaction [pressed]="true">Thanks 3</button>
    <button hnBubbleReaction>Helpful 1</button>
    <button hnBubbleReaction disabled>Funny</button>
  </div>
  </div>
</div>`,
  }),
  play: async ({ canvasElement }) => {
    const bubble = canvasElement.querySelector('.hn-bubble') as HTMLElement
    await expect(bubble.offsetWidth).toBe(272)
    await expect(bubble.scrollWidth).toBe(bubble.clientWidth)
  },
}

export const RightToLeft: Story = {
  render: () => ({
    template: `<div dir="rtl" lang="ar">
  <div hnBubble>
    <p>المكتبة مفتوحة اليوم حتى المساء</p>
    <div hnBubbleReactions aria-label="ردود">
      <button hnBubbleReaction [pressed]="true">شكرا</button>
    </div>
  </div>
</div>`,
  }),
}
