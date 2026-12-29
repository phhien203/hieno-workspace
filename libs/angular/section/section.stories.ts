import {
  type Meta,
  type StoryObj,
  moduleMetadata,
} from '@storybook/angular-vite'
import { expect, within } from 'storybook/test'
import { HnAccordion } from '@hieno/angular/accordion'
import { HnButton } from '@hieno/angular/button'
import { HnCard, HnCardHeading } from '@hieno/angular/card'
import { HnHighlight, HnHighlightText } from '@hieno/angular/highlight'
import { HnLoadingSpinner } from '@hieno/angular/loading-spinner'
import { HnNotification } from '@hieno/angular/notification'
import { HnStatusLabel } from '@hieno/angular/status-label'
import {
  HnTable,
  HnTableCaption,
  HnTableSortHeader,
} from '@hieno/angular/table'
import { HnTag } from '@hieno/angular/tag'
import { HnTooltip } from '@hieno/angular/tooltip'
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

/** Every component stays readable on the Brand colour. */
export const OnPrimary: Story = {
  decorators: [
    moduleMetadata({
      imports: [
        HnAccordion,
        HnHighlight,
        HnHighlightText,
        HnLoadingSpinner,
        HnNotification,
        HnStatusLabel,
        HnTable,
        HnTableCaption,
        HnTableSortHeader,
        HnTag,
        HnTooltip,
      ],
    }),
  ],
  render: () => ({
    template: `<div hnSection variant="primary">
  <h2>Join us <hn-tooltip label="About joining">It is free.</hn-tooltip></h2>
  <div style="align-items: center; display: flex; flex-wrap: wrap; gap: 1rem">
    <button hnButton type="button">Primary</button>
    <button hnButton type="button" variant="secondary">Secondary</button>
    <button hnButton type="button" variant="supplementary">Supplementary</button>
    <button hnButton type="button" variant="clear">Clear</button>
    <button hnButton type="button" variant="danger">Danger</button>
    <hn-loading-spinner size="small" />
    <span hnStatusLabel>Draft</span>
    <a hnTag href="#music">Music</a>
  </div>
  <figure hnHighlight><p hnHighlightText>Every third person has a card.</p></figure>
  <hn-accordion heading="Opening hours" [open]="true"><p>Every <a href="#day">day</a></p></hn-accordion>
  <hn-accordion card heading="Prices" [open]="true"><p>Free <a href="#free">for everyone</a></p></hn-accordion>
  <hn-notification label="Closed on Sunday" style="margin-block: 1rem">See <a href="#hours">all hours</a>.</hn-notification>
  <hn-table [sort]="{ column: 'name', order: 'ascending' }">
    <table>
      <caption hnTableCaption>Libraries</caption>
      <thead><tr><th hnTableSortHeader="name">Name</th></tr></thead>
      <tbody><tr><th scope="row"><a href="#oulu">Oulu</a></th></tr></tbody>
    </table>
  </hn-table>
</div>`,
  }),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement)
    await expect(canvas.getByRole('button', { name: 'Danger' })).toHaveStyle({
      backgroundColor: 'rgb(176, 16, 56)',
    })
    await expect(canvas.getByRole('button', { name: 'Secondary' })).toHaveStyle(
      { color: 'rgb(255, 255, 255)' },
    )
    await expect(
      canvasElement.querySelector('.hn-loading-spinner'),
    ).toHaveStyle({ borderRightColor: 'rgb(255, 255, 255)' })
    await expect(canvas.getByRole('link', { name: 'all hours' })).toHaveStyle({
      color: 'rgb(91, 42, 134)',
    })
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
