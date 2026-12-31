import type { Meta, StoryObj } from '@storybook/react-vite'
import { expect, within } from 'storybook/test'
import {
  HnAccordion,
  HnAccordionContent,
  HnAccordionTrigger,
} from '@hieno/react/accordion'
import { HnAvatar } from '@hieno/react/avatar'
import { HnButton } from '@hieno/react/button'
import { HnCard, HnCardHeading } from '@hieno/react/card'
import { HnCodeBlock } from '@hieno/react/code-block'
import { HnEmpty, HnEmptyActions, HnEmptyHeading } from '@hieno/react/empty'
import { HnHighlight, HnHighlightText } from '@hieno/react/highlight'
import {
  HnItem,
  HnItemContent,
  HnItemGroup,
  HnItemHeading,
  HnItemText,
} from '@hieno/react/item'
import { HnKbd } from '@hieno/react/kbd'
import { HnLoadingSpinner } from '@hieno/react/loading-spinner'
import { HnNotification } from '@hieno/react/notification'
import { HnProgress } from '@hieno/react/progress'
import { HnSeparator } from '@hieno/react/separator'
import { HnSkeleton } from '@hieno/react/skeleton'
import { HnStatusLabel } from '@hieno/react/status-label'
import { HnTable, HnTableCaption, HnTableSortHeader } from '@hieno/react/table'
import { HnTag } from '@hieno/react/tag'
import { HnTooltip } from '@hieno/react/tooltip'
import { HnHeading, HnText } from '@hieno/react/typography'
import { HnSection, type HnSectionVariant } from '@hieno/react/section'

const VARIANTS: HnSectionVariant[] = [
  'plain',
  'primary',
  'secondary',
  'tertiary',
]

const meta: Meta<typeof HnSection> = {
  title: 'Components/Section',
  component: HnSection,
  // section.mdx is the documentation page.
  tags: ['!autodocs'],
  parameters: { layout: 'fullscreen' },
  argTypes: { variant: { control: 'select', options: VARIANTS } },
}

export default meta

type Story = StoryObj<typeof HnSection>

/** The background fills the width. Use the controls to try each variant. */
export const Default: Story = {
  args: { variant: 'secondary' },
  render: (args) => (
    <HnSection render={<section />} aria-labelledby="news" {...args}>
      <h2 id="news">News</h2>
      <p>The new reading room opens in May.</p>
    </HnSection>
  ),
  play: async ({ canvasElement }) => {
    await expect(
      within(canvasElement).getByRole('region', { name: 'News' }),
    ).toHaveStyle({ backgroundColor: 'rgb(245, 239, 250)', paddingTop: '64px' })
  },
}

export const Variants: Story = {
  render: () => (
    <>
      {VARIANTS.map((variant) => (
        <HnSection key={variant} variant={variant}>
          <h2>{variant}</h2>
          <p>
            Read <a href="#news">all the news</a>.
          </p>
          <HnButton type="button" variant="secondary">
            Subscribe
          </HnButton>
        </HnSection>
      ))}
    </>
  ),
}

/** A card changes its buttons, links and focus indicators back to the ordinary colours. */
export const WithCard: Story = {
  render: () => (
    <HnSection variant="primary">
      <h2>Join us</h2>
      <HnCard style={{ maxInlineSize: '24rem' }}>
        <HnCardHeading render={<h3 />}>Library card</HnCardHeading>
        <p>
          Read more about <a href="#cards">our cards</a>.
        </p>
        <HnButton type="button">Apply</HnButton>
      </HnCard>
    </HnSection>
  ),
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
  render: () => (
    <HnSection variant="primary">
      <h2>
        Join us <HnTooltip label="About joining">It is free.</HnTooltip>
      </h2>
      <div
        style={{
          alignItems: 'center',
          display: 'flex',
          flexWrap: 'wrap',
          gap: '1rem',
        }}
      >
        <HnButton type="button">Primary</HnButton>
        <HnButton type="button" variant="secondary">
          Secondary
        </HnButton>
        <HnButton type="button" variant="supplementary">
          Supplementary
        </HnButton>
        <HnButton type="button" variant="clear">
          Clear
        </HnButton>
        <HnButton type="button" variant="danger">
          Danger
        </HnButton>
        <HnLoadingSpinner size="small" />
        <HnStatusLabel>Draft</HnStatusLabel>
        <HnTag render={<a href="#music" />}>Music</HnTag>
      </div>
      <HnHighlight>
        <HnHighlightText>Every third person has a card.</HnHighlightText>
      </HnHighlight>
      <HnAccordion defaultOpen>
        <HnAccordionTrigger>Opening hours</HnAccordionTrigger>
        <HnAccordionContent>
          <p>
            Every <a href="#day">day</a>
          </p>
        </HnAccordionContent>
      </HnAccordion>
      <HnAccordion card defaultOpen>
        <HnAccordionTrigger>Prices</HnAccordionTrigger>
        <HnAccordionContent>
          <p>
            Free <a href="#free">for everyone</a>
          </p>
        </HnAccordionContent>
      </HnAccordion>
      <HnNotification label="Closed on Sunday" style={{ marginBlock: '1rem' }}>
        See <a href="#hours">all hours</a>.
      </HnNotification>
      <HnTable defaultSort={{ column: 'name', order: 'ascending' }}>
        <table>
          <HnTableCaption>Libraries</HnTableCaption>
          <thead>
            <tr>
              <HnTableSortHeader column="name">Name</HnTableSortHeader>
            </tr>
          </thead>
          <tbody>
            <tr>
              <th scope="row">
                <a href="#oulu">Oulu</a>
              </th>
            </tr>
          </tbody>
        </table>
      </HnTable>
    </HnSection>
  ),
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
  render: () => (
    <HnSection variant="primary">
      <div style={{ display: 'grid', gap: '1rem' }}>
        <HnHeading>Your library</HnHeading>
        <HnText muted>
          Press <HnKbd>Esc</HnKbd> to close it. <HnAvatar name="Ada Lovelace" />
        </HnText>
        <HnProgress aria-label="Loading" value={40} />
        <HnSeparator />
        <HnSkeleton />
        <HnItemGroup aria-label="Services">
          <li>
            <HnItem render={<a href="#rooms" />}>
              <HnItemContent>
                <HnItemHeading render={<span />}>Book a room</HnItemHeading>{' '}
                <HnItemText render={<span />}>For groups</HnItemText>
              </HnItemContent>
            </HnItem>
          </li>
          <li>
            <HnItem render={<a href="#tools" />}>
              <HnItemContent>
                <HnItemHeading render={<span />}>Borrow tools</HnItemHeading>{' '}
                <HnItemText render={<span />}>For everyone</HnItemText>
              </HnItemContent>
            </HnItem>
          </li>
        </HnItemGroup>
        <HnCodeBlock label="Terminal" code="pnpm install" />
        <HnEmpty border>
          <HnEmptyHeading>No loans</HnEmptyHeading>
          <HnEmptyActions>
            <HnButton type="button">Find a book</HnButton>
          </HnEmptyActions>
        </HnEmpty>
      </div>
    </HnSection>
  ),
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
  render: () => (
    <div dir="rtl" lang="ar">
      <HnSection variant="tertiary">
        <h2>أخبار</h2>
        <p>تفتح قاعة القراءة الجديدة في مايو.</p>
      </HnSection>
    </div>
  ),
}
