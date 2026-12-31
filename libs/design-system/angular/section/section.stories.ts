import {
  type Meta,
  type StoryObj,
  moduleMetadata,
} from '@storybook/angular-vite'
import { expect, within } from 'storybook/test'
import { HnAccordion } from '@hieno/angular/accordion'
import { HnAvatar } from '@hieno/angular/avatar'
import { HnButton } from '@hieno/angular/button'
import { HnCard, HnCardHeading } from '@hieno/angular/card'
import { HnCodeBlock } from '@hieno/angular/code-block'
import { HnEmpty, HnEmptyActions, HnEmptyHeading } from '@hieno/angular/empty'
import { HnHighlight, HnHighlightText } from '@hieno/angular/highlight'
import {
  HnItem,
  HnItemGroup,
  HnItemHeading,
  HnItemText,
} from '@hieno/angular/item'
import { HnKbd } from '@hieno/angular/kbd'
import { HnLoadingSpinner } from '@hieno/angular/loading-spinner'
import { HnNotification } from '@hieno/angular/notification'
import { HnProgress } from '@hieno/angular/progress'
import { HnSeparator } from '@hieno/angular/separator'
import { HnSkeleton } from '@hieno/angular/skeleton'
import { HnStatusLabel } from '@hieno/angular/status-label'
import {
  HnTable,
  HnTableCaption,
  HnTableSortHeader,
} from '@hieno/angular/table'
import { HnTag } from '@hieno/angular/tag'
import { HnTooltip } from '@hieno/angular/tooltip'
import { HnHeading, HnText } from '@hieno/angular/typography'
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

/** The display components stay readable too. */
export const DisplayOnPrimary: Story = {
  decorators: [
    moduleMetadata({
      imports: [
        HnAvatar,
        HnCodeBlock,
        HnEmpty,
        HnEmptyActions,
        HnEmptyHeading,
        HnItem,
        HnItemGroup,
        HnItemHeading,
        HnItemText,
        HnKbd,
        HnProgress,
        HnSeparator,
        HnSkeleton,
        HnHeading,
        HnText,
      ],
    }),
  ],
  render: () => ({
    template: `<div hnSection variant="primary">
  <div style="display: grid; gap: 1rem">
    <h2 hnHeading>Your library</h2>
    <p hnText muted>Press <kbd hnKbd>Esc</kbd> to close it. <hn-avatar name="Ada Lovelace" /></p>
    <progress hnProgress aria-label="Loading" value="40"></progress>
    <hr hnSeparator>
    <hn-skeleton />
    <ul hnItemGroup aria-label="Services">
      <li><a hnItem href="#rooms"><span hnItemHeading>Book a room</span> <span hnItemText>For groups</span></a></li>
      <li><a hnItem href="#tools"><span hnItemHeading>Borrow tools</span> <span hnItemText>For everyone</span></a></li>
    </ul>
    <hn-code-block label="Terminal" code="pnpm install" />
    <div hnEmpty border>
      <h3 hnEmptyHeading>No loans</h3>
      <div hnEmptyActions><button hnButton type="button">Find a book</button></div>
    </div>
  </div>
</div>`,
  }),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement)
    const white = { color: 'rgb(255, 255, 255)' }
    await expect(
      canvas.getByRole('heading', { name: 'Your library' }),
    ).toHaveStyle(white)
    await expect(canvas.getByText('For groups')).toHaveStyle(white)
    await expect(canvas.getByRole('progressbar')).toHaveStyle({
      borderTopColor: 'rgb(255, 255, 255)',
    })
    // The code block has its own background, so its button has the usual colour.
    await expect(
      canvas.getByRole('button', { name: 'Copy Terminal' }),
    ).toHaveStyle({ color: 'rgb(91, 42, 134)' })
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
