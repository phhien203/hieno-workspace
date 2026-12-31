import {
  type Meta,
  type StoryObj,
  moduleMetadata,
} from '@storybook/angular-vite'
import { expect, within } from 'storybook/test'
import { HnHighlight, HnHighlightReference, HnHighlightText } from './highlight'

const meta: Meta<HnHighlight> = {
  title: 'Components/Highlight',
  component: HnHighlight,
  subcomponents: { HnHighlightText, HnHighlightReference },
  // highlight.mdx is the documentation page.
  tags: ['!autodocs'],
  decorators: [
    moduleMetadata({
      imports: [HnHighlight, HnHighlightReference, HnHighlightText],
    }),
  ],
  argTypes: {
    size: { control: 'inline-radio', options: ['small', 'medium', 'large'] },
  },
}

export default meta

type Story = StoryObj<HnHighlight>

/** Use the controls to try each size. */
export const Default: Story = {
  args: { size: 'medium' },
  render: (args) => ({
    props: args,
    template: `<figure hnHighlight [size]="size">
  <p hnHighlightText>Every third person in the city has a library card.</p>
</figure>`,
  }),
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
  render: () => ({
    template: `<div lang="en">
  <figure hnHighlight>
    <blockquote hnHighlightText>I come here every day, and I always find something new.</blockquote>
    <figcaption hnHighlightReference>A visitor of the library</figcaption>
  </figure>
  <figure hnHighlight lang="fi">
    <blockquote hnHighlightText>Käyn täällä joka päivä.</blockquote>
    <figcaption hnHighlightReference>Kirjaston kävijä</figcaption>
  </figure>
</div>`,
  }),
  play: async ({ canvasElement }) => {
    const [quote] = within(canvasElement).getAllByRole('blockquote')
    if (!quote) throw new Error('The story has no quote')
    await expect(getComputedStyle(quote, '::before').content).toBe('open-quote')
  },
}

export const Sizes: Story = {
  render: () => ({
    template: `<figure hnHighlight size="small">
  <p hnHighlightText>Every third person has a library card.</p>
</figure>
<figure hnHighlight size="medium">
  <p hnHighlightText>Every third person has a library card.</p>
</figure>
<figure hnHighlight size="large">
  <p hnHighlightText>Every third person has a library card.</p>
</figure>`,
  }),
}

export const RightToLeft: Story = {
  render: () => ({
    template: `<div dir="rtl" lang="ar">
  <figure hnHighlight>
    <blockquote hnHighlightText>آتي إلى هنا كل يوم.</blockquote>
    <figcaption hnHighlightReference>زائر المكتبة</figcaption>
  </figure>
</div>`,
  }),
}
