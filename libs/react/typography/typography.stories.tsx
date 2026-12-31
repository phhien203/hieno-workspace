import type { Meta, StoryObj } from '@storybook/react-vite'
import { expect, userEvent, within } from 'storybook/test'
import {
  HnItem,
  HnItemContent,
  HnItemGroup,
  HnItemHeading,
} from '@hieno/react/item'
import { HnHeading, HnProse, HnText } from '@hieno/react/typography'

const meta: Meta<typeof HnHeading> = {
  title: 'Components/Typography',
  component: HnHeading,
  subcomponents: { HnText, HnProse },
  // typography.mdx is the documentation page.
  tags: ['!autodocs'],
  parameters: { controls: { disable: true } },
}

export default meta

type Story = StoryObj<typeof HnHeading>

/** The size of a heading follows its element. */
export const Headings: Story = {
  render: () => (
    <div style={{ display: 'grid', gap: '1rem' }}>
      <HnHeading render={<h1 />}>Page title</HnHeading>
      <HnHeading>Section</HnHeading>
      <HnHeading render={<h3 />}>Subsection</HnHeading>
      <HnHeading render={<h4 />}>Smaller part</HnHeading>
      <HnHeading render={<h5 />}>Smallest part</HnHeading>
    </div>
  ),
  play: async ({ canvasElement }) => {
    const sizes = [48, 32, 24, 20, 18]
    for (const [index, size] of sizes.entries()) {
      await expect(
        within(canvasElement).getByRole('heading', { level: index + 1 }),
      ).toHaveStyle({ fontSize: `${size}px`, marginTop: '0px' })
    }
  },
}

/** `size` changes how a heading looks, not its level. */
export const HeadingSizes: Story = {
  render: () => (
    <div style={{ display: 'grid', gap: '1rem' }}>
      <HnHeading size="xl">Extra large</HnHeading>
      <HnHeading size="l">Large</HnHeading>
      <HnHeading size="m">Medium</HnHeading>
      <HnHeading size="s">Small</HnHeading>
      <HnHeading size="xs">Extra small</HnHeading>
    </div>
  ),
  play: async ({ canvasElement }) => {
    const headings = within(canvasElement).getAllByRole('heading', { level: 2 })
    await expect(headings).toHaveLength(5)
    await expect(headings[0]).toHaveStyle({ fontSize: '48px' })
    await expect(headings[4]).toHaveStyle({ fontSize: '18px' })
  },
}

export const Texts: Story = {
  render: () => (
    <div style={{ display: 'grid', gap: '1rem' }}>
      <HnText size="large">Borrow books, films and tools with one card.</HnText>
      <HnText>The card is free for everyone who lives in the city.</HnText>
      <HnText muted>You need an identity card.</HnText>
      <HnText size="small" muted>
        Updated on 30 December 2026
      </HnText>
    </div>
  ),
  play: async ({ canvasElement }) => {
    const [large, medium, muted] = canvasElement.querySelectorAll('p')
    await expect(large).toHaveStyle({ fontSize: '18px' })
    await expect(medium).toHaveStyle({ color: 'rgb(26, 26, 26)' })
    await expect(muted).toHaveStyle({ color: 'rgb(89, 89, 89)' })
  },
}

/** `HnProse` styles the native elements of a longer text, such as one from a CMS. */
export const Prose: Story = {
  render: () => (
    <HnProse render={<article />}>
      <h1>Library rules</h1>
      <p>
        The library is for everyone. <a href="#card">Get a card</a> to borrow
        books, <strong>also as a visitor</strong>.
      </p>
      <h2>Loans</h2>
      <ul>
        <li>Four weeks for books</li>
        <li>
          Two weeks for films
          <ul>
            <li>One week for new films</li>
          </ul>
        </li>
      </ul>
      <h3>Renew a loan</h3>
      <ol>
        <li>Sign in with the number of your card.</li>
        <li>
          Choose <code>Renew</code>.
        </li>
      </ol>
      <blockquote>
        <p>A library is a place where people meet.</p>
      </blockquote>
      <hr />
      <p>Ask our staff when you need help.</p>
    </HnProse>
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement)
    await expect(canvas.getByRole('heading', { level: 1 })).toHaveStyle({
      fontSize: '48px',
      marginTop: '0px',
    })
    await expect(
      canvas.getByRole('heading', { name: 'Renew a loan' }),
    ).toHaveStyle({ fontSize: '24px', marginTop: '24px' })

    const link = canvas.getByRole('link', { name: 'Get a card' })
    await expect(link).toHaveStyle({ color: 'rgb(91, 42, 134)' })
    await userEvent.tab()
    await expect(link).toHaveFocus()
    await expect(link).toHaveStyle({ outlineStyle: 'solid' })
    link.blur()
  },
}

/** Long words wrap. */
export const LongTexts: Story = {
  render: () => (
    <div style={{ inlineSize: '16rem' }}>
      <HnHeading>Lebensmittelversicherungsgesellschaft</HnHeading>
      <HnText>
        Donaudampfschifffahrtsgesellschaftskapitän and everything about the work
      </HnText>
    </div>
  ),
  play: async ({ canvasElement }) => {
    const box = canvasElement.querySelector('div > div') ?? canvasElement
    await expect(box.scrollWidth).toBe(box.clientWidth)
  },
}

/** Lists and quotes change sides. */
export const RightToLeft: Story = {
  render: () => (
    <div dir="rtl" lang="ar">
      <HnProse>
        <h2>قواعد المكتبة</h2>
        <ul>
          <li>أربعة أسابيع للكتب</li>
          <li>أسبوعان للأفلام</li>
        </ul>
        <blockquote>
          <p>المكتبة مكان للجميع.</p>
        </blockquote>
      </HnProse>
    </div>
  ),
  play: async ({ canvasElement }) => {
    await expect(canvasElement.querySelector('blockquote')).toHaveStyle({
      borderRightWidth: '8px',
      borderLeftWidth: '0px',
    })
  },
}

const linkInText: Story['render'] = () => (
  <HnProse>
    <p>
      The library is for everyone. <a href="#card">Get a card</a> to borrow
      books.
    </p>
  </HnProse>
)

export const LinkHover: Story = {
  globals: { pseudo: { hover: true } },
  render: linkInText,
}

export const LinkFocus: Story = {
  globals: { pseudo: { focusVisible: true } },
  render: linkInText,
}

/** Other components keep their own styles inside a longer text. */
export const ProseWithComponents: Story = {
  render: () => (
    <HnProse>
      <p>These services are free.</p>
      <HnItemGroup aria-label="Services">
        <li>
          <HnItem render={<a href="#rooms" />}>
            <HnItemContent>
              <HnItemHeading>Book a room</HnItemHeading>
            </HnItemContent>
          </HnItem>
        </li>
        <li>
          <HnItem render={<a href="#tools" />}>
            <HnItemContent>
              <HnItemHeading>Borrow tools</HnItemHeading>
            </HnItemContent>
          </HnItem>
        </li>
      </HnItemGroup>
      <pre>
        pnpm --filter @hieno/angular exec playwright install --with-deps
        --only-shell chromium
      </pre>
    </HnProse>
  ),
  play: async ({ canvasElement }) => {
    const [, second] = within(canvasElement).getAllByRole('listitem')
    await expect(second).toHaveStyle({ marginTop: '0px' })
    const pre = canvasElement.querySelector('pre')
    await expect(pre?.scrollWidth).toBe(pre?.clientWidth)
  },
}
