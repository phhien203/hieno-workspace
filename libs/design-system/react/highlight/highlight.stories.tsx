import type { Meta, StoryObj } from '@storybook/react-vite'
import { expect, within } from 'storybook/test'
import {
  HnHighlight,
  HnHighlightReference,
  HnHighlightText,
} from '@hieno/react/highlight'

const meta: Meta<typeof HnHighlight> = {
  title: 'Components/Highlight',
  component: HnHighlight,
  subcomponents: { HnHighlightText, HnHighlightReference },
  // highlight.mdx is the documentation page.
  tags: ['!autodocs'],
  argTypes: {
    size: { control: 'inline-radio', options: ['small', 'medium', 'large'] },
  },
}

export default meta

type Story = StoryObj<typeof HnHighlight>

/** Use the controls to try each size. */
export const Default: Story = {
  args: { size: 'medium' },
  render: (args) => (
    <HnHighlight {...args}>
      <HnHighlightText>
        Every third person in the city has a library card.
      </HnHighlightText>
    </HnHighlight>
  ),
  play: async ({ canvasElement }) => {
    await expect(within(canvasElement).getByRole('figure')).toHaveStyle({
      borderInlineStartColor: 'rgb(91, 42, 134)',
      borderInlineStartWidth: '8px',
      maxWidth: '544px',
    })
  },
}

/** A `<blockquote>` gets the quotation marks of the language of the page. */
export const Quote: Story = {
  render: () => (
    <div lang="en">
      <HnHighlight>
        <HnHighlightText render={<blockquote />}>
          I come here every day, and I always find something new.
        </HnHighlightText>
        <HnHighlightReference>A visitor of the library</HnHighlightReference>
      </HnHighlight>
      <HnHighlight lang="fi">
        <HnHighlightText render={<blockquote />}>
          Käyn täällä joka päivä.
        </HnHighlightText>
        <HnHighlightReference>Kirjaston kävijä</HnHighlightReference>
      </HnHighlight>
    </div>
  ),
  play: async ({ canvasElement }) => {
    const [quote] = within(canvasElement).getAllByRole('blockquote')
    if (!quote) throw new Error('The story has no quote')
    await expect(getComputedStyle(quote, '::before').content).toBe('open-quote')
  },
}

export const Sizes: Story = {
  render: () => (
    <>
      <HnHighlight size="small">
        <HnHighlightText>
          Every third person has a library card.
        </HnHighlightText>
      </HnHighlight>
      <HnHighlight size="medium">
        <HnHighlightText>
          Every third person has a library card.
        </HnHighlightText>
      </HnHighlight>
      <HnHighlight size="large">
        <HnHighlightText>
          Every third person has a library card.
        </HnHighlightText>
      </HnHighlight>
    </>
  ),
}

export const RightToLeft: Story = {
  render: () => (
    <div dir="rtl" lang="ar">
      <HnHighlight>
        <HnHighlightText render={<blockquote />}>
          آتي إلى هنا كل يوم.
        </HnHighlightText>
        <HnHighlightReference>زائر المكتبة</HnHighlightReference>
      </HnHighlight>
    </div>
  ),
}
