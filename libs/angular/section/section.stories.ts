import {
  type Meta,
  type StoryObj,
  moduleMetadata,
} from '@storybook/angular-vite'
import { expect, within } from 'storybook/test'
import { HnButton } from '@hieno/angular/button'
import { HnCard, HnCardHeading } from '@hieno/angular/card'
import { HnSection, type HnSectionVariant } from './section'

const VARIANTS: HnSectionVariant[] = [
  'plain',
  'primary',
  'secondary',
  'tertiary',
]

const meta: Meta<HnSection> = {
  title: 'Components/Section',
  component: HnSection,
  // section.mdx is the documentation page.
  tags: ['!autodocs'],
  decorators: [
    moduleMetadata({ imports: [HnButton, HnCard, HnCardHeading, HnSection] }),
  ],
  parameters: { layout: 'fullscreen' },
  argTypes: { variant: { control: 'select', options: VARIANTS } },
}

export default meta

type Story = StoryObj<HnSection>

/** The background fills the width. Use the controls to try each variant. */
export const Default: Story = {
  args: { variant: 'secondary' },
  render: (args) => ({
    props: args,
    template: `<section hnSection [variant]="variant" aria-labelledby="news">
  <h2 id="news">News</h2>
  <p>The new reading room opens in May.</p>
</section>`,
  }),
  play: async ({ canvasElement }) => {
    await expect(
      within(canvasElement).getByRole('region', { name: 'News' }),
    ).toHaveStyle({ backgroundColor: 'rgb(245, 239, 250)', paddingTop: '64px' })
  },
}

export const Variants: Story = {
  render: () => ({
    props: { variants: VARIANTS },
    template: `@for (variant of variants; track variant) {
  <div hnSection [variant]="variant">
    <h2>{{ variant }}</h2>
    <p>Read <a href="#news">all the news</a>.</p>
    <button hnButton type="button" variant="secondary">Subscribe</button>
  </div>
}`,
  }),
}

/** A card changes its buttons, links and focus indicators back to the ordinary colours. */
export const WithCard: Story = {
  render: () => ({
    template: `<div hnSection variant="primary">
  <h2>Join us</h2>
  <div hnCard style="max-inline-size: 24rem">
    <h3 hnCardHeading>Library card</h3>
    <p>Read more about <a href="#cards">our cards</a>.</p>
    <button hnButton type="button">Apply</button>
  </div>
</div>`,
  }),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement)
    const button = canvas.getByRole('button', { name: 'Apply' })
    await expect(button).toHaveStyle({
      backgroundColor: 'rgb(91, 42, 134)',
      color: 'rgb(255, 255, 255)',
    })
    await expect(canvas.getByRole('link')).toHaveStyle({
      color: 'rgb(91, 42, 134)',
    })
    button.focus()
    await expect(
      getComputedStyle(button).getPropertyValue('--hn-color-focus').trim(),
    ).toBe('#5b2a86')
  },
}

export const RightToLeft: Story = {
  render: () => ({
    template: `<div dir="rtl" lang="ar">
  <div hnSection variant="tertiary">
    <h2>أخبار</h2>
    <p>تفتح قاعة القراءة الجديدة في مايو.</p>
  </div>
</div>`,
  }),
}
